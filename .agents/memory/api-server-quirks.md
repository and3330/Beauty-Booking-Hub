---
name: api-server quirks
description: Non-obvious build/runtime gotchas when editing the salon api-server (esbuild bundle, no watcher, Express guard scoping)
---

# api-server quirks

- **Must restart the workflow after editing server code.** The dev script does
  `build && start` (esbuild bundle, then `node dist/index.mjs`) with NO file watcher.
  Editing a `.ts` file does nothing until you restart `artifacts/api-server: API Server`.
  **Why:** repeatedly saw stale behavior / old route guards because curl hit the
  previously-built bundle. **How to apply:** after any api-server edit, restart the
  workflow before curl-verifying.

- **esbuild cannot resolve `zod/v4` subpath import** in this bundle setup. Importing
  it breaks the build. **How to apply:** for request validation in api-server routes,
  write manual parse/validate helpers instead of `import { z } from "zod/v4"`.

- **Express: `router.use(mw, subRouter)` applies the middleware to the WHOLE router,
  not just that sub-path.** Chaining a guard this way silently gated every route.
  **How to apply:** scope guards by path — `router.use("/me", requireAuth)` then mount
  the sub-router separately — so public vs admin vs login-gated routes stay distinct.
