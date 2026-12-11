/**
 * Alertes prix et liste d'attente sur une vraie base (voir import.integration.test.ts).
 * TEST_DATABASE_URL=postgres://… npm test — ignoré si la variable est absente.
 */
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const url = process.env.TEST_DATABASE_URL;

describe.skipIf(!url)("alertes prix (Postgres)", () => {
  let db: import("@/lib/db").DB;
  let schema: typeof import("@/lib/db/schema");
  let alerts: typeof import("@/lib/alerts/service");
  let tokens: typeof import("@/lib/alerts/tokens");
  const sent: string[] = [];
  let productId = "";
  let bestCents = 0;

  /** Les emails partent dans les logs (pas de RESEND_API_KEY) : on les capte ici. */
  const lastLink = (kind: "confirmer" | "desabonner") => {
    const m = [...sent.join("\n").matchAll(new RegExp(`/alertes/${kind}\\?id=([^&\\s]+)&t=([A-Za-z0-9_-]+)`, "g"))].at(-1);
    return m ? { ref: m[1], t: m[2] } : null;
  };

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    delete process.env.RESEND_API_KEY;
    const admin = postgres(url!, { max: 1, onnotice: () => {} });
    await admin.unsafe("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public; DROP SCHEMA IF EXISTS drizzle CASCADE;");
    await migrate(drizzle(admin), { migrationsFolder: "drizzle" });
    await admin.end();
    (await import("@/lib/config")).resetConfigCache();
    db = (await import("@/lib/db")).getDb();
    schema = await import("@/lib/db/schema");
    alerts = await import("@/lib/alerts/service");
    tokens = await import("@/lib/alerts/tokens");
    vi.spyOn(console, "info").mockImplementation((...a: unknown[]) => void sent.push(a.join(" ")));

    const { DEMO_MERCHANTS } = await import("@/config/merchants");
    await db.insert(schema.merchants).values(DEMO_MERCHANTS.map((m) => ({ ...m, networkMerchantId: m.networkMerchantId ?? null })));
    const queue = await import("@/lib/import/queue");
    const [r] = await db.insert(schema.feedRuns).values({ merchantId: "motopiste-fr", tier: "full", status: "running", startedAt: new Date() }).returning();
    const res = await queue.executeRun(db, r);
    if (!res.ok) throw new Error(res.error);

    const [p] = await db.execute<{ product_id: string; best: number }>(sql`
      SELECT product_id, MIN(price_cents + shipping_cents)::int AS best FROM offers
      WHERE status = 'active' AND in_stock GROUP BY product_id ORDER BY product_id LIMIT 1`);
    productId = p.product_id;
    bestCents = p.best;
  }, 60_000);

  afterAll(async () => {
    vi.restoreAllMocks();
    await (await import("@/lib/db")).closeDb();
  });

  it("création → email de confirmation, rien n'est envoyé avant confirmation", async () => {
    const res = await alerts.createAlert(db, { email: "pilote@exemple.fr", productId, size: null, market: "FR", targetCents: bestCents + 100 });
    expect(res).toEqual({ ok: true });
    expect(sent.at(-1)).toContain("Confirmez votre alerte");
    expect(sent.at(-1)).not.toContain("pilote@exemple.fr"); // adresse masquée dans les logs
    expect(await alerts.checkAlerts(db)).toEqual({ checked: 0, sent: 0 });
  });

  it("confirmation par le lien signé, puis alerte envoyée une seule fois pour un même prix", async () => {
    const link = tokens.verifyLink(lastLink("confirmer")!.ref, lastLink("confirmer")!.t)!;
    expect(await alerts.confirmLink(db, link.kind, link.id)).toBe("done");
    expect(await alerts.confirmLink(db, link.kind, link.id)).toBe("already");
    expect(await alerts.checkAlerts(db)).toEqual({ checked: 1, sent: 1 });
    expect(sent.at(-1)).toMatch(/livré chez/);
    expect(await alerts.checkAlerts(db)).toEqual({ checked: 1, sent: 0 });
  });

  it("prix cible trop bas, pays non livré : pas d'email", async () => {
    for (const input of [
      { targetCents: Math.max(100, bestCents - 1000), market: "FR" },
      { targetCents: bestCents + 100, market: "IT" }, // le marchand de démo ne livre que la France
    ]) {
      await alerts.createAlert(db, { email: "autre@exemple.fr", productId, size: null, ...input });
      const l = tokens.verifyLink(lastLink("confirmer")!.ref, lastLink("confirmer")!.t)!;
      await alerts.confirmLink(db, l.kind, l.id);
    }
    expect(await alerts.checkAlerts(db)).toEqual({ checked: 3, sent: 0 });
  });

  it("désinscription par le lien du dernier email", async () => {
    const l = tokens.verifyLink(lastLink("desabonner")!.ref, lastLink("desabonner")!.t)!;
    expect(await alerts.unsubscribeLink(db, l.kind, l.id)).toBe("done");
    expect(await alerts.unsubscribeLink(db, l.kind, l.id)).toBe("already");
    expect(await alerts.checkAlerts(db)).toEqual({ checked: 2, sent: 0 });
  });

  it("liste d'attente : une seule ligne par adresse, pas de second email dans l'heure", async () => {
    const before = sent.length;
    await alerts.joinWaitlist(db, "fan@exemple.fr");
    await alerts.joinWaitlist(db, "fan@exemple.fr");
    expect(sent.length - before).toBe(1);
    const [{ n }] = await db.execute<{ n: number }>(sql`SELECT COUNT(*)::int AS n FROM launch_subscribers`);
    expect(n).toBe(1);
    const l = tokens.verifyLink(lastLink("confirmer")!.ref, lastLink("confirmer")!.t)!;
    expect(l.kind).toBe("l");
    expect(await alerts.confirmLink(db, l.kind, l.id)).toBe("done");
    await alerts.joinWaitlist(db, "fan@exemple.fr"); // déjà inscrit : rien
    expect(sent.length - before).toBe(1);
  });

  it("purge des demandes jamais confirmées après 30 jours", async () => {
    await alerts.createAlert(db, { email: "oubli@exemple.fr", productId, size: null, market: "FR", targetCents: 10000 });
    await alerts.purgeUnconfirmed(db, new Date(Date.now() + 31 * 86_400_000));
    const [{ n }] = await db.execute<{ n: number }>(sql`SELECT COUNT(*)::int AS n FROM price_alerts WHERE status = 'pending'`);
    expect(n).toBe(0);
  });
});
