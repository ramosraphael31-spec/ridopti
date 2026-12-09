/**
 * Test d'intégration de la chaîne d'import complète (flux → matching → prix → BDD).
 * Nécessite une base Postgres JETABLE : TEST_DATABASE_URL=postgres://… npm test
 * (elle est vidée au début du test). Ignoré si la variable est absente.
 */
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const url = process.env.TEST_DATABASE_URL;

describe.skipIf(!url)("import de bout en bout (Postgres)", () => {
  let db: import("@/lib/db").DB;
  let schema: typeof import("@/lib/db/schema");
  let queue: typeof import("@/lib/import/queue");

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    const admin = postgres(url!, { max: 1, onnotice: () => {} });
    await admin.unsafe("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public; DROP SCHEMA IF EXISTS drizzle CASCADE;");
    await migrate(drizzle(admin), { migrationsFolder: "drizzle" });
    await admin.end();

    (await import("@/lib/config")).resetConfigCache();
    db = (await import("@/lib/db")).getDb();
    schema = await import("@/lib/db/schema");
    queue = await import("@/lib/import/queue");
    const { DEMO_MERCHANTS } = await import("@/config/merchants");
    await db.insert(schema.merchants).values(DEMO_MERCHANTS.map((m) => ({ ...m, networkMerchantId: m.networkMerchantId ?? null })));
  }, 60_000);

  afterAll(async () => {
    await (await import("@/lib/db")).closeDb();
  });

  async function run(merchantId: string, opts: { tier?: string; fixtureVariant?: string; targetSkus?: string[] } = {}) {
    const [r] = await db
      .insert(schema.feedRuns)
      .values({ merchantId, tier: opts.tier ?? "full", fixtureVariant: opts.fixtureVariant, targetSkus: opts.targetSkus, status: "running", startedAt: new Date() })
      .returning();
    const res = await queue.executeRun(db, r);
    if (!res.ok) throw new Error(res.error);
    return res.stats;
  }

  it("FR crée les fiches, ES et DE se rattachent par EAN / MPN, titres seuls → file manuelle", async () => {
    const fr = await run("motopiste-fr");
    expect(fr.rejected).toBe(3); // prix 0, prix vide, USD
    expect(fr.seeded).toBe(49);
    expect(fr.orphans).toBe(1); // ligne sans marque ni identifiant

    const es = await run("rutamoto-es");
    expect(es.rejected).toBe(2); // lien manquant, prix absurde
    expect(es.seeded).toBe(0); // tout le catalogue ES existe déjà
    expect(es.candidates).toBe(0);
    expect(es.matchedMpn).toBeGreaterThan(0); // lignes sans EAN

    const de = await run("kurvenwerk-de");
    expect(de.seeded).toBe(2); // exclusivités DE
    expect(de.candidates).toBe(29); // lignes sans EAN ni MPN : jamais rattachées automatiquement

    const [{ n }] = await db.execute<{ n: number }>(sql`SELECT COUNT(*)::int AS n FROM products`);
    expect(n).toBe(51);
  });

  it("frais de port : table marchand appliquée quand le flux ne les donne pas", async () => {
    const rows = await db.execute<{ price_cents: number; shipping_cents: number; shipping_source: string }>(
      sql`SELECT price_cents, shipping_cents, shipping_source FROM offers WHERE merchant_id = 'motopiste-fr' AND status = 'active'`,
    );
    for (const r of rows) {
      expect(r.shipping_source).toBe("merchant_table");
      expect(r.shipping_cents).toBe(r.price_cents >= 9900 ? 0 : 690);
    }
  });

  it("second import : -62 % et +160 % en quarantaine, prix affiché inchangé, historique des vraies baisses", async () => {
    const before = await db.execute<{ price_cents: number }>(sql`SELECT price_cents FROM offers WHERE merchant_sku = 'MP-001-1'`);
    const stats = await run("motopiste-fr", { fixtureVariant: "update" });
    expect(stats.quarantined).toBe(13); // 12 tailles MP-001 + MP-006-3
    const [q] = await db.execute<{ status: string; price_cents: number; pending_price_cents: number }>(
      sql`SELECT status, price_cents, pending_price_cents FROM offers WHERE merchant_sku = 'MP-001-1'`,
    );
    expect(q.status).toBe("quarantined");
    expect(q.price_cents).toBe(before[0].price_cents);
    expect(q.pending_price_cents).toBeLessThan(q.price_cents * 0.5);

    const [{ n }] = await db.execute<{ n: number }>(sql`
      SELECT COUNT(*)::int AS n FROM price_history ph JOIN offers o ON o.id = ph.offer_id WHERE o.merchant_sku LIKE 'MP-012-%'`);
    expect(n).toBeGreaterThanOrEqual(2 * 12); // prix initial + baisse de 18 %, pour chaque taille
  });

  it("palier horaire : seules les offres ciblées sont touchées, rien n'est marqué disparu", async () => {
    const stats = await run("rutamoto-es", { tier: "hot", targetSkus: ["RM101", "RM102"] });
    expect(stats.rowsRead).toBe(2);
    expect(stats.gone).toBe(0);
  });

  it("import complet : une offre absente du flux passe en 'gone'", async () => {
    await db.execute(sql`INSERT INTO offers (merchant_id, merchant_sku, title, price_cents, affiliate_url, price_checked_at)
      VALUES ('rutamoto-es', 'RM-DISPARU', 'Vieux casque', 10000, 'https://x.example', now())`);
    const stats = await run("rutamoto-es");
    expect(stats.gone).toBe(1);
  });

  it("la file ne duplique pas les jobs en attente", async () => {
    await db.execute(sql`UPDATE merchants SET last_full_import_at = NULL`);
    const first = await queue.enqueueDueRuns(db);
    const second = await queue.enqueueDueRuns(db);
    expect(first.length).toBe(3);
    expect(second.length).toBe(0);
    const claimed = await queue.claimNextRun(db);
    expect(claimed?.status).toBe("running");
  });
});
