# 0002. API-only integration user with client credentials

Date: 2026-12-20 · Status: Accepted

## Context

The NestJS service must read and write Salesforce data (leads, campaigns and
tasks) without a person logging in. It needs an identity in Salesforce and a way
to authenticate server to server.

## Decision

- Create a dedicated **integration user** with the *Salesforce Integration*
  license and the *Minimum Access - API Only Integrations* profile, so it can
  only access Salesforce through the API.
- Grant access through a single permission set, `ImportaFacil_Integration`,
  following the principle of least privilege: read, create and edit on Lead and
  Campaign, plus the *Edit Tasks* system permission. No *View All* or
  *Modify All*.
- Authenticate with an **External Client App** using the OAuth 2.0
  **client credentials** flow, configured to run as the integration user.

## Alternatives considered

- **Use the admin user:** far more access than needed, and a leaked secret would
  expose the whole org.
- **Use a Connected App:** creating new Connected Apps is restricted since
  Spring '26; External Client Apps are the recommended option.
- **Web server or JWT bearer flow:** the web server flow needs a person to log
  in; the JWT bearer flow needs certificates and adds complexity without a real
  benefit for a single internal service.
- **Standard Salesforce license with the API Only User permission:** a valid
  fallback if no integration license is available, but in a real company it
  uses a paid license, while the integration license is free.

## Consequences

- **Traceability:** every change made by the integration is recorded under its
  own user, separate from human users.
- **Limited impact:** if the secret leaks, the attacker only gets the minimum
  permissions, and the secret can be rotated in the External Client App.
- **Independence:** the integration doesn't break when a person changes their
  password or leaves the company.
- **Maintenance cost:** every new object or custom field must be added to the
  permission set explicitly, including field-level security.
