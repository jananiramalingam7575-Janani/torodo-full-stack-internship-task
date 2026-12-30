# Bug log

Write one row per bug you fixed. A "bug" is one root cause; one complaint can point to two bugs, and two complaints can point to the same bug.

| # | Complaint(s) | Symptom (what people saw) | Root cause (file, function, why it was wrong) | Fix | Test that proves it |
|---|---|---|---|---|---|
| 1 | C1, C8 | Two customers could book the same slot, and repeated confirmation could create duplicate bookings. | `src/holds.js` – `createHold()` and `confirmHold()`. Concurrent requests were not safely serialized, and confirmation retries were not idempotent. | Added database transactions, safe repeated confirmation, and a partial unique index. | `test/holds.test.js` – concurrency and repeated confirmation tests. |
| 2 | C2 | Saturday 11 PM slots were missing. | `src/slots.js` – `openHours()`. Late closing hours were not applied correctly. | Corrected venue-specific late closing time handling. | `test/slots.test.js` – Saturday late-slot test. |
| 3 | C3 | Thursday 5 PM was charged at the off-peak rate. | `src/pricing.js` – `priceFor()`. Peak-hour pricing boundary was incorrect. | Corrected the peak-hour condition. | `test/pricing.test.js` – peak pricing test. |
| 4 | C4 | Weekend prices and special-date surcharges were incorrect. | `src/pricing.js` – `priceFor()`. Local date handling and special-date object matching were incorrect. | Used UTC weekday calculation and matched special dates using their `date` property. | `test/pricing.test.js` – weekend and special-date tests. |
| 5 | C5 | Valid mobile numbers with +91, spaces or hyphens were rejected. | `src/phone.js` – `normalisePhone()`. Only plain 10-digit numbers were accepted. | Added phone number normalization before validation. | `test/holds.test.js` – phone normalization tests. |
| 6 | C6, C7 | Expired holds continued blocking slots and counted towards the two-hold limit. | `src/holds.js` – `createHold()`. Expired holds were not consistently excluded from active hold checks. | Automatically released expired holds and counted only unexpired active holds. | `test/holds.test.js` – expired hold and hold-limit tests. |
| 7 | C8 | An expired hold returned the wrong confirmation response. | `src/holds.js` – `confirmHold()`. Automatically expired holds were marked released before their expiry was checked. | Added an expiry check for released holds, returning `410 HOLD_EXPIRED` when appropriate. | `test/holds.test.js` – expired confirmation test. |
| 8 | C9 | Football prices displayed an incorrect amount. | `public/format.js` – currency formatting did not correctly convert and display paise as rupees. | Corrected rupee conversion, Indian number grouping and paise display. | `test/format.test.js` – currency formatting tests. |
| 9 | C10 | Past slots appeared available on the US-hosted server. | `src/slots.js` – `slotStartMs()` and `isBookable()`. Server-local time was used instead of IST-based time. | Corrected IST-based date/time calculations and enforced minimum booking notice. | `test/slots.test.js` – minimum notice and past-slot tests. |

## The migration I added

File: `db/migrations/002_unique_slot_booking.sql`

It creates a partial unique index on `holds(slot_id)` for active and confirmed bookings.

A JavaScript availability check alone cannot prevent two simultaneous requests from both seeing the same slot as free. The database-level unique index prevents duplicate active holds or confirmed bookings for the same slot.

## Replay results

- Self-check day 2026-11-28: `fingerprint 43ce276db1` — Every response matches what was expected.
- Proof day 2026-12-05: `fingerprint c81cc53bd3`

## One thing I learned

I learned that application-level validation alone is not enough to prevent booking conflicts when multiple requests arrive simultaneously. Database transactions and unique indexes help maintain data consistency. I also learned how automated tests and replay data can verify fixes against real-world scenarios.