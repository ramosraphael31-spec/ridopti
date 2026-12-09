import { afterEach, describe, expect, it } from "vitest";
import { isPrelaunch, legalInfo, siteMode } from "@/lib/site";

const saved = { ...process.env };
afterEach(() => {
  process.env = { ...saved };
});

describe("site mode", () => {
  it("defaults to prelaunch (catalogue closed unless explicitly live)", () => {
    delete process.env.SITE_MODE;
    expect(siteMode()).toBe("prelaunch");
    process.env.SITE_MODE = "LIVE";
    expect(isPrelaunch()).toBe(true);
    process.env.SITE_MODE = "live";
    expect(isPrelaunch()).toBe(false);
  });

  it("reads legal info from env, blank = missing", () => {
    process.env.LEGAL_SIRET = "  ";
    process.env.CONTACT_EMAIL = "contact@example.com";
    const l = legalInfo();
    expect(l.siret).toBe("880 899 646 00033");
    expect(l.contactEmail).toBe("contact@example.com");
    expect(l.vatNote).toMatch(/293 B/);
  });

  it("falls back to the publisher defaults when env is unset", () => {
    delete process.env.LEGAL_SIRET;
    delete process.env.LEGAL_PUBLISHER_NAME;
    delete process.env.LEGAL_PHONE;
    const l = legalInfo();
    expect(l.siret).toBe("880 899 646 00033");
    expect(l.publisher).toBe("Raphaël RAMOS");
    expect(l.phone).toBe("07 81 06 36 54");
  });
});
