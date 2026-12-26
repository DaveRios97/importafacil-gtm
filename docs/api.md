# API

Base URL in local development: `http://localhost:3000`

All endpoints validate their input and return `400` with a list of errors when the
body is invalid.

## POST /leads

Captures a quote form submission from the landing page.

1. Looks up an unconverted Lead by email. If it exists, it updates it; otherwise it
   creates one with `Status = New` and `LeadSource = Web`. The status of an existing
   lead is never reset, because it may already be an MQL.
2. Adds the lead to the campaign of the video it watched, with the member status
   `Registered`.

**Body**

| Field | Type | Rules |
| --- | --- | --- |
| `firstName` | string | Required, max 40 characters |
| `lastName` | string | Required, max 80 characters |
| `company` | string | Required, max 255 characters |
| `email` | string | Valid email |
| `phone` | string | E.164 format, e.g. `+573001234567` |
| `productCategory` | string | `Apparel & Textiles`, `Footwear`, `Electronics`, `Home`, `Toys` or `Other` |
| `monthlyBudget` | integer | 0 or more, in COP |
| `importExperience` | string | `Never`, `1-2 times` or `Frequent` |
| `video` | string | `A` or `B` |

The landing page sends the video variant, not a Salesforce campaign Id. The service maps
`A` and `B` to the child campaigns through environment variables, so browser input
never selects internal Ids and the page doesn't depend on any org.

**Responses**

| Status | Body | Meaning |
| --- | --- | --- |
| `201` | `{ "leadId": "00Q...", "created": true, "membership": "created" }` | Lead created or updated, and campaign membership handled |
| `400` | Validation errors | The body is invalid |

`membership` is `already-member` when the lead was already in that campaign. Sending
the same request twice creates no duplicates.

```bash
curl -sS -X POST http://localhost:3000/leads \
  -H 'Content-Type: application/json' \
  -d '{"firstName":"Ana","lastName":"Gómez","company":"Ana Shop","email":"ana@example.com","phone":"+573001234567","productCategory":"Footwear","monthlyBudget":9000000,"importExperience":"1-2 times","video":"A"}'
```

## POST /events/video

Records how many seconds of the campaign video a lead watched. The service keeps the
**maximum** value received, so repeated or out-of-order events don't change the result
(see [ADR 0003](adr/0003-idempotent-video-events.md)).

**Body**

| Field | Type | Rules |
| --- | --- | --- |
| `leadId` | string | Salesforce Lead Id (starts with `00Q`, 15 or 18 characters) |
| `seconds` | integer | Between 0 and 3600 |

**Responses**

| Status | Body | Meaning |
| --- | --- | --- |
| `200` | `{ "updated": true, "videoSeconds": 150 }` | The value increased |
| `200` | `{ "updated": false, "videoSeconds": 150 }` | Same or lower value: nothing changed |
| `400` | Validation errors | Invalid Id format or seconds |
| `404` | `Lead not found` | No unconverted lead with that Id |

## POST /nurture/send

Called by Salesforce when leads become MQLs. Requires the `X-Callback-Secret` header.
Leads without a phone are skipped, so one incomplete lead doesn't reject the batch.

**Body:** an array of leads.

| Field | Type | Rules |
| --- | --- | --- |
| `leadId` | string | Salesforce Lead Id |
| `firstName`, `phone`, `category` | string or null | Optional |

| Status | Body | Meaning |
| --- | --- | --- |
| `202` | `{ "accepted": 1, "skipped": 1 }` | Leads received |
| `400` | Validation errors | The body is invalid |
| `401` | `Unauthorized` | The secret is missing or wrong |

## GET /health/salesforce

Checks that the service can get a token and query Salesforce as the integration user.

| Status | Body |
| --- | --- |
| `200` | `{ "ok": true }` |
| `503` | `{ "ok": false }` (details are logged, not returned) |
