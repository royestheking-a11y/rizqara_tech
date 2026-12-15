# Rizqara AI Commerce Agent — Analysis of AiPraktor & Premium Hybrid Build Plan

_Prepared 15 Dec 2026. Source: public pages of aipraktor.com (home + /help, 172 FAQs)._

---

## 1. What AiPraktor actually is

A Bangladeshi **multi-channel AI sales agent SaaS** for f-commerce and service businesses. A business connects its Facebook Page and the AI answers customers, shows products, takes COD orders, and follows up after the sale.

| Area | What it does |
|---|---|
| **Channels** | Messenger, Instagram DM, FB/IG post comments (public reply + inbox DM), TikTok comments, website chat widget, WhatsApp (paid add-on) |
| **Conversation** | Bangla, English, Banglish. Reads images, transcribes voice notes, remembers each customer's recent history (separately per channel) |
| **Catalog grounding** | Prices, stock and policies only come from the catalog/settings. It never invents prices or discounts; if a price is missing, a human takes over |
| **Image → product** | 3-stage match: product code in the image (OCR) → near-identical image (hash) → visual similarity (embeddings). If unsure, it shows up to 10 close matches |
| **Orders** | Collects name, phone and address in one message → creates a COD order in its own order book (Pending) → sends receipt image, order page link and rating request |
| **Post-sale** | Steadfast + Pathao courier booking and status push, delivery-day message, review request, inventory reservation, profit tab |
| **Follow-ups** | Reminders inside Meta's 24-hour window (hot/warm segments). Broadcasts only to people who messaged in the last 23 h |
| **Human handover** | AI decides when a human is needed and logs the reason → push, Chrome extension and dashboard alert → one-tap claim → timer → chat returns to the AI automatically. Typing "." in Messenger/WA takes over |
| **Copilot / CRM** | Per-customer timeline (images with AI descriptions, voice transcripts, orders), summary, Q&A, drafted next reply, lead extraction, 6-stage lead pipeline |
| **Agent Desk** | Owner changes the AI in plain language ("make delivery ৳80") → it shows the current value → draft → test in a phone preview → publish → one-click undo. 👍/👎 feedback rewrites instructions or KB |
| **Knowledge base** | Document RAG with hybrid search ("meaning + words") |
| **Saved replies** | Keyword auto-replies with no AI cost, live price placeholders, conversion stats |
| **Services** | Bookings and admissions (coaching, clinic, salon, travel), bKash/Nagad advance with TrxID, reminders the day before and a few hours before |
| **Catalog import** | WooCommerce sync, CSV/XLSX, manual entry, or "paste any product URL / FB post link" for AI extraction. No Shopify/Daraz store sync |
| **Platform** | Next.js (Turbopack) PWA, Chrome extension, public API + developer docs, multi-business (up to 50), team roles, encrypted tokens, nightly encrypted backups |
| **Pricing** | No monthly fee. Prepaid AI credits (৳1–2 per customer handled end to end), ৳50 free credit, recharge by bKash/Nagad/bank, AI pauses when credit runs out |

### How it works under the hood (inferred architecture)

```
Meta webhooks (Messenger/IG/comments) ─┐
WhatsApp linked-device bridge ─────────┼─► Ingest → Queue → Agent orchestrator ──► Send APIs
Website widget / TikTok / API ─────────┘                 │
                                                         ├─ LLM with tools:
                                                         │   search_catalog, match_image, get_size_chart,
                                                         │   create_order, track_courier, book_slot,
                                                         │   search_kb, handoff_to_human
                                                         ├─ STT (voice), vision (images)
                                                         ├─ Postgres + vector index (catalog/KB embeddings)
                                                         └─ Credit ledger (cost per reply, in paisa)
Dashboard (PWA) + Chrome extension + push ◄── realtime events (handover, orders, alerts)
```

### Their weak spots (our openings)

1. **WhatsApp is unofficial** (a linked-device/QR bridge through a third party). Their own FAQ admits the number can be **banned**, and they can't send buttons, cards, broadcasts or follow-ups there.
2. **No cross-channel identity.** The same person on Messenger and WhatsApp is treated as two customers.
3. **No Shopify/Daraz/Google Sheet sync.** Only WooCommerce.
4. **Couriers:** only Steadfast and Pathao (no RedX, Paperfly, eCourier).
5. **No COD fraud/return prevention** beyond a courier-check page, and no order-confirmation calls.
6. **Text-only replies.** No voice replies.
7. **Scale is untested.** They say they haven't measured hundreds of concurrent chats.
8. **Self-serve only.** No white-glove setup or agency/white-label offering.

---

## 2. Can we build it? Yes, with caveats

It's very doable for us technically. But it's a **standalone SaaS product, not a feature of the rizqara_tech website**. The current repo (React/Vite + Express/Mongo marketing site and admin) should only host the **product landing page and lead capture**. The product itself goes in a new repo and service.

**Things that gate the launch (outside our code):**
- **Meta App Review + Business Verification** for `pages_messaging`, `instagram_manage_messages`, `pages_manage_engagement`, and so on. Plan for 2–6 weeks plus a screencast demo.
- **WhatsApp Cloud API** (official) needs a Meta Business account, a verified display name and per-conversation fees.
- **Bangla voice transcription quality** must be benchmarked before we promise it, especially for phone numbers and addresses.
- **bKash/Nagad merchant APIs** need merchant onboarding for auto-verified payments.

---

## 3. "Hybrid + Premium": how we position above AiPraktor

"Hybrid" in five layers:

