# Project TITAN Authority Manifest

- **Authority ID:** `TITAN-MASTER-2026.12`
- **Authority version:** `1.0`
- **Canonical repository:** `BigSassy-33/titan-commerce-os`
- **Master directive:** `docs/PROJECT_TITAN_MASTER_DIRECTIVE.md`
- **Master directive blob SHA:** `8b58f13c5d48857d6f8206aba734d9545cbf0746`
- **Detailed architecture:** `docs/UNIFIED_TITAN_HOLDINGS_SPEC_V1.md`
- **Execution roadmap:** `docs/MASTER_ROADMAP.md`
- **Execution evidence:** `docs/TITAN_EXECUTION_LEDGER.md`
- **Production baseline:** `docs/PRODUCTION_BASELINE.md`
- **Canonical main merge commit:** `45dda4e3e1a03e1448b54a77a86c25d3b427f928`
- **Source branch:** `docs/project-titan-master-authority`
- **Synchronization state:** `SYNCED_TO_CANONICAL_MAIN`
- **Last synchronized:** 2026-12-12

## Authority rules

1. The TITAN repository's master directive is authoritative; this manifest is a versioned pointer, not a duplicate specification.
2. JARVIS is the executive interface and orchestration bridge. TITAN OS owns business state, identity, authorization, audit, and execution records.
3. TITAN.SOS is a governed experimental/research mode. A cross-head request being accepted means only that the request was durably recorded; it does not mean a worker executed it.
4. Keep one JARVIS-to-TITAN/SOS integration boundary. Use the existing `titan` MCP server and `titan_route`; do not create a second competing SOS MCP server.
5. Update this manifest in the same coordinated change whenever the master directive version or blob SHA changes.
6. Canonical merge verified on 2026-12-12: the `main` path resolves to blob SHA `8b58f13c5d48857d6f8206aba734d9545cbf0746`.

## Runtime and cost status

The current JARVIS repository describes a local Node.js bridge and browser interface that relies on an authenticated Claude Code login. That runtime is not a zero-cost guarantee, is not a hosted TITAN service, and is not yet verified as the owner's iPad-first production interface. Keep it optional until a provider-neutral, authorized, mobile-compatible runtime is implemented and verified.
