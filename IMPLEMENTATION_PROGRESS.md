# Turrf buying-flow implementation progress

Source of truth: `Owner Preview/`. `dist/` is the hosting copy and was not updated.
Rollback point: git tag `pre-phase-1` at `7fb4197`. Paid orders and drafts live in the database and browser storage; a code rollback must keep those records.
Nothing was deployed or pushed.

## Current status

- Current phase: 7 — Verify the full release
- Status: ready for review
- Deployment: not started

## Phases

1. Remove horse setup and restore drafts — complete
2. Build the product designers — complete
3. Make the bag explicit and reversible — complete
4. Connect checkout and payment recovery — complete
5. Support assisted orders and quotes — complete
6. Deliver private orders and workshop updates — complete
7. Verify the full release — ready for review

## Phase 5 completed

- Ask Turrf on WhatsApp and bag enquiry save every selected line, artwork, prices and destination before a draft opens.
- Each saved enquiry gets a unique `TF-` reference. Reopening the same unchanged bag reuses that reference.
- A failed save keeps the bag and offers Retry. If WhatsApp cannot open, the reference and a copyable message stay on screen.
- Staff can open an enquiry, revise quantity, pack, rug size, add or remove items, reprice, and create a private review link.
- The rider review link shows the revision, lets the rider Edit, Remove, or ask on WhatsApp, and approve before delivery and payment.
- Other bag items appear as unchecked extras. A selected extra is included once. Unticked extras stay in the bag.
- Four bell boots, a veil and boots total ₹6,519.50 before GST.
- Outside India, destination details are collected, the enquiry is saved, and payment waits for a staff shipping quote.
- A confirmed item or destination change creates one requote. Browsing and a late rug size do not.
- A reference alone does not open the enquiry.

## Phase 6 completed

- Verified payment issues a private order link, shows Copy link, and emails the link when an address was supplied.
- Email failure leaves the order paid and the link on the site. Staff can retry delivery or replace a lost link.
- Ready pieces can be released while a rug size or fill is still pending.
- The rider or staff can confirm a rug size after payment. Submitting the same size twice keeps one rug job, the paid total and shipping.
- The private order page shows payment, overall progress and a status for each item, including lines without a job.
- Shipped appears only after staff record dispatch.

## Phase 7 verification

Phone-first checks ran at 320×568, 360×740, 390×844 and 1280×900 where the existing scripts support those sizes. Checkout, assisted enquiry, payment recovery and private order progress were exercised on an isolated Django origin with fake payments.

Covered paths: both homepage routes, collection, pad draft leave-and-return, bag undo, India checkout, assisted enquiry reuse, payment recovery, private order progress, rug size after payment, foreign-link denial, staff login, and denied enquiry access from another session.

## Files modified

- `Owner Preview/enquiry.js`, `guest.js`, `payment.js`, `proof.js`, `checkout.js`, `index.html`
- `Owner Preview/check_phase5.py`, `check_phase6.py`
- `backend/orders/models.py`, `enquiries.py`, `access.py`, `mail.py`, `api.py`, `services.py`, `catalog.py`, `staff.py`, `staff_urls.py`, `views.py`
- `backend/orders/migrations/0002_assisted_and_guest_access.py`
- `backend/orders/tests/test_assisted.py`
- `backend/production/services.py`, `backend/payments/services.py`
- `backend/config/settings.py`, `backend/config/urls.py`
- `backend/templates/admin/enquiry.html`, `enquiries.html`, `order.html`, `orders.html`
- `IMPLEMENTATION_PROGRESS.md`

## Tests

- `check_phase1.py` at 320×568, 390×844 and 1280×900: passed
- `check_phase2.py` at 320×568, 390×844 and 1280×900: passed
- `check_phase3.py` at 320×568, 360×740, 390×844 and 1280×900: passed
- `check_phase4.py` at 320×568, 360×740, 390×844 and 1280×900: passed
- `check_phase5.py` at 320×568, 390×844 and 1280×900: passed
- `check_phase6.py` at 320×568, 390×844 and 1280×900: passed
- `check_checkout.py` at 360×740, 390×844 and 1280×900: passed
- `check.py` at 360×740, 390×844 and 1280×900: passed
- `check_pricing.py`, `check_accessories.py`, `check_extra.py`, `check_quilting.py`, `check_rugs.py`: passed
- `check_staff.py`: passed
- Backend `manage.py test`: 34 tests passed
- Browser review of collection, bag, WhatsApp enquiry `TF-1012`, India payment, private order `TUR-1019`, late rug size, and a foreign order link

## Launch checklist

Ready in this isolated environment:

- Phone-first designer, bag, India checkout, assisted enquiry, private review and private order pages
- Fake local payments and console email
- Staff enquiry revision, shipping quote, per-line release, late rug size and dispatch

Still needs a business decision before launch:

- GST confirmation and rate (`TURRF_GST_CONFIRMED`, `TURRF_GST_BPS`)
- Live catalogue prices and confirmed sizes
- Supported destinations and the shipping quote process
- Razorpay test or live keys, webhook secret and capture settings
- Support phone for WhatsApp (`TURRF_SUPPORT_PHONE`)
- Live email sender (`TURRF_FROM_EMAIL`, `TURRF_EMAIL_BACKEND`, `TURRF_PUBLIC_ORIGIN`)
- Guest access, staff MFA and hosting secrets

Unsupported payment routes stay closed. Ordinary online checkout remains India-only until a shipping quote exists. Live Razorpay, live email and production deployment are not enabled.

The local checkout server on port 8004 currently has checkout disabled because GST is not confirmed. Isolated verification used a temporary origin with GST and fake payments.

## Known issues and incomplete items

- `dist/` was not refreshed. Refresh it from `Owner Preview/` only after review.
- Deployment stays a separate decision.
- Coat change inside the pad designer currently cycles through the ten coats.
- Staff still share private links by hand in WhatsApp.

## Decisions

- Prices stay on the current catalogue. The ₹8,806 example is the embroidered Polyester Drill pad plus veil plus bell pair. The assisted combine example is ₹6,519.50 before GST.
- One-level Undo restores the latest removal.
- Enquiry references are public labels. Access uses the private review or order token.
- Fake payments stay local.

## Deferred

Bandages, halters, WhatsApp Business API, automated WhatsApp notifications, WhatsApp team inbox.
