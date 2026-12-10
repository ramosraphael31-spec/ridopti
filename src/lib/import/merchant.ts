import type { Merchant } from "../db/schema";
import type { MerchantConfig, Network } from "../feeds/types";

export function toMerchantConfig(m: Merchant): MerchantConfig {
  return {
    id: m.id,
    name: m.name,
    country: m.country,
    network: m.network as Network,
    networkMerchantId: m.networkMerchantId,
    feedUrl: m.feedUrl,
    fixturePath: m.fixturePath,
    enabled: m.enabled,
    fullRefreshHours: m.fullRefreshHours,
    hotRefreshMinutes: m.hotRefreshMinutes,
    currency: m.currency,
    shippingFlatCents: m.shippingFlatCents,
    freeShippingThresholdCents: m.freeShippingThresholdCents,
    shipsTo: m.shipsTo,
    shippingRates: m.shippingRates,
    commissionRate: m.commissionRate,
    clickRefParam: m.clickRefParam,
    comparatorAllowed: m.comparatorAllowed,
    notes: m.notes,
  };
}
