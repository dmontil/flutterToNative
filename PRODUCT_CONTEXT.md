# Product Context: FlutterToNative.pro

## 1) What this product is
- **FlutterToNative.pro** is a premium education product for experienced Flutter developers who want to transition to native mobile roles.
- It sells **one-time payment playbooks** (not subscription SaaS):
  - iOS Playbook: `$19.99`
  - Android Playbook: `$19.99`
  - Bundle (iOS + Android): `$29.99`
- Core promise: help senior Flutter engineers become interview-ready and production-ready in native iOS/Android **without starting from zero**.

## 2) Ideal customer profile (ICP)
- Developer profile:
  - Has solid Flutter experience.
  - Wants to move into native iOS and/or Android roles.
  - Cares about interview performance, architecture depth, and salary/career growth.
- Not the primary target:
  - Beginner programming students.
  - People only looking for free tutorials.

## 3) Core value proposition
- Translate existing Flutter experience into native credibility quickly.
- Focus on what matters for hiring and senior-level execution:
  - Native mental models.
  - Architecture patterns.
  - Interview preparation.
  - Production-oriented examples.

## 4) Product model and access
- Freemium content model with premium gated modules.
- Authentication via Supabase magic link.
- Entitlements in user profile determine access:
  - `ios_premium`
  - `android_premium`
  - `bundle_premium`
- Payment via Stripe Checkout.
- Entitlements granted through Stripe webhook on successful checkout.

## 5) Conversion funnel (actual business funnel)
1. Visitor lands on root or platform page.
2. User clicks CTA to pricing.
3. If not logged in: user goes to login (magic link).
4. Post-auth: checkout intent resumes and user is sent to Stripe.
5. Successful payment returns to success URL.
6. Stripe webhook grants entitlements.
7. User accesses premium content.

## 6) Primary business KPIs
- **Primary KPI:** purchases (`purchase` event / paid conversions).
- Supporting KPIs:
  - `begin_checkout`
  - checkout redirect success
  - login completion rate
  - pricing page CTR from platform pages
- Note: "registrations" alone are a secondary metric unless explicitly used as an optimization step.

## 7) Messaging and positioning
- Positioning is **career acceleration for experienced engineers**, not generic coding education.
- Best-performing angle should align with:
  - “From Flutter to native senior roles”
  - “Interview readiness + architecture depth”
  - “One-time payment, lifetime access”

## 8) Current known analytics caveat
- The codebase includes helper functions to send `trackEvent(...)` via `window.gtag`.
- If GA/gtag script is not loaded in runtime, these events will not fire even if code calls them.
- Vercel Analytics is present, but ad optimization usually requires explicit conversion events wired to ad platforms.

## 9) Domain and platform routing model
- Root domain: selector + shared routes.
- iOS and Android subdomains/paths are used to segment platform experience.
- Middleware routes traffic and supports cross-subdomain session helpers.

## 10) Source-of-truth code map
- Product overview and stack:
  - `/Users/monti/Developer/own_projects/flutterToIOS/flutter-to-ios-playbook/README.md`
- Main root marketing page:
  - `/Users/monti/Developer/own_projects/flutterToIOS/flutter-to-ios-playbook/src/app/page.tsx`
- Platform landings:
  - `/Users/monti/Developer/own_projects/flutterToIOS/flutter-to-ios-playbook/src/app/ios/page.tsx`
  - `/Users/monti/Developer/own_projects/flutterToIOS/flutter-to-ios-playbook/src/app/android/page.tsx`
- Pricing and checkout initiation:
  - `/Users/monti/Developer/own_projects/flutterToIOS/flutter-to-ios-playbook/src/app/pricing/page.tsx`
- Login and auth callback:
  - `/Users/monti/Developer/own_projects/flutterToIOS/flutter-to-ios-playbook/src/app/login/page.tsx`
  - `/Users/monti/Developer/own_projects/flutterToIOS/flutter-to-ios-playbook/src/app/auth/callback/page.tsx`
- Checkout API:
  - `/Users/monti/Developer/own_projects/flutterToIOS/flutter-to-ios-playbook/src/app/api/checkout/route.ts`
- Stripe webhook (entitlements grant):
  - `/Users/monti/Developer/own_projects/flutterToIOS/flutter-to-ios-playbook/src/app/api/webhooks/stripe/route.ts`
- Entitlement/session state:
  - `/Users/monti/Developer/own_projects/flutterToIOS/flutter-to-ios-playbook/src/components/auth/user-provider.tsx`
  - `/Users/monti/Developer/own_projects/flutterToIOS/flutter-to-ios-playbook/src/hooks/use-premium.ts`
- Analytics helpers:
  - `/Users/monti/Developer/own_projects/flutterToIOS/flutter-to-ios-playbook/src/lib/analytics.ts`
- Routing/multi-domain behavior:
  - `/Users/monti/Developer/own_projects/flutterToIOS/flutter-to-ios-playbook/src/middleware.ts`

## 11) Guidance for future agents
- Treat this as a **paid digital product** with checkout, not a generic lead-only site.
- When proposing growth or ad strategy, optimize for **purchase quality** and funnel completion, not raw traffic.
- Keep messaging aligned to senior career outcomes and interview readiness.
- Before changing pricing, checkout, or entitlement logic, verify impact across:
  - root domain,
  - iOS route/subdomain,
  - Android route/subdomain.

---
Last updated: 2026-04-14
