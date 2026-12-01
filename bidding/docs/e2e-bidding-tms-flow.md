# E2E checklist: Bidding ↔ TMS auction flow

## Prerequisites

- `BIDDING_SERVICE_URL` and matching `BIDDING_TMS_INTEGRATION_SECRET` on TMS and Bidding
- `PUSHER_*` on Bidding; `NEXT_PUBLIC_BIDDING_PUSHER_*` on TMS
- Client and vendor companies synced with `tmsClientId` / `tmsVendorId`
- `npm run outbox:worker` running in production

## Flow

1. **Client publish** — Client publishes load in Bidding; status `PUBLISHED`.
2. **TMS review** — Admin opens TMS → Bidding Management → requirement detail shows full review panel.
3. **Start auction** — Admin starts auction; status `AUCTION_LIVE`; vendors see load on discovery board.
4. **Concurrent bids** — Two vendors bid; loser receives `409 AUCTION_VERSION_CONFLICT`; event tape ordered by `occurredAt`; admin `participantCount` matches unique vendors.
5. **Close & curate** — Admin closes auction; curates up to 5 quotes with client prices; status `CURATED`.
6. **Client award** — Client sees Carrier 1…N rates on requirement detail; accepts T&C; handoff creates TMS indent at `PLACEMENT_PENDING` with `source=BIDDING`.
7. **TMS placement** — Admin completes vehicle placement in TMS; indent shows “Bidding marketplace” badge.
8. **Vendor execution** — Winning vendor sees trip under Assigned trips; advance and POD via Bidding BFF.
9. **Handoff retry** — If TMS is down during award, requirement stays `AWARDED` with outbox `TMS_CURATED_AWARD_HANDOFF_REQUESTED`; worker or admin “Retry TMS handoff” completes without duplicate indent.

## Automated tests

- `bidding/tests/auction/vendor-bid-visibility.test.ts` — bid visibility and rebids
- `TMS/src/lib/bidding/auction-bids.test.ts` — payload parsing and standing derivation
- `bidding/tests/auction/admin-requirement-detail.test.ts` — admin requirement detail API (requires DB)
