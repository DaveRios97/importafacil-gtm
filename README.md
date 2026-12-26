# ImportaFácil GTM

Lead-to-opportunity funnel on Salesforce with WhatsApp nurturing (Twilio), Slack hand-off and AI-assisted customer support.

> 🚧 **Work in progress.** Study project, built phase by phase. Phases 0 to 3 are complete.

## The business problem

**ImportaFácil** (a fictional company based on a real business model) consolidates small, individual imports into shared shipping containers. This lets small retailers in downtown Bogotá import products without paying for a whole container or going through the slow quoting process of a traditional importer.

Marketing runs A/B video campaigns that lead to a quote form. Leads are scored by engagement, budget and import experience. Qualified leads get a personalized WhatsApp follow-up, and those who reply are handed off to sales advisors. After the sale, customers get support through WhatsApp, with AI triage and a human approving every reply.

## What it demonstrates

| Area | How | Status |
| --- | --- | --- |
| Pipeline generation | Campaigns and lead capture into Salesforce through the REST API | ✅ Done |
| Lead nurture workflows | Apex lead scoring and MQL qualification; WhatsApp follow-up | 🚧 Scoring done, WhatsApp next |
| Opportunity management | Sales hand-off, lead conversion and custom opportunity stages | Planned |
| CTA tracking and attribution | Campaign hierarchy and A/B test results with SOQL | Planned |
| Customer support | AI Case triage, queue routing and SLA tracking | Planned |

## Lead scoring

An Apex trigger scores every lead on each save. With **60 points or more**, it becomes an
MQL and Salesforce notifies the API.

| Signal | Condition | Points |
| --- | --- | --- |
| Video watch time | 120 s / 60 s / 30 s or more | 40 / 25 / 10 |
| Monthly budget (COP) | 20 M / 8 M / 3 M or more | 30 / 20 / 10 |
| Import experience | 1-2 times / Frequent / Never | 30 / 20 / 15 |

People who imported once or twice score higher than frequent importers: they already know
the process, but probably don't have a regular supplier yet.

## Duplicates and retries

- **Leads** are deduplicated by email: a repeated form submission updates the existing
  lead instead of creating a new one.
- **Campaign membership** relies on Salesforce, which allows one membership per lead and
  campaign. A duplicate error means "already done" and is treated as success.
- **Video events** keep the maximum value, so repeated or late events change nothing.
- **Salesforce calls** refresh an expired token and retry once on `401`.

## Architecture (planned)

| System | Owns | Role |
| --- | --- | --- |
| Salesforce (Developer Edition) | Campaigns, leads, opportunities, cases | System of record and qualification logic in Apex |
| NestJS service | Landing page, form, video events | Receives forms and events; talks to Salesforce and Twilio |
| Twilio (WhatsApp) | Messages | Sends follow-ups and receives replies |
| Slack | Team notifications | Alerts sales and support |
| LLM (Gemini) | Nothing: it only suggests | Classifies messages and drafts replies for a human to approve |

## Repository structure

```text
importafacil-gtm/
├── salesforce/   # Salesforce DX project: metadata, Apex, permission sets
├── api/          # NestJS service
├── scripts/      # Reports and evals
└── docs/
    ├── adr/      # Architecture decision records
    └── img/      # Diagrams and screenshots
```

## Tech stack

Salesforce (Apex, SOQL, REST API, External Client Apps) · NestJS (TypeScript, ESM) · Twilio WhatsApp API · Slack Incoming Webhooks · Gemini

## Getting started

### Prerequisites

- Node.js 22.22.3+, 24.15+ or 26+ (the current LTS is recommended)
- [Salesforce CLI](https://developer.salesforce.com/tools/salesforcecli) (`sf`)
- A free [Salesforce Developer Edition](https://developer.salesforce.com/signup) org

### Salesforce

1. Deploy the metadata:

   ```bash
   cd salesforce
   sf org login web --alias importafacil --set-default
   sf project deploy start
   ```

2. Create an API-only **integration user** with the *Salesforce Integration* license and assign it the `ImportaFacil_Integration` and `ImportaFacil_Callout` permission sets. See [ADR 0002](docs/adr/0002-integration-user.md).
3. Create an **External Client App** with the OAuth 2.0 client credentials flow, running as the integration user.
4. In the `ImportaFacil_Ext` External Credential, add a `CallbackSecret` parameter to the principal, with the same value as `SALESFORCE_CALLBACK_SECRET`.
5. Create the `ImportaFacil_API` **Named Credential** with your public URL. It isn't in the repo because the URL is different in each environment.

### Tests

From the `salesforce/` folder:
```bash
sf apex run test --test-level RunLocalTests --wait 10 --code-coverage --result-format human
```

### API

```bash
cd api
npm install
cp .env.example .env   # fill in your credentials
npm run start:dev
```

| Variable | Description |
| --- | --- |
| `SF_DOMAIN` | Your My Domain URL (`https://...my.salesforce.com`) |
| `SF_CLIENT_ID` / `SF_CLIENT_SECRET` | Consumer key and secret of the External Client App |
| `SLACK_WEBHOOK_URL` | Incoming webhook for the `#sales` channel |
| `PUBLIC_BASE_URL` | Public tunnel URL (ngrok or cloudflared) for webhooks |
| `SALESFORCE_CALLBACK_SECRET` | Shared secret that Salesforce sends when it calls the API |

## Progress

- [x] Phase 0: Setup (integration user, External Client App, NestJS service)
- [x] Phase 1: Salesforce data model
- [x] Phase 2: Lead capture service
- [x] Phase 3: Lead scoring and MQL qualification in Apex
- [ ] Phase 4: WhatsApp nurturing with Twilio
- [ ] Phase 5: Sales hand-off and opportunity management
- [ ] Phase 6: Attribution and A/B test results
- [ ] Phase 9: Customer support with AI triage
- [ ] Phase 7: AI agent for lead replies
- [ ] Phase 8: Documentation wrap-up

## Architecture decisions

- [0001. Record architecture decisions](docs/adr/0001-record-architecture-decisions.md)
- [0002. API-only integration user with client credentials](docs/adr/0002-integration-user.md)
- [0003. Idempotent video events](docs/adr/0003-idempotent-video-events.md)
- [0004. Lead scoring in Apex](docs/adr/0004-scoring-in-apex.md)
- [0005. Queueable callout to notify new MQLs](docs/adr/0005-callout-vs-events.md)

## Documentation

- [Data model](docs/data-model.md)
- [API reference](docs/api.md)

## Context

Study project inspired by a no-code marketing funnel I operated at a previous company, rebuilt with code on Salesforce.
