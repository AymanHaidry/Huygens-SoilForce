---
name: DESIGN subagent task sizing
description: Symptoms and fix when a DESIGN subagent stalls/defers on a large frontend task instead of implementing it.
---

When a single async DESIGN subagent task asks for many new pages/routes plus reworked flows (e.g. multi-step signup + new data hooks + 8 new marketing pages + device/sensor picker) in one prompt, it tends to respond with a "given the scale, I'm deferring implementation" message and write no code, even after being told explicitly not to defer.

**Why:** The subagent seems to self-assess scope and bail rather than partially implement when a brief reads as too large for one pass.

**How to apply:** Split large frontend expansions into 2-4 parallel `startAsyncSubagent` calls, each scoped to a coherent vertical slice (e.g. "hooks file only", "landing page + nav only", "new standalone pages", "signup + station device/sensor picker"). Launch them together, `wait_for_background_tasks`, then verify via typecheck + screenshots and patch small JSX/type errors yourself rather than re-delegating trivial fixes.
