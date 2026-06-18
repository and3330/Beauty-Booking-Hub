---
name: wouter routing catch-all
description: How to match a base path AND its subpaths in this app's wouter setup (salon).
---

# wouter catch-all routes (matching `/admin` and `/admin/*`)

Use `path="/base/*?"` to match BOTH the base path itself (e.g. `/admin`) and all its
subpaths (`/admin/members`). Do NOT use `path="/base/:rest*"` — the named
zero-or-more wildcard does NOT match the bare base (`/admin`) in this wouter setup,
so requests fall through to the catch-all customer route and render the 404.

**Why:** `/admin/:rest*` silently failed to match `/admin`, making the whole admin
backend unreachable (it rendered the customer 404 instead). Symptom: a section
"isn't built / not complete" when it actually exists but is unrouted.

**How to apply:** The established convention in `artifacts/salon/src/App.tsx` is the
`/*?` form (also used for `/sign-in/*?`, `/sign-up/*?`). Inner `<Switch>`/`<Route>`
in the sub-app use full absolute paths (`/admin`, `/admin/members`) since there is
no `nest`/base offset on the outer route.
