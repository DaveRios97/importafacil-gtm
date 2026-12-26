# 0004. Lead scoring in Apex

Date: 2026-12-26 · Status: Accepted

## Context

Every lead needs a score, and leads with 60 points or more become MQLs. Leads can be
created or edited by the API, by a salesperson in the UI or by a file import.

## Decision

Calculate the score in Apex. A `before` trigger on Lead calls a handler, which uses
`LeadScoring`, a class with no queries or saves. The same trigger moves `New` and
`Nurturing` leads to `MQL`, and never moves a more advanced lead backwards.

## Alternatives considered

- **Salesforce Flow:** easier for admins to change, but harder to review in Git and to
  cover with unit tests.
- **The NestJS service:** leads edited in the UI or imported from a file would not be
  scored.
- **Formula field:** always up to date, but it can't change the lead status.

## Consequences

- The rule lives in one place and applies no matter who saves the lead.
- The score can't be edited by hand: the trigger recalculates it on every save.
- Changing a rule needs a developer and a deployment.
- An unhandled error in the trigger blocks the save, so it must stay simple and tested.