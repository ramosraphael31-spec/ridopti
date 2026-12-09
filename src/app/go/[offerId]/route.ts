import { eq } from "drizzle-orm";
import { isPrelaunch } from "@/lib/site";
import { after, type NextRequest } from "next/server";
import { getConfig } from "@/lib/config";
import { getDb } from "@/lib/db";
import { clicks, merchants, offers } from "@/lib/db/schema";
import { enqueueClickRefresh } from "@/lib/import/queue";
import { cleanParam, deviceFromUserAgent, isBot, newSubId, referrerHost, withSubId } from "@/lib/tracking/click";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * /go/[offerId] : enregistre le clic puis redirige (302) vers le lien affilié.
 * - La redirection n'attend JAMAIS l'écriture du clic ni la vérification au clic (after()).
 * - Aucune donnée personnelle : ni IP, ni User-Agent complet, ni cookie.
 */
export async function GET(request: NextRequest, ctx: RouteContext<"/go/[offerId]">) {
  if (isPrelaunch()) return new Response("Not found", { status: 404 }); // catalogue fermé en pré-lancement
  const { offerId } = await ctx.params;
  const home = new URL("/", request.url);
  if (!UUID_RE.test(offerId)) return Response.redirect(home, 302);

  const db = getDb();
  const [row] = await db
    .select({
      id: offers.id,
      productId: offers.productId,
      merchantId: offers.merchantId,
      merchantSku: offers.merchantSku,
      affiliateUrl: offers.affiliateUrl,
      priceCents: offers.priceCents,
      priceCheckedAt: offers.priceCheckedAt,
      status: offers.status,
      clickRefParam: merchants.clickRefParam,
      enabled: merchants.enabled,
    })
    .from(offers)
    .innerJoin(merchants, eq(merchants.id, offers.merchantId))
    .where(eq(offers.id, offerId))
    .limit(1);

  if (!row || !row.enabled || row.status !== "active") return Response.redirect(home, 302);

  const subId = newSubId();
  const target = withSubId(row.affiliateUrl, row.clickRefParam, subId);
  const sp = request.nextUrl.searchParams;
  const ua = request.headers.get("user-agent");
  const referer = request.headers.get("referer");

  after(async () => {
    try {
      if (!isBot(ua)) {
        await db.insert(clicks).values({
          subId,
          offerId: row.id,
          productId: row.productId,
          merchantId: row.merchantId,
          priceCents: row.priceCents,
          sourcePage: cleanParam(sp.get("src")),
          utmSource: cleanParam(sp.get("utm_source")),
          utmMedium: cleanParam(sp.get("utm_medium")),
          utmCampaign: cleanParam(sp.get("utm_campaign")),
          device: deviceFromUserAgent(ua),
          referrerHost: referrerHost(referer),
        });
      }
      // Vérification au clic (flag) : si le prix a plus de X h, rafraîchissement ciblé en arrière-plan.
      const cfg = getConfig();
      const ageH = (Date.now() - row.priceCheckedAt.getTime()) / 3_600_000;
      if (cfg.CLICK_REFRESH_ENABLED && ageH > cfg.CLICK_REFRESH_AFTER_HOURS) {
        await enqueueClickRefresh(db, row.merchantId, row.merchantSku);
      }
    } catch (e) {
      console.error("[go] enregistrement du clic impossible", (e as Error).message);
    }
  });

  return new Response(null, {
    status: 302,
    headers: {
      Location: target,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "Referrer-Policy": "no-referrer-when-downgrade",
    },
  });
}
