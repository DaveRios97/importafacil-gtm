# 0003. Idempotent video events

Date: 2026-12-21 · Status: Accepted

## Context

The landing page reports how many seconds of the campaign video a lead watched. The
same event can arrive more than once (browser retries, network timeouts) or out of
order. The value feeds the lead score, so a wrong value changes who becomes an MQL.

## Decision

Store the **maximum** number of seconds received in `Lead.Video_Seconds__c`. The
endpoint reads the current value and only writes when the new value is higher. It
validates the Lead Id format and returns `404` when the lead doesn't exist.

## Alternatives considered

- **Add up the seconds:** a repeated event would count twice and inflate the score.
- **Store every event in a custom object:** keeps the full history, but adds storage,
  an extra object and an aggregation step that the score doesn't need.
- **Idempotency key per event:** works for any operation, but needs to store and look
  up keys. Taking the maximum makes the operation idempotent by design, with no extra
  state.

## Consequences

- Repeated and out-of-order events are safe: the result is the same.
- The individual viewing sessions are lost; only the furthest point watched remains.
- Reading and then writing is not atomic. Two simultaneous events could let a lower
  value overwrite a higher one. A stronger option is to enforce the maximum inside
  Salesforce, in the Lead trigger (phase 3), by comparing the old and the new value.

**Update (2026-12-26):** the Lead trigger now enforces the maximum inside Salesforce, so
simultaneous events can no longer lower the value.
