# Repository Instructions

## Permanent Project TITAN authority

- Before architecture, integration, or product-boundary changes, read `PROJECT_TITAN_AUTHORITY.md`.
- The canonical master directive and business-system architecture live in `BigSassy-33/titan-commerce-os`; this repository is the JARVIS executive interface and bridge only.
- JARVIS is not a second TITAN application, database, identity provider, or system of record.
- TITAN OS owns business state, authorization, audit, and execution records. JARVIS coordinates and reports only confirmed outcomes.
- Route TITAN and SOS commands through the single `titan` MCP server and its governed `titan_route` capability. Do not add a competing `titan_sos` MCP server.
- TITAN.SOS is a governed research/experimentation mode. Request acceptance means intake only, not worker execution or completion. Production requests remain approval-gated.
- Keep the authority manifest's version, canonical path, and exact master-directive blob SHA synchronized. If the manifest is stale or the canonical directive cannot be verified, stop architecture-changing work and report the synchronization blocker.
- Preserve independent venture data and access boundaries. Do not merge business ownership, financial ledgers, customer records, or permissions.
- Do not commit secrets or expose credentials to browser code, prompts, logs, or source control.
- Never claim PASS, READY, VERIFIED, deployed, or completed without current inspectable evidence.
