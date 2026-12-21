# Data model

The funnel uses Salesforce **standard objects** and adds custom fields only where
the business needs something the standard model doesn't have. All metadata lives in
`salesforce/force-app/`. Campaigns and their member statuses are **data**, so they
are documented here and must be created in each org.

## Entity relationship diagram

```mermaid
erDiagram
    CAMPAIGN ||--o{ CAMPAIGN : "parent of"
    CAMPAIGN ||--o{ CAMPAIGN_MEMBER : has
    LEAD ||--o{ CAMPAIGN_MEMBER : "joins as"
    CONTACT ||--o{ CAMPAIGN_MEMBER : "joins as"
    ACCOUNT ||--o{ CONTACT : has
    ACCOUNT ||--o{ OPPORTUNITY : has
    CAMPAIGN ||--o{ OPPORTUNITY : "primary source of"
    LEAD |o--o| ACCOUNT : "converts to"
    LEAD |o--o| CONTACT : "converts to"
    LEAD |o--o| OPPORTUNITY : "converts to"

    LEAD {
        picklist Status
        number Video_Seconds__c
        picklist Product_Category__c
        currency Monthly_Budget__c
        picklist Import_Experience__c
        number Score__c
    }
    OPPORTUNITY {
        picklist StageName
        currency Amount
        number Volume_CBM__c
        picklist Product_Category__c
    }
    CAMPAIGN_MEMBER {
        picklist Status
        boolean HasResponded
    }
```

## Custom fields

| Object | API name | Type | Purpose |
| --- | --- | --- | --- |
| Lead | `Video_Seconds__c` | Number(5, 0) | Seconds of the campaign video the lead watched (maximum value received, not a sum) |
| Lead | `Product_Category__c` | Picklist (global value set) | What the retailer wants to import |
| Lead | `Monthly_Budget__c` | Currency(16, 0) | Approximate monthly import budget, in COP |
| Lead | `Import_Experience__c` | Picklist (restricted) | `Never`, `1-2 times` or `Frequent` |
| Lead | `Score__c` | Number(3, 0), default 0 | Lead score, calculated by Apex. Read-only for the integration user |
| Opportunity | `Volume_CBM__c` | Number(4, 2) | Space the shipment takes in the shared container, in cubic meters |
| Opportunity | `Product_Category__c` | Picklist (global value set) | Mapped from the lead on conversion |

`Product_Category__c` uses the **Product_Category** global value set on both objects:
`Apparel & Textiles`, `Footwear`, `Electronics`, `Home`, `Toys`, `Other`. The field is
mapped from Lead to Opportunity in the lead conversion settings.

## Lead statuses

| Status | Meaning | Set by |
| --- | --- | --- |
| `New` (default) | The lead filled in the quote form | NestJS service |
| `Nurturing` | Being followed up, score below the threshold | Manual |
| `MQL` | Score reached 60 or more | Apex trigger |
| `Replied` | Replied to the WhatsApp follow-up | NestJS service |
| `Contacted` | A sales advisor called the lead | Sales advisor |
| `Qualified` (converted) | Ready to become an Account, Contact and Opportunity | Sales advisor, on conversion |
| `Disqualified` | Not a target customer | Sales advisor |

## Opportunity stages

| Stage | Type | Probability | Business meaning |
| --- | --- | --- | --- |
| `Quote Sent` | Open | 20% | The advisor sent the quote per cubic meter |
| `Deposit Paid` | Open | 50% | The customer paid a deposit to reserve space |
| `Consolidating` | Open | 70% | The goods are being grouped with other customers' goods |
| `In Transit` | Open | 85% | The container is on its way to Colombia |
| `Delivered` | Closed/Won | 100% | The goods were delivered |
| `Lost` | Closed/Lost | 0% | The customer dropped out |

## Campaigns (data, created in each org)

```text
Import Your First Product        (parent, totals for the A/B test)
├── Video A: Story               (child, retailer success story)
└── Video B: Costs               (child, step-by-step cost breakdown)
```

![Campaign hierarchy](img/campaign-hierarchy.png)

Each child campaign has these member statuses:

| Status | Default | Responded | Set when |
| --- | --- | --- | --- |
| `Registered` | Yes | No | The lead fills in the form |
| `WhatsApp Sent` | No | No | The WhatsApp follow-up is sent |
| `Replied` | No | Yes | The lead replies on WhatsApp |

The child campaign Ids go in `api/.env` as `SF_CAMPAIGN_VIDEO_A_ID` and
`SF_CAMPAIGN_VIDEO_B_ID`, because they change from one org to another.

## Integration user access

The `ImportaFacil_Integration` permission set follows least privilege
(see [ADR 0002](adr/0002-integration-user.md)):

| Object | Object access | Field access |
| --- | --- | --- |
| Lead | Read, Create, Edit | Edit on the form and video fields; **read only** on `Score__c` |
| Campaign | Read | (enough to create campaign members) |
| Opportunity | Read | Read only on `Volume_CBM__c` and `Product_Category__c` |
| Task | *Edit Tasks* system permission | |
