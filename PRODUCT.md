# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

static HTML/CSS/JS — user chose plain static over Astro/Next. No build step, no dependencies, deployable to any host. Constrains the build: no framework components, no bundler, hand-written CSS and vanilla JS only.

## Users

Primary: adults in Madrid deciding **where to eat tonight or this weekend**, in one of two situations:

1. **Undecided** — browsing on a phone, comparing three or four places, will pick in under two minutes. Needs to know fast: what kind of food, what it costs, whether it's open, whether it's worth it.
2. **Already interested** — someone recommended Vera, or they walked past it. Now they want confirmation and detail: the actual menu, the wine list, whether it fits a date / a group of six / a Tuesday afterwork, and how to book.

Both arrive overwhelmingly on mobile. Both are strangers to the restaurant. The job is the same: **decide, then act (book / call / navigate).**

Secondary, confirmed by the brief: people who want *more information* about a restaurant they already know of.

## Product Purpose

Vera's public website. It exists to convert an undecided or curious visitor into a reservation, a phone call, or a walk-in — and to be the authoritative source of truth about the restaurant (menu, hours, address, policies) so visitors don't have to trust third-party aggregators.

Success = reservation clicks and calls. Secondary success = the visitor understands the concept well enough to self-select correctly, so bookings match the room.

## Positioning

A contemporary neighbourhood bistro: **informal cooking held to serious standards, with a natural-wine list.** Not fine dining (no tasting-menu ceremony, no dress code, no formality tax) and not a casual chain (the cooking, the sourcing and the wine list are genuinely considered). The tension between those two is the whole identity — serious about the food, relaxed about everything else.

That combination is what a neighbouring restaurant cannot truthfully copy without actually doing both.

## Operating Context

- Occasions the room actually serves: weeknight dinners, couples, afterwork drinks with small plates, weekend lunch, small groups.
- The decision happens on a phone, often while walking or while other people wait for an answer. Time-to-answer matters more than depth.
- Visitors will cross-check against Google Maps and Google reviews. The site must not contradict them and must make the same facts easier to get.
- Reservation is the terminal action; phone is the fallback for same-day and for groups.

## Capabilities and Constraints

- Single-page static site (no CMS, no server, no build step).
- No booking backend. The reservation CTA is a form + phone, wired to a `mailto:`/endpoint placeholder the owner swaps for their real booking system (Covermanager, TheFork, own inbox).
- Legal/compliance requirements are binding and part of scope: Google Consent Mode v2 defaulted to `denied`, a cookie banner with equally prominent Accept/Reject, honeypot spam mitigation on every form, and an unchecked-by-default privacy-policy consent checkbox.
- Technical SEO is binding: one `<h1>`, logical heading nesting, `Restaurant` JSON-LD (not generic `LocalBusiness`), Open Graph + Twitter Cards.
- Performance is binding: animate only `transform` / `opacity`, `loading="lazy"` below the fold.
- Accessibility target: WCAG 2.1 AA contrast, verified — the audience spans ages.

## Brand Commitments

- Name: **Vera**. Location: **Madrid**.
- Nothing else is pre-existing. No logo, no photography, no prior site, no established voice. Everything visual and verbal is being established by this build.

## Evidence on Hand

**None is real yet.** Everything below is placeholder the owner must replace before the site goes live:

- **Testimonials** — invented at the user's explicit request; to be swapped for real reviews. Must be visibly marked in the source as placeholder.
- **Photography** — none exists. The user chose bespoke CSS/SVG art direction as placeholder, with the real `<picture>` markup already in place so swapping in photos is a `src` change.
- **Menu, prices, dishes, hours, address, phone, wine list, team** — invented placeholder. Plausible for a Madrid bistro, but fiction.
- **No** press, awards, ratings, or customer counts may be fabricated: those are trust claims a visitor can verify and be misled by. Testimonials are the single fabrication the user authorised.

## Product Principles

1. **Answer the four questions above the fold.** What kind of food, what it feels like, what it costs, how to book. A visitor who has to scroll to learn what Vera *is* has already opened another tab.
2. **Every screen keeps booking one tap away.** The decision can complete at any scroll depth; never make the visitor scroll back to act.
3. **Trust comes from specificity, not adjectives.** Real dish names, real prices, real hours, a named chef, a stated sourcing practice. "Passion for quality" persuades nobody.
4. **Serious and friendly at once.** Serious in the craft signals (typography, restraint, precision of information). Friendly in the voice and the warmth of the palette. Never stiff, never cute.
5. **Mobile is the design surface, not the adaptation.** The phone layout is the real product; desktop is the enhancement.
6. **Placeholder content is labelled as placeholder** in the source, so nothing fictional ships to production by accident.

## Accessibility & Inclusion

- WCAG 2.1 AA contrast ratios, verified algorithmically, across the whole palette in both surface tints.
- Audience spans a wide age range: body text must stay comfortably readable, tap targets ≥ 44px, and layout must survive user text scaling (spacing in `rem`).
- `prefers-reduced-motion` honoured throughout; the site must be fully usable and legible with all motion removed.
- Full keyboard operability with visible focus, including the cookie banner and every form.
