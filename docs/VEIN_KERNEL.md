# Vein Kernel

Status: design proposal. Vein proof 0.0.6 is public with red Tiimo liquid
glass, live HTTPS rendering, Blood tests and Rust tests passing, and named
limits: workspace pills change tint only, shield is visual state only, no
JavaScript execution, sandbox, forms or grid. This document designs the
kernel that removes those limits one proof at a time.

## Pipeline as a graph

1. Fetch and parse produce DOM source cells. Scripts are counted, never
   executed, until the JavaScript decision lands with its own process
   boundary.
2. Style cells compute cascade per node from rules, inheritance and
   viewport cells. Specificity maths already lives in Blood.
3. Layout cells compute boxes. Text metrics are cells. Fixed height
   containers are firebreaks where ripples stop.
4. Paint effects run per layer only where geometry or style moved. Scroll
   is a transform source write waking no layout.
5. Hit test cells derive from boxes, invalidated only where geometry
   moved.

## Workspaces as graphs

Focus, Build, Read and Rest become separate graphs sharing one scheduler
with separate budgets. Foreground graph runs at full frame budget.
Background graphs park waves under tiny budgets. Switching workspace is a
budget change and a paint effect, not a rebuild. Each workspace graph has
its own capability set, so a page in one workspace cannot ripple into
another.

## Shield with facts

The shield reads capability tags and wave receipts. It shows which origins
hold live grants, which waves crossed capability boundaries, which refusals
fired and which graphs are parked by caps. Enforcement stays in the host
process boundary. The shield claims exactly what receipts prove.

## Profile as a Rizzbase file

History, bookmarks, credential metadata, workspace state and agent grants
live in one encrypted user owned file, the same envelope discipline as
Rizzbase projects. Sync, when it exists, moves ciphertext packs. The
browser never phones home with readable profile data. Own your browsing is
an architecture statement, not a slogan.

## Engine borrowing discipline

Servo components and SpiderMonkey remain candidates behind traits, separate
processes, licence and build review first, named in README and licence
notices. Borrowed parts feed source cells. Blood owns decisions. No privacy
or security claim without a test or audit behind it, the rule Vein already
publishes.

## Proof ladder

1. Incremental restyle proof. One class toggle, receipt shows the dirty
   cone, paint diff against full pipeline render is empty.
2. Incremental layout proof. One text edit, ripple stops at the firebreak
   ancestor, receipt proves it.
3. Workspace budget proof. Background graph parks, foreground stays smooth,
   switch costs a budget change.
4. Shield facts proof. Grants, refusals and parked graphs shown from
   receipts on a hostile test page.
5. Profile proof. Encrypted profile file, reopen with zero derived
   recomputation, sync pack contains ciphertext only.
