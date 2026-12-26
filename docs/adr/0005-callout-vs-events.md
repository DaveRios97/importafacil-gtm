# 0005. Queueable callout to notify new MQLs

Date: 2026-12-26 · Status: Accepted

## Context

When a lead becomes an MQL, the NestJS service must know, so it can send the WhatsApp
message. A trigger can't make a synchronous callout, and a batch can hold 200 leads.

## Decision

The `after` trigger collects the leads that just became MQLs and enqueues one
`SendNurtureJob` per batch. The job sends them all in a single request. A Named
Credential holds the URL, and an External Credential holds the shared secret.

## Alternatives considered

- **Platform Event:** the service subscribes through the Pub/Sub API and can catch up
  after being down. More resilient, but it needs a permanent subscriber.
- **Polling from the service:** simple, but adds delay and wastes API calls.

## Consequences

- One job and one request per batch, well within the platform limits.
- If the service is down, the job fails and is visible in Apex Jobs, but **it is not
  retried**: those leads get no message until someone acts.
- Every user who saves leads needs the `ImportaFacil_Callout` permission set, because the
  job runs as that user.
- Platform Events are the next step if lost messages become a problem.