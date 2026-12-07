import { findPackage, PRODUCT_IDS, ENTITLEMENT_ID } from '@/lib/purchases';

/**
 * Unit coverage for the pure purchase-selection logic. `findPackage` decides
 * which store package the paywall buys for a given plan — the one piece of the
 * buy path with real branching, so it must never pick the wrong product or
 * match a subscription by package type alone.
 */

type Pkg = { packageType?: string; product: { identifier: string } };

const pkg = (identifier: string, packageType?: string): Pkg => ({
  packageType,
  product: { identifier },
});

describe('findPackage', () => {
  const monthly = pkg(PRODUCT_IDS.monthly, 'MONTHLY');
  const yearly = pkg(PRODUCT_IDS.yearly, 'ANNUAL');
  const lifetime = pkg(PRODUCT_IDS.lifetime, 'LIFETIME');

  it('matches a subscription by its exact product id', () => {
    const packages = [monthly, yearly];
    expect(findPackage(packages, 'monthly')).toBe(monthly);
    expect(findPackage(packages, 'yearly')).toBe(yearly);
  });

  it('matches lifetime by its exact product id', () => {
    expect(findPackage([lifetime, monthly], 'lifetime')).toBe(lifetime);
  });

  it('falls back to the LIFETIME package type when the id differs', () => {
    const oddId = pkg('some.other.lifetime.id', 'LIFETIME');
    expect(findPackage([oddId], 'lifetime')).toBe(oddId);
  });

  it('prefers an exact id match over the LIFETIME type fallback', () => {
    const oddId = pkg('some.other.lifetime.id', 'LIFETIME');
    const packages = [oddId, lifetime];
    expect(findPackage(packages, 'lifetime')).toBe(lifetime);
  });

  it('never matches a subscription by package type alone', () => {
    // A package typed MONTHLY but with a mismatched id must NOT be returned:
    // a subscription is only ever matched by its exact product id.
    const wrongId = pkg('unexpected.monthly.id', 'MONTHLY');
    expect(findPackage([wrongId], 'monthly')).toBeUndefined();
  });

  it('returns undefined when nothing matches', () => {
    expect(findPackage([], 'yearly')).toBeUndefined();
    expect(findPackage([monthly], 'yearly')).toBeUndefined();
  });
});

describe('store identifiers', () => {
  it('uses stable, namespaced product ids', () => {
    expect(PRODUCT_IDS.monthly).toBe('namflix.premium.monthly');
    expect(PRODUCT_IDS.yearly).toBe('namflix.premium.yearly');
    expect(PRODUCT_IDS.lifetime).toBe('namflix.premium.lifetime');
  });

  it('names the premium entitlement', () => {
    expect(ENTITLEMENT_ID).toBe('premium');
  });
});
