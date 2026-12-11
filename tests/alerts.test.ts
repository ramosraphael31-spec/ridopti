import { describe, expect, it } from "vitest";
import { normalizeEmail, parseAlertForm, shouldNotify } from "@/lib/alerts/rules";
import { signLink, verifyLink } from "@/lib/alerts/tokens";
import { escapeHtml, maskEmail } from "@/lib/email";
import { MARKETS } from "@/lib/feeds/types";
import { bestByMarket } from "@/lib/pricing/engine";
import { budgetPath, parseBudget, underBudget } from "@/lib/seo-pages";

const ID = "3f2b1c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d";

function form(values: Record<string, string>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(values)) f.set(k, v);
  return f;
}

describe("formulaire d'alerte", () => {
  const ok = { email: " Pilote@Exemple.FR ", productId: ID, size: "M", market: "BE", target: "249,90", consent: "on" };
  it("accepte et normalise", () => {
    expect(parseAlertForm(form(ok))).toEqual({ ok: true, value: { email: "pilote@exemple.fr", productId: ID, size: "M", market: "BE", targetCents: 24990 } });
  });
  it("taille vide = toutes tailles", () => {
    const r = parseAlertForm(form({ ...ok, size: "" }));
    expect(r.ok && r.value.size).toBeNull();
  });
  it.each([
    ["email", "pas-un-email"],
    ["productId", "123"],
    ["market", "US"],
    ["target", "0"],
    ["target", "abc"],
    ["consent", ""],
  ])("refuse %s = %s", (k, v) => expect(parseAlertForm(form({ ...ok, [k]: v })).ok).toBe(false));
  it("emails", () => {
    expect(normalizeEmail("a@b.co")).toBe("a@b.co");
    expect(normalizeEmail("a@b")).toBeNull();
    expect(normalizeEmail(`${"x".repeat(250)}@b.co`)).toBeNull();
  });
});

describe("quand envoyer l'alerte", () => {
  const now = new Date("2026-12-11T10:00:00Z");
  const fresh = { targetCents: 30000, lastNotifiedAt: null, lastNotifiedTotalCents: null };
  it("prix sous le seuil → oui", () => expect(shouldNotify(fresh, 29900, now)).toBe(true));
  it("prix égal au seuil → oui", () => expect(shouldNotify(fresh, 30000, now)).toBe(true));
  it("au-dessus du seuil → non", () => expect(shouldNotify(fresh, 30100, now)).toBe(false));
  it("aucune offre → non", () => expect(shouldNotify(fresh, null, now)).toBe(false));
  it("même prix que le dernier email → non", () =>
    expect(shouldNotify({ ...fresh, lastNotifiedAt: new Date("2026-12-09T10:00:00Z"), lastNotifiedTotalCents: 29000 }, 29000, now)).toBe(false));
  it("nouvelle baisse, mais email il y a 5 h → non", () =>
    expect(shouldNotify({ ...fresh, lastNotifiedAt: new Date("2026-12-11T05:00:00Z"), lastNotifiedTotalCents: 29000 }, 28000, now)).toBe(false));
  it("nouvelle baisse, email il y a 2 jours → oui", () =>
    expect(shouldNotify({ ...fresh, lastNotifiedAt: new Date("2026-12-09T10:00:00Z"), lastNotifiedTotalCents: 29000 }, 28000, now)).toBe(true));
});

describe("liens signés des emails", () => {
  it("aller-retour", () => {
    const { ref, t } = signLink("a", ID);
    expect(verifyLink(ref, t)).toEqual({ kind: "a", id: ID });
  });
  it("refuse une signature modifiée, un autre id ou un autre type", () => {
    const { ref, t } = signLink("a", ID);
    expect(verifyLink(ref, t.slice(0, -1) + (t.endsWith("A") ? "B" : "A"))).toBeNull();
    expect(verifyLink(ref.replace("5d", "5e"), t)).toBeNull();
    expect(verifyLink(ref.replace(/^a_/, "l_"), t)).toBeNull();
    expect(verifyLink("n'importe quoi", t)).toBeNull();
    expect(verifyLink(undefined, undefined)).toBeNull();
  });
});

describe("emails", () => {
  it("échappe le HTML", () => expect(escapeHtml(`<a href="x">'&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;"));
  it("masque l'adresse dans les logs", () => expect(maskEmail("raphael@exemple.fr")).toBe("ra***@exemple.fr"));
});

describe("pages budget", () => {
  it("lit uniquement les paliers prévus", () => {
    expect(parseBudget("casque", "moins-de-200-euros")).toBe(200);
    expect(parseBudget("casque", "moins-de-199-euros")).toBeNull();
    expect(parseBudget("casque", "shark-spartan")).toBeNull();
    expect(budgetPath("gants", 50)).toBe("/gants-moto/moins-de-50-euros");
  });
  it("filtre et trie par prix total", () => {
    const ps = [{ id: 1, minTotalCents: 19000 }, { id: 2, minTotalCents: null }, { id: 3, minTotalCents: 15000 }, { id: 4, minTotalCents: 20100 }];
    expect(underBudget(ps, 200).map((p) => p.id)).toEqual([3, 1]);
  });
});

describe("prix selon le pays", () => {
  const now = new Date("2026-12-11T10:00:00Z");
  const base = { status: "active", inStock: true, priceCheckedAt: "2026-12-11T09:00:00Z" };
  it("classe les pays par prix total livré", () => {
    const offers = [
      { ...base, id: "fr", merchantCountry: "FR", priceCents: 20000, shippingCents: 0 },
      { ...base, id: "de", merchantCountry: "DE", shipsTo: ["FR"], shippingRates: { FR: { flatCents: 1500, freeThresholdCents: null } }, priceCents: 17000, shippingCents: 500 },
    ];
    const rows = bestByMarket(offers, MARKETS, now);
    expect(rows.map((r) => [r.market, r.best.totalCents, r.best.offer.id])).toEqual([
      ["DE", 17500, "de"],
      ["FR", 18500, "de"],
    ]);
  });
});
