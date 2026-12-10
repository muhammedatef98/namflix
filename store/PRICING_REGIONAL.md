# Regional pricing — LIVE in App Store Connect (verified 7 Dec 2026)

These are the **actual prices currently live** on App Store Connect, read row by
row from each product's pricing table. They supersede the 10 Oct 2026 plan that
used to live in this file (that plan proposed monthly $7.99 / lifetime $49.99 and
was never saved — the owner set much cheaper prices instead).

- **Source of truth is App Store Connect**, not this file, not the local
  `ios/Namflix.storekit` test config, and not RevenueCat. This file only records
  what is live so the team doesn't have to re-read every storefront.
- Every subscription (monthly + yearly) carries a **"Free for the first week"** trial.
- Lifetime (`namflix.premium.lifetime`) is a **non-consumable**, one-time purchase.
- 16 Arab storefronts are manually adjusted; all other storefronts follow Apple's
  automatic tiers off the USD base.

## Global base (USD)

| Product | Base price |
|---|---|
| `namflix.premium.monthly` | **$3.99** |
| `namflix.premium.yearly` | **$19.99** |
| `namflix.premium.lifetime` | **$39.99** |

## Gulf storefronts

| Country | Monthly | Yearly | Lifetime |
|---|---|---|---|
| 🇸🇦 Saudi Arabia (SAR) | SAR 7.49 | SAR 37.99 | SAR 74.99 |
| 🇦🇪 UAE (AED) | AED 7.49 | AED 36.99 | AED 72.99 |
| 🇶🇦 Qatar (QAR) | QAR 7.49 | QAR 36.99 | QAR 72.99 |
| 🇧🇭 Bahrain (USD) | $1.99 | $9.99 | $19.99 |
| 🇰🇼 Kuwait (USD) | $1.99 | $9.99 | $19.99 |
| 🇴🇲 Oman (USD) | $1.99 | $9.99 | $19.99 |

## Other Arab storefronts

| Country | Monthly | Yearly | Lifetime |
|---|---|---|---|
| 🇪🇬 Egypt (EGP) | E£48.99 | E£244.99 | E£479.99 |
| 🇩🇿 Algeria (USD) | $0.99 | $4.99 | $9.99 |
| 🇮🇶 Iraq (USD) | $0.99 | $4.99 | $9.99 |
| 🇯🇴 Jordan (USD) | $0.99 | $4.99 | $9.99 |
| 🇱🇧 Lebanon (USD) | $0.99 | $4.99 | $9.99 |
| 🇱🇾 Libya (USD) | $0.99 | $4.99 | $9.99 |
| 🇲🇷 Mauritania (USD) | $0.99 | $4.99 | $9.99 |
| 🇲🇦 Morocco (USD) | $0.99 | $4.99 | $9.99 |
| 🇹🇳 Tunisia (USD) | $0.99 | $4.99 | $9.99 |
| 🇾🇪 Yemen (USD) | $0.99 | $4.99 | $9.99 |

**Pattern:** Gulf USD storefronts (BH/KW/OM) ≈ half the base; the local-currency
Gulf storefronts (SA/AE/QA) sit at the console's nearest point to that. Other Arab
storefronts are the floor — $0.99 / $4.99 / $9.99 — except Egypt, billed in EGP.

## Local test config

`ios/Namflix.storekit` (gitignored, simulator only) uses a single display price
per product with **no** regional pricing — it cannot model the per-country prices
above. Its display prices are kept roughly in line with the USD base:

| Product | storekit displayPrice |
|---|---|
| monthly | 3.99 |
| yearly | 19.99 |
| lifetime | 39.99 |

The free-week trial is not yet modeled in the storekit file (`introductoryOffer`
is null); the live store has it. Add an introductory offer there only if you need
to exercise the trial path in the simulator.

## Google Play (checked 10 Dec 2026)

- Monthly and yearly match the App Store table above. Algeria, Iraq, Jordan and Morocco use local currency at the same $0.99 / $4.99 level. Lebanon, Libya, Mauritania, Tunisia and Yemen aren't Play storefronts.
- **Lifetime now matches** (fixed 10 Dec 2026). It was $99.99 before. The base is $39.99, auto-converted everywhere, with these overrides: Egypt E£479.99, SAR 74.99, AED 72.99, QAR 72.99, and Bahrain, Kuwait and Oman $19.99. Algeria DZD 1,300, Iraq IQD 13,000, Jordan JOD 7.000 and Morocco MAD 89.99 are at the ~$9.99 level.
- Editing a Play price: open the purchase option or base plan URL with `#edit` on the end. Without it, "Set prices" stays greyed out. That isn't caused by the promo campaign, which is still live and unchanged.