| Hybrid layer | What it means for us |
|---|---|
| **AI + human** | Their handover flow, plus **SLA-based routing**, skill-based assignment (sales vs. complaints), and a full co-pilot mode where the AI drafts and a human approves, for brands that don't want full autopilot |
| **Official + flexible channels** | **Official WhatsApp Cloud API** as the premium default (no ban risk; buttons, catalogs, template broadcasts, follow-ups outside 24 h). Unofficial bridge never offered |
| **Model routing** | Cheap fast model for routine replies, strong model for vision, complex cases and complaints → lower cost per chat with better quality where it matters |
| **Search** | Hybrid retrieval (vector + BM25 keyword + product-code exact match) for catalog and KB |
| **Business model** | **Self-serve credits** (match their ৳0/month entry) **+ Premium subscription** **+ Done-for-you managed setup** by the Rizqara team. That last one is our agency advantage, which they don't have |

### Premium differentiators (the "why pay more" list)

1. **Official WhatsApp** with interactive buttons, product catalog messages, approved-template broadcasts and re-engagement.
2. **Unified customer identity.** One profile across Messenger, IG, WA and web (matched by phone), so the whole relationship is in one place.
3. **COD Shield.** Pre-dispatch fraud score from courier history (Steadfast/Pathao/RedX success ratio), duplicate/fake-address detection, and an **automated confirmation message or AI voice call** before shipping. This directly cuts BD return rates, the #1 pain point for f-commerce.
4. **Voice replies in Bangla** (TTS) for customers who send voice notes.
5. **More integrations:** Shopify, Daraz (where API allows), Google Sheets live sync; RedX, Paperfly, eCourier couriers; SSLCommerz/bKash payment links with auto-verified TrxID.
6. **Revenue attribution analytics.** "AI closed ৳X this month" per channel, ad post and campaign; abandoned-chat recovery reports.
7. **Brand voice studio.** Train tone from the brand's best past replies; per-brand persona; approval workflow for agencies.
8. **White-label/agency mode.** Agencies manage many client brands under their own logo.
9. **Premium UX.** Luxury-grade dashboard consistent with the Rizqara brand aesthetic, PWA plus native-feel mobile, realtime inbox, Chrome extension for Meta Business Suite.
10. **Enterprise trust:** audit log, role-based access, data residency notes, uptime SLA, status page.

---

## 4. Recommended stack

| Layer | Choice | Why |
|---|---|---|
| App | **Next.js (App Router) + TypeScript**, Tailwind + Radix (reuse our design system) | Same skills as the current site; PWA-ready |
| API/workers | Node (Fastify or Next route handlers) + **BullMQ on Redis** | Webhook ingest must ack fast; processing goes through a queue with retries and per-conversation ordering |
| DB | **Postgres + pgvector** (Neon/Supabase/RDS) | Relational orders/ledger plus vectors in one place. Keep MongoDB only for the marketing site |
| AI | **Claude models with tool use**: Haiku 5.5 for routine turns, Sonnet 5.5 for vision/complex/complaints; image embeddings for product matching | Strong tool use + vision; routing controls cost |
| Voice | STT benchmarked for Bangla (Whisper-class vs. Google), TTS for premium voice replies | Must test on real BD voice notes |
| Realtime | WebSockets/SSE + Web Push + FCM | Handover alerts within seconds |
| Storage | Cloudinary (already used) or S3/R2 | Product images, receipts |
| Billing | Credit ledger in paisa + subscriptions; bKash/Nagad/SSLCommerz | Matches the market |
| Infra | Vercel (web) + Fly/Railway/AWS (workers) + Sentry + status page | Separate scaling of workers |

---

## 5. Phased roadmap

| Phase | Scope | Est. (2–3 devs) |
|---|---|---|
| **0. Validate (now)** | Submit Meta app + business verification; Bangla STT benchmark; interview 10 f-commerce brands; landing page + waitlist on rizqara.tech | 2 wks (runs in parallel) |
| **1. Core agent MVP** | Messenger + IG DM; catalog CSV import; catalog-grounded answers; order capture → order book; human handover + inbox; credit ledger; onboarding wizard | 5–6 wks |
| **2. Commerce depth** | Image → product matching; voice notes; comment auto-reply + DM; Steadfast/Pathao/RedX; receipts, reviews, 24-h follow-ups; WooCommerce + Shopify sync | 4–5 wks |
| **3. Premium layer** | Official WhatsApp Cloud API; unified identity; COD Shield; Agent Desk (draft → test → publish → undo); KB RAG; analytics & attribution | 5–6 wks |
| **4. Scale & monetize** | Subscriptions + credits; bKash/SSLCommerz; team roles; Chrome extension; PWA push; bookings module; public API; white-label | 4–5 wks |
| **5. Hardening** | Load test (hundreds of concurrent chats), eval suite for hallucination/price accuracy, security review, backups, SLA | ongoing |

**MVP to first paying pilot: about 10–12 weeks.** Full premium parity-plus: about 5–6 months.

---

## 6. Guardrails we must get right

- **Never invent prices, stock or discounts.** All facts come through tool calls; the reply is validated against tool output before sending.
- **Respect Meta policies:** 24-hour window, message tags, and template-only outreach on WhatsApp. No cold outreach.
- **An eval harness before every prompt/model change:** 200+ real BD conversations (Banglish, typos, voice) scored for accuracy, tone and correct handover.
- **Cost controls:** per-business spend caps, model routing, caching of catalog context.
- **Original brand and UI.** We learn from their feature set but write our own design, copy and flows.

---

## 7. Decisions needed from you

1. **Product name and brand.** A sub-brand of Rizqara Tech, or standalone?
2. **Target first:** product shops (clothing, cosmetics, mehndi), service businesses, or both?
3. **Pricing model:** credits only, subscription only, or hybrid (recommended)?
4. **Team and budget:** how many devs, and do we start Meta verification now?
5. **Pilot brands:** any existing Rizqara clients willing to test in Phase 1?
