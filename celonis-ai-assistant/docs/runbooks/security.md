# Security Runbook

## Authentication

- Use enterprise SSO with OIDC or SAML through the API gateway.
- Validate JWT issuer, audience, expiration, and signature in FastAPI.
- Map identity claims to tenant, role, groups, and allowed Celonis packages.

## Authorization

- Enforce tenant access before tool discovery or tool execution.
- Use RBAC for actions such as export, dashboard creation, action-flow execution, and admin configuration.
- Keep a deny-by-default policy for unknown tools.

## Credential Handling

- Store Celonis credentials in a secret manager, not in frontend local storage.
- In local prototype mode, the UI can accept a key for quick testing.
- Mask tokens from logs and audit records.

## Data Controls

- Apply data masking to personal data and commercially sensitive fields.
- Use row-level security in PostgreSQL.
- Keep tenant ID on all persisted business data.
- Provide user and admin deletion flows for semantic memory.
