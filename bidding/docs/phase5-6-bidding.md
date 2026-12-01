# Phase 5–6 — Bidding, negotiation, and award

## Offer state (derived)

`BidOffer` rows are immutable. Presentation status is computed from:

- `Bid.status` (`ACTIVE`, `WITHDRAWN`, `REJECTED`, `SUPERSEDED`, `ACCEPTED`)
- Latest offer `side` (`VENDOR` → awaiting client; `CLIENT` → awaiting vendor)
- `BidAcceptance` presence (`AGREED` before award)
- `LoadRequirement.status` and `awardedBidId` (`AWARDED` on winning bid)

## Phase 5 transitions

| Action | Actor | Preconditions | Result |
|--------|-------|---------------|--------|
| Submit bid | Vendor | Published requirement, approved vendor, not self-bid | `Bid` + offer seq 1 |
| Withdraw | Vendor | `Bid.ACTIVE`, requirement published | `Bid.WITHDRAWN` |
| Reject bid | Client | `Bid.ACTIVE`, requirement published | `Bid.REJECTED` |
| List/compare | Client | Own requirement | Client-facing prices only |

## Phase 6 transitions

| Action | Actor | Result |
|--------|-------|--------|
| Counteroffer | Vendor or client | New `BidOffer` row, `priorOfferId` chain |
| Accept offer | Recipient of latest offer | `BidAcceptance` (not final award) |
| Award | Client admin | `LoadRequirement.AWARDED`, winner `Bid.ACCEPTED`, others `SUPERSEDED`, `TripLink` + outbox |

## Pricing

All amounts use frozen `RequirementPricingSnapshot.markupRate` and `src/lib/pricing/policy.ts` (`ROUND_HALF_UP`, 2dp INR).

## Configuration

- `BIDDING_MAX_NEGOTIATION_OFFERS` (default 20) — max offer rows per bid.
