# One Albuquerque AI Intelligence Center — Architecture & Hub Integration Plan

## 1. Purpose & Boundary
This application is a **complementary AI Intelligence, Knowledge, and Integration Operations module** designed to connect with the authoritative **One Albuquerque Digital Hub** (`Fx1cryptos/One-Albuquerque-Fund`, branch `coderabbit/nonprofit-digital-hub/f2b04094`).

- **No Duplicate Systems of Record**: Authoritative donor, CRM, grant, event, volunteer, and financial ledger records remain in the Digital Hub's PostgreSQL database.
- **Read-Only Default**: AI workflows read role-filtered context from approved Hub endpoints. Any drafted grant proposals, newsletters, or social posts queue for explicit human approval inside the Hub before submission or publication.
- **Legal Distinction**: Preserves strict organizational separation between the independent One Albuquerque Fund (`onealbuquerquefund.org`) and the City of Albuquerque.

## 2. Repository & Package Layout
```text
One-Albuquerque-Fund/
├── existing-hub/                  # Existing Digital Hub (preserved untouched)
├── apps/field-companion/          # Android Field Operations Companion specification
├── packages/
│   ├── ai-intelligence/           # React UI workspaces (Public Hub, Executive AI, Knowledge, Grants/Impact, Admin)
│   ├── integrations/              # Integration Management Center registry & provider adapters
│   ├── shared-types/              # Shared TypeScript API contracts
│   └── security/                  # RBAC permissions, PII redaction, upload validation, rate limiting, audit log
├── services/
│   ├── gemini/                    # Server-side @google/genai client (gemini-4-hydrogen)
│   ├── qwen/                      # Provider-independent Qwen / Ollama OpenAI-compatible client
│   └── document-intelligence/     # Chunking, SHA-256 deduplication, semantic/keyword RAG, conflict flags
├── docs/
│   ├── integration-plan/          # API contracts & PostgreSQL integration schema proposals
│   └── deployment/                # Environment & production approval runbook
└── .github/workflows/             # CI lint, typecheck, Vitest, build, and security scans
```

## 3. Proposed PostgreSQL Integration Schema (Additive Only)
To integrate into the existing Digital Hub PostgreSQL database via future Drizzle/Prisma migrations (separate from production until reviewed):

1. `ai_knowledge_documents` (`id`, `title`, `department`, `file_type`, `version`, `source_ref`, `sensitivity`, `status`, `checksum_sha256`, `storage_key`, `updated_at`)
2. `ai_knowledge_chunks` (`id`, `document_id`, `chunk_index`, `content`, `embedding vector(768)`) — *optional pgvector extension*
3. `ai_document_corrections` (`id`, `document_id`, `submitted_by_user_id`, `note`, `status`, `created_at`)
4. `ai_approval_queue` (`id`, `category`, `title`, `summary`, `generated_by`, `citation_ids`, `status`, `reviewed_by_user_id`, `reviewed_at`)
5. `ai_evaluation_logs` (`id`, `module`, `provider`, `model_name`, `accuracy_rating`, `source_quality_rating`, `reviewer_id`, `notes`, `created_at`)
6. `ai_audit_events` (`id`, `actor_user_id`, `actor_role`, `action`, `resource`, `outcome`, `detail`, `created_at`) — *append-only*

## 4. Backend API Endpoints (`/api/*`)
| Endpoint | Method | Auth / Role Guard | Purpose |
|---|---|---|---|
| `/api/health` | `GET` | Public | Service & provider readiness summary |
| `/api/ai/providers` | `GET` | Staff | Inspect Gemini & Qwen/Ollama availability |
| `/api/ai/providers/config` | `POST` | `super_admin` | Set default provider or toggle provider state |
| `/api/ai/query` | `POST` | Role-scoped | Grounded RAG query; auto-queues `grants`/`communications` drafts |
| `/api/knowledge/documents` | `GET` | Role-filtered | List or search approved documents by sensitivity level |
| `/api/knowledge/upload` | `POST` | Staff (`restricted` requires `super_admin`) | Validate extension/size/SHA-256 and index text |
| `/api/knowledge/corrections` | `POST` | Staff | Log outdated/conflicting source feedback |
| `/api/grants` | `GET` | Staff | Retrieve grant opportunities & missing-evidence checklist |
| `/api/approvals` | `GET` | Staff | List pending & historical AI draft approvals |
| `/api/approvals/:id/decide` | `POST` | `super_admin` / `program_officer` / `communications_lead` | Human approval or rejection decision |
| `/api/evaluations` | `GET` / `POST` | Staff | Staff accuracy & provenance evaluation tracking |
| `/api/integrations` | `GET` | Staff | Integration Management Center status & scopes |
| `/api/integrations/:id/toggle` | `POST` | `super_admin` | Enable/disable integration adapter |
| `/api/integrations/:id/test` | `POST` | `super_admin` | Verify environment credentials & policy state |
| `/api/audit` | `GET` | `super_admin` / `staff_analyst` | Read-only append-only audit stream |
| `/api/assets/migrated` | `GET` | Public | Asset inventory with attribution & approval state |
