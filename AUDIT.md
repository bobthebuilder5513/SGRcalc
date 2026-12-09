# MechaniCalc prototype audit

**Audit basis:** the uploaded `MechaniCalc.html` prototype supplied for this task. This is a code and formula-logic review, not a third-party engineering certification or a full browser/device penetration test.

## Changes made in this pass

1. **Expression parser input validation:** the original tokenizer used `String.match()`, which extracted recognized tokens without proving that the entire expression had been consumed. Unsupported punctuation could therefore be skipped. The parser now scans the whole input and rejects the first unrecognized character. It also rejects non-finite results.
2. **Manufacturing-cost reference test:** the original test expected break-even at 500 MT/month, but its own inputs produce a contribution of ₹500/MT and fixed costs of ₹50,000/month, so break-even is 100 MT/month. The expected test value was corrected; the calculation formula was not changed.
3. **Physical temperature validation:** gas temperature inputs now reject values below absolute zero.
4. **Loan tenure validation:** EMI tenure is now required to be a whole number of months.
5. **Regression tests:** added a Node test suite covering every embedded module reference case, expression parsing edge cases and unit conversions. GitHub Pages deployment is configured to run tests first.

## Test result

`npm test` — **29 tests passed, 0 failed** after the changes in this audit pass.

## Findings still open

| Priority | Finding | Why it matters | Recommended next action |
|---|---|---|---|
| High | Natural-language input is keyword/regex matching, not semantic understanding. | Ambiguous queries can select the wrong calculator or extract a number into the wrong field. | Add a typed intent schema, confidence score, ambiguity handling and per-module parser tests. Keep computation deterministic. |
| High | Engineering coverage is only a small starter set. | No complete design coverage for ball mills, gearboxes, shafts, bearings, structural members, motors, dryers, classifiers, power systems, etc. | Expand one calculation family at a time with reviewed formulas, unit contracts, applicability limits and reference cases. |
| High | No external validation dossier exists for the formulas. | Embedded self-tests prove consistency with their expected values, not correctness against standards, manufacturer data or independent references. | Maintain a source register for every formula, with edition/date, assumptions and independently checked examples. |
| Medium | Formula-builder root search is heuristic over a finite range. | It may miss multiple roots, tangential roots, roots outside the range and roots separated by discontinuities. | Add bracketing strategy, residual checks, convergence status and explicit limitations. |
| Medium | History and saved formulas use browser local storage only. | Data is tied to one browser/profile and may be cleared; there is no backup or cross-device sync. | Add export/import first; add authenticated cloud sync only if required. |
| Medium | No backend, accounts, database, audit trail or API exists. | The current artifact is a static single-page application, not a multi-user SaaS platform. | Decide product scope before adding infrastructure; avoid a backend until there is a clear need. |
| Medium | GST helper does not determine legal applicability. | Tax rate, classification, place of supply, cess and ITC treatment depend on facts and current law. | Keep it as an arithmetic helper; add dated rate references and clear disclaimers before any compliance positioning. |
| Medium | Engineering input ranges and edge cases are not comprehensive. | The current checks do not cover every physical operating envelope or manufacturer-specific limit. | Add boundary, invalid and dimensional tests per module, then validate against authoritative engineering references. |
| Low | Browser-level visual/accessibility/device testing remains incomplete. | Node tests do not exercise the rendered interface, screen readers or mobile layouts. | Add Playwright browser tests and accessibility checks in a later pass. |

## Architecture decision

For this first publishable release, the existing single-page app is retained to avoid an unnecessary rewrite and preserve the supplied prototype. It can be hosted as a static GitHub Pages site. A later production rebuild should separate the calculation engine, formula metadata, UI, test data and any optional AI intent service. AI must never be the source of the numeric answer.
