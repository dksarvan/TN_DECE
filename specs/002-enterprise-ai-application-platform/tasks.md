# Tasks: Enterprise AI Application Processing & Evaluation Platform

**Input**: Design documents from `/specs/002-enterprise-ai-application-platform/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story. Workflow-specific tasks (routing, assignment, escalation, approval chain) are detailed separately in [001-workflow-routing-engine/tasks.md](../001-workflow-routing-engine/tasks.md) and referenced here as US-8.

## Requirements Traceability *(mandatory)*

### User Story → Requirements Mapping

| User Story | Title | Implements Requirements | Priority |
|---|---|---|---|
| US-1 | Application Submission & Document Management | FR-001, FR-002 | P1 |
| US-2 | AI-Powered Document Extraction & Understanding | FR-003, FR-004, FR-005 | P1 |
| US-3 | AI Summarization for Reviewer Efficiency | FR-006 | P1 |
| US-4 | Validation Engine | FR-007 | P1 |
| US-5 | Explainable Scoring | FR-008 | P1 |
| US-6 | Fraud Detection | FR-009 | P1 |
| US-7 | Human Review with Advisory AI | FR-010 | P1 |
| US-8 | Configurable Workflow (Routing/Assignment/Escalation/Approval Chain) | FR-011, FR-012, FR-013, FR-046 | P1 |
| US-9 | Multilingual AI Processing | FR-014, FR-015 | P2 |
| US-10 | Conversational Copilots | FR-016, FR-017, FR-018 | P2 |
| US-11 | Feedback & Model Learning | FR-019, FR-020, FR-021 | P3 |
| US-12 | Knowledge Fabric | FR-022, FR-023, FR-024 | P2 |
| US-13 | AI Architecture & Model Router | FR-025, FR-026 | P2 |
| US-14 | Responsible AI Guardrails | FR-027, FR-028, FR-029 | P1 |
| US-15 | Mock Government Integrations | FR-030, FR-031, FR-032, FR-033, FR-045 | P3 |
| US-16 | Reporting & Analytics Dashboards | FR-034 | P3 |
| US-17 | Audit Logging & Compliance | FR-035, FR-036, FR-044 | P1 |

**Note**: Reference spec.md for full requirement details and acceptance criteria. FR-037 (RBAC) and FR-038 (Encryption) are cross-cutting and implemented in Phase 2 (Foundational). FR-041 (Scalability), FR-042 (Availability), and FR-043 (Observability) are cross-cutting and implemented in Phase 22 (Observability & Scale, added during /speckit.analyze remediation). FR-047 (Admin Configuration UI) is implemented in Phase 20 and mapped to US-8.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `backend/src/`, `backend/tests/`
- **Frontend**: `frontend/src/`, `frontend/tests/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize both codebases

- [ ] T001 Create backend project structure (`backend/src/`, `backend/tests/`, `backend/alembic/`) and `backend/pyproject.toml` with FastAPI, SQLAlchemy, Pydantic, Temporal SDK, Neo4j driver, Qdrant client, Celery, Redis dependencies
- [ ] T002 [P] Create frontend project structure with Vite + React 18 + TypeScript template in `frontend/`, add Material UI (MUI) v5, React Query, React Router dependencies in `frontend/package.json`
- [ ] T003 [P] Create `backend/Dockerfile` and `frontend/Dockerfile`
- [ ] T004 [P] Create root `docker-compose.yml` with PostgreSQL, Neo4j, Qdrant, MinIO, Redis, Temporal services
- [ ] T005 [P] Configure backend environment settings module in `backend/src/config.py` (DATABASE_URL, NEO4J_URI, QDRANT_URL, MINIO_ENDPOINT, TEMPORAL_HOST, DATA_RETENTION_YEARS, FRAUD_SCORE_ESCALATION_THRESHOLD, HIGH_FUNDING_THRESHOLD_INR)
- [ ] T006 [P] Configure frontend environment file `frontend/.env` with VITE_API_BASE_URL and create `frontend/src/services/apiClient.ts` base HTTP client
- [ ] T007 [P] Configure linting/formatting for backend (ruff/black) and frontend (ESLint/Prettier)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure required before any user story — RBAC, encryption, audit logging, base models, AI gateway skeleton, guardrails skeleton

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T008 Create SQLAlchemy base model, session factory, and Alembic configuration in `backend/src/db.py` and `backend/alembic/`
- [ ] T009 Create Applicant and Application base models (per data-model.md) in `backend/src/applications/models.py`
- [ ] T010 [P] Create AuditRecord immutable model (INSERT-ONLY) in `backend/src/audit/models.py` and audit logging helper in `backend/src/audit/logger.py` (FR-035, FR-036)
- [ ] T011 [P] Implement RBAC middleware and 4-role permission matrix (Applicant, District Environmental Officer, Senior Reviewer, Department Administrator) in `backend/src/auth/rbac.py` (FR-037)
- [ ] T012 [P] Implement encryption helpers (AES-256 at rest, TLS enforcement) in `backend/src/security/encryption.py` (FR-038)
- [ ] T013 [P] Create data retention scheduler (7-year retention, FR-044) in `backend/src/audit/retention.py`
- [ ] T014 Create FastAPI application factory with RBAC middleware wiring, health endpoint, and router registration in `backend/src/main.py`
- [ ] T015 [P] Create Model Router & Gateway skeleton with provider abstraction interface in `backend/src/ai_gateway/router.py` and `backend/src/ai_gateway/providers/__init__.py` (FR-025, FR-026)
- [ ] T016 [P] Create Input/Output Guardrails middleware skeleton in `backend/src/guardrails/input_guardrails.py` and `backend/src/guardrails/output_guardrails.py`, wired to intercept all `ai_gateway` calls (FR-027, FR-028)
- [ ] T017 [P] Create MinIO object storage client wrapper in `backend/src/documents/storage.py`
- [ ] T018 [P] Create Neo4j client wrapper in `backend/src/knowledge_fabric/graph_client.py` and Qdrant client wrapper in `backend/src/knowledge_fabric/vector_client.py`
- [ ] T019 Create React Router route skeleton, MUI theme configuration, and i18n scaffolding (English/Tamil/Hindi resource files) in `frontend/src/routes/`, `frontend/src/theme/`, `frontend/src/i18n/`
- [ ] T020 [P] Create shared frontend components (layout, navigation, auth-guarded routes) in `frontend/src/components/`

**Checkpoint**: Foundation ready — user story implementation can now begin

---

## Phase 3: User Story 1 — Application Submission & Document Management (Priority: P1) 🎯 MVP

**Goal**: Applicants can create, save, submit applications and upload documents

**Implements Requirements**: FR-001, FR-002

**Independent Test**: Create a draft of each of the 5 workflow types, save it, upload mandatory documents, submit successfully

- [ ] T021 [US1] Extend Application model with scheme_type enum, status enum, and retention_expires_at field in `backend/src/applications/models.py`
- [ ] T022 [US1] Create Alembic migration for Applicant and Application tables in `backend/alembic/versions/`
- [ ] T023 [US1] Implement Create Draft / Save Draft / Submit Application service logic in `backend/src/applications/services.py`
- [ ] T024 [US1] Implement POST /applications, PUT /applications/{id}, POST /applications/{id}/submit, GET /applications/{id} endpoints in `backend/src/applications/api.py`
- [ ] T025 [US1] Create Document model (file_format, storage_path, document_type) in `backend/src/documents/models.py`
- [ ] T026 [US1] Implement POST /applications/{id}/documents upload endpoint with format validation (PDF, DOCX, XLSX, JPG, PNG) in `backend/src/documents/api.py`
- [ ] T027 [P] [US1] Create ApplicationForm, DraftList, and ApplicationTracker components in `frontend/src/features/applicant/`
- [ ] T028 [P] [US1] Create DocumentUpload component with format validation and error display in `frontend/src/features/documents/DocumentUpload.tsx`
- [ ] T029 [US1] Wire audit logging for Upload event type on every document upload in `backend/src/documents/api.py`

---

## Phase 4: User Story 2 — AI-Powered Document Extraction & Understanding (Priority: P1)

**Goal**: OCR, classification, and entity extraction run automatically on uploaded documents

**Implements Requirements**: FR-003, FR-004, FR-005

**Independent Test**: Upload sample documents per workflow type and verify extracted fields match BRD Section 5 definitions

- [ ] T030 [US2] Implement PaddleOCR-based OCR service supporting English/Tamil/Hindi in `backend/src/ai_extraction/ocr_service.py`
- [ ] T031 [P] [US2] Implement Azure Document Intelligence mock fallback provider in `backend/src/ai_gateway/providers/azure_doc_intelligence_mock.py`
- [ ] T032 [US2] Implement document classifier (Proposal, Budget, Certificate, Report, EIA Report, Land Document, etc.) in `backend/src/ai_extraction/classifier.py`
- [ ] T033 [US2] Implement per-workflow entity extractor covering all 15 acceptance-scenario field sets (Project Proposal, Budget Sheet, Registration Certificate, EIA Report, Land Document, Consent Certificate, District Assessment Report, Funding Proposal, Startup Certificate, Business Plan, Financial Statement, Complaint Letter, Image Evidence) in `backend/src/ai_extraction/entity_extractor.py`
- [ ] T034 [US2] Create ExtractedField model and persistence logic in `backend/src/documents/models.py` and `backend/src/ai_extraction/services.py`
- [ ] T035 [US2] Implement GET /applications/{id}/extraction endpoint in `backend/src/documents/api.py`
- [ ] T036 [US2] Route OCR/classification/extraction requests through `ai_gateway` as "Small Model" class per FR-026
- [ ] T037 [P] [US2] Create extracted-fields display panel in `frontend/src/features/review/` (part of ReviewerDashboard)

---

## Phase 5: User Story 3 — AI Summarization for Reviewer Efficiency (Priority: P1)

**Goal**: Four summary types generated per application

**Implements Requirements**: FR-006

**Independent Test**: Submit a complete application and verify all four summaries are generated and viewable before raw documents are opened

- [ ] T038 [US3] Implement summarizer producing Executive/Risk/Compliance/Environmental Impact summaries in `backend/src/ai_summarization/summarizer.py`, routed through `ai_gateway` as "Large Model" class
- [ ] T039 [US3] Implement GET /applications/{id}/summaries endpoint in `backend/src/ai_summarization/api.py`
- [ ] T040 [US3] Ensure summarization completes within 10 seconds performance target (async processing + timeout handling) in `backend/src/ai_summarization/summarizer.py`
- [ ] T041 [P] [US3] Create SummaryPanel component in `frontend/src/features/review/SummaryPanel.tsx`

---

## Phase 6: User Story 4 — Validation Engine (Priority: P1)

**Goal**: Completeness, Eligibility, and Cross-document validation run on every application

**Implements Requirements**: FR-007

**Independent Test**: Submit application missing a mandatory document (flagged) and one with mismatched org names across documents (flagged)

- [ ] T042 [US4] Implement Completeness Validation checking mandatory documents/fields per scheme_type in `backend/src/validation/completeness.py`
- [ ] T043 [US4] Implement Eligibility Validation calling Scheme Portal mock adapter for scheme rules in `backend/src/validation/eligibility.py`
- [ ] T044 [US4] Implement Cross-document Validation comparing extracted field values across documents (e.g., Organization Name) in `backend/src/validation/cross_document.py`
- [ ] T045 [US4] Wire validation to run automatically on submission before routing (integrates with `applications/services.py`)
- [ ] T046 [P] [US4] Create validation-issues display component in `frontend/src/features/review/`

---

## Phase 7: User Story 5 — Explainable Scoring (Priority: P1)

**Goal**: Four component scores + Final Score (0-100) with Evidence/Reason Codes/Confidence Level

**Implements Requirements**: FR-008

**Independent Test**: Submit application and verify all scores plus Evidence, Reason Codes, and Confidence Level are present

- [ ] T047 [US5] Create Score model (completeness/compliance/impact/risk/final scores, evidence jsonb, reason_codes jsonb, confidence_level enum) in `backend/src/scoring/models.py`
- [ ] T048 [US5] Implement scoring engine computing all four component scores and aggregated Final Score in `backend/src/scoring/scorer.py`
- [ ] T049 [US5] Enforce that every score object includes Evidence, Reason Codes, and Confidence Level before persistence (data-model-level validation)
- [ ] T050 [US5] Implement GET /applications/{id}/score endpoint in `backend/src/scoring/api.py`
- [ ] T051 [P] [US5] Create ScorePanel component displaying scores with evidence/reason codes/confidence in `frontend/src/features/review/ScorePanel.tsx`

---

## Phase 8: User Story 6 — Fraud Detection (Priority: P1)

**Goal**: Detect all 7 fraud patterns

**Implements Requirements**: FR-009

**Independent Test**: Submit two applications sharing a bank account (flagged); submit a reused image (flagged)

- [ ] T052 [US6] Implement Duplicate Applicants/Bank Accounts/Addresses/Same Directors detectors using Neo4j graph queries in `backend/src/fraud_detection/duplicate_detector.py`
- [ ] T053 [P] [US6] Implement Similar Proposals detector using Qdrant vector similarity search in `backend/src/fraud_detection/duplicate_detector.py` (proposal_embeddings collection)
- [ ] T054 [P] [US6] Implement Forged Documents heuristic detector (metadata/layout anomaly checks) in `backend/src/fraud_detection/forgery_detector.py`
- [ ] T055 [P] [US6] Implement Reused Images detector using perceptual image hashing against `image_hashes` Qdrant collection in `backend/src/fraud_detection/image_reuse_detector.py`
- [ ] T056 [US6] Create FraudFlag model and persistence in `backend/src/fraud_detection/models.py`
- [ ] T057 [US6] Implement GET /applications/{id}/fraud-flags endpoint in `backend/src/fraud_detection/api.py`
- [ ] T058 [P] [US6] Create FraudFlagsPanel component in `frontend/src/features/review/FraudFlagsPanel.tsx`

---

## Phase 9: User Story 7 — Human Review with Advisory AI (Priority: P1) 🎯 MVP

**Goal**: Reviewers Approve/Reject/Escalate/Request Clarification; AI stays advisory

**Implements Requirements**: FR-010

**Independent Test**: Reviewer overrides an AI high-risk recommendation by approving; system accepts without restriction

- [ ] T059 [US7] Create ReviewDecision model (action enum, ai_recommendation snapshot jsonb) in `backend/src/review/models.py`
- [ ] T060 [US7] Implement POST /applications/{id}/decisions endpoint enforcing human-only actions in `backend/src/review/api.py`
- [ ] T061 [US7] Snapshot AI recommendation (score + fraud flags) alongside every human decision for later Agreement/Override Rate analysis (feeds FR-021)
- [ ] T062 [US7] Wire Human Override audit event type on every decision in `backend/src/audit/logger.py` integration
- [ ] T063 [P] [US7] Create DecisionActions component (Approve/Reject/Escalate/Request Clarification buttons) in `frontend/src/features/review/DecisionActions.tsx`
- [ ] T064 [P] [US7] Create ReviewerDashboard composing SummaryPanel, ScorePanel, FraudFlagsPanel, DecisionActions in `frontend/src/features/review/ReviewerDashboard.tsx`

---

## Phase 10: User Story 8 — Configurable Workflow (Priority: P1) 🎯 MVP

**Goal**: Routing, assignment, escalation, re-review, approval chain

**Implements Requirements**: FR-011, FR-012, FR-013, FR-046

**Independent Test**: See [001-workflow-routing-engine/spec.md](../001-workflow-routing-engine/spec.md) Independent Test criteria for full detail

> **Cross-reference**: All implementation tasks for this user story are defined in [001-workflow-routing-engine/tasks.md](../001-workflow-routing-engine/tasks.md) (T001–T067 in that spec). This platform integrates that engine as `backend/src/workflow/`.

- [ ] T065 [US8] Integrate `backend/src/workflow/` module (per 001-workflow-routing-engine) into this platform's `backend/src/main.py` router registration
- [ ] T066 [US8] Configure default escalation thresholds (Fraud Score > 70, Funding > ₹50,00,000, Timeout 48h/24h per FR-046) in workflow engine seed data
- [ ] T067 [P] [US8] Create QueueView and ApprovalChainView components in `frontend/src/features/workflow/`

---

## Phase 11: User Story 14 — Responsible AI Guardrails (Priority: P1)

**Goal**: Input/Output guardrails on every AI request/response; AI never finalizes decisions

**Implements Requirements**: FR-027, FR-028, FR-029

**Independent Test**: Submit prompt-injection attempt in free-text field, verify blocked before reaching model; verify summary carries confidence score and passes evidence validation

- [ ] T068 [US14] Implement Prompt Injection Detection, PII Detection, Data Classification in `backend/src/guardrails/input_guardrails.py`
- [ ] T069 [US14] Implement Hallucination Detection (evidence-grounding check), Confidence Scoring surface, Evidence Validation in `backend/src/guardrails/output_guardrails.py`
- [ ] T070 [US14] Wire guardrails as mandatory middleware in `ai_gateway/router.py` so no AI request/response bypasses them
- [ ] T071 [US14] Implement hard rejection of any AI-originated Approve/Reject/Finalize action attempt at the API layer in `backend/src/review/api.py`

**Checkpoint**: P1 stories (US-1, US-2, US-3, US-4, US-5, US-6, US-7, US-8, US-14) complete the MVP-critical path

---

## Phase 12: User Story 9 — Multilingual AI Processing (Priority: P2)

**Goal**: English/Tamil/Hindi support across OCR, translation, semantic search, chat

**Implements Requirements**: FR-014, FR-015

**Independent Test**: Upload Tamil document, verify OCR + English translation; English query returns Tamil documents

- [ ] T072 [US9] Implement translator using IndicTrans2 (primary) and NLLB (fallback) in `backend/src/multilingual/translator.py`, routed through `ai_gateway` as "Specialized Model" class
- [ ] T073 [US9] Implement cross-language semantic search (embed query, search across all-language document embeddings) in `backend/src/multilingual/cross_lang_search.py`
- [ ] T074 [US9] Implement GET /search and POST /translate endpoints in `backend/src/multilingual/api.py`
- [ ] T075 [P] [US9] Populate frontend i18n resource files (`frontend/src/i18n/en.json`, `ta.json`, `hi.json`) with UI strings

---

## Phase 13: User Story 12 — Knowledge Fabric (Priority: P2)

**Goal**: Knowledge Graph, Vector Store, Metadata Catalog operational

**Implements Requirements**: FR-022, FR-023, FR-024

**Independent Test**: Submit application, verify Applicant/Organization/APPLIED_FOR created in Neo4j; verify document embedded and retrievable via vector search

- [ ] T076 [US12] Implement Neo4j node/relationship upsert logic (Applicant, Organization, Project, Scheme, Reviewer, Location, Certificate; APPLIED_FOR, SUBMITTED, REVIEWED_BY, FUNDED_UNDER, LOCATED_AT) in `backend/src/knowledge_fabric/graph_client.py`
- [ ] T077 [US12] Implement async event-driven worker that syncs application state transitions to Neo4j in `backend/src/knowledge_fabric/sync_worker.py`
- [ ] T078 [US12] Implement document embedding generation and Qdrant upsert (document_embeddings collection) in `backend/src/knowledge_fabric/vector_client.py`
- [ ] T079 [US12] Implement Metadata Catalog (document/AI/audit metadata) storage in `backend/src/knowledge_fabric/metadata_catalog.py`
- [ ] T080 [US12] Implement GET /knowledge-graph/applicant/{id}/network, GET /documents/{id}/similar, GET /documents/{id}/metadata endpoints in `backend/src/knowledge_fabric/api.py`

---

## Phase 14: User Story 13 — AI Architecture & Model Router (Priority: P2)

**Goal**: Model Router & Gateway routes requests correctly with fallback

**Implements Requirements**: FR-025, FR-026

**Independent Test**: Submit extraction and summarization requests, verify audit log shows correct model class routing and fallback works when primary unavailable

- [ ] T081 [US13] Implement Small/Large/Specialized model routing rules in `backend/src/ai_gateway/router.py`
- [ ] T082 [US13] Implement Cost Optimization and Fallback Routing logic (retry with alternate provider) in `backend/src/ai_gateway/router.py`
- [ ] T083 [US13] Implement Provider Abstraction interfaces for Phi-4, Llama 3.x, GPT-class, IndicTrans/NLLB in `backend/src/ai_gateway/providers/`
- [ ] T084 [US13] Wire Audit Logging of every model routing decision (provider, version, request class) in `backend/src/ai_gateway/router.py`

---

## Phase 15: User Story 10 — Conversational Copilots (Priority: P2)

**Goal**: Applicant, Reviewer, Admin copilots operational

**Implements Requirements**: FR-016, FR-017, FR-018

**Independent Test**: Ask each copilot its example BRD question and verify relevant, accurate response

- [ ] T085 [US10] Implement Applicant Copilot (Eligibility Guidance, Document Checklist, Application Status) in `backend/src/copilots/applicant_copilot.py`
- [ ] T086 [P] [US10] Implement Reviewer Copilot (Summarization, Similar Case Discovery via Qdrant, Fraud Explanations) in `backend/src/copilots/reviewer_copilot.py`
- [ ] T087 [P] [US10] Implement Admin Copilot (Analytics Queries, Operational Status, Reviewer Insights) in `backend/src/copilots/admin_copilot.py`
- [ ] T088 [US10] Implement RBAC-scoped tool/function-calling restrictions per persona in `backend/src/copilots/`
- [ ] T089 [US10] Implement POST /copilot/applicant/chat, /copilot/reviewer/chat, /copilot/admin/chat endpoints in `backend/src/copilots/api.py`
- [ ] T090 [P] [US10] Create ApplicantCopilotWidget, ReviewerCopilotWidget, AdminCopilotWidget components in `frontend/src/features/copilots/`

---

## Phase 16: User Story 11 — Feedback & Model Learning (Priority: P3)

**Goal**: Applicant/Reviewer feedback captured; Agreement/Override Rate/Drift tracked

**Implements Requirements**: FR-019, FR-020, FR-021

**Independent Test**: Submit reviewer feedback marking a score as false positive, verify Override Rate updates

- [ ] T091 [US11] Create FeedbackEntry model and POST /feedback endpoint in `backend/src/feedback/models.py` and `backend/src/feedback/api.py`
- [ ] T092 [US11] Implement AI Recommendation / Human Decision pairing storage (reuses ReviewDecision.ai_recommendation) in `backend/src/feedback/learning_tracker.py`
- [ ] T093 [US11] Implement Agreement Rate, Override Rate, Drift computation and GET /analytics/model-learning endpoint in `backend/src/feedback/learning_tracker.py`
- [ ] T094 [P] [US11] Create FeedbackForm component in `frontend/src/features/feedback/FeedbackForm.tsx`

---

## Phase 17: User Story 15 — Mock Government Integrations (Priority: P3)

**Goal**: Aadhaar, DigiLocker, SMS Gateway, Scheme Portal mock adapters with resilient failure handling

**Implements Requirements**: FR-030, FR-031, FR-032, FR-033, FR-045

**Independent Test**: Invoke each mock adapter and confirm simulated responses; simulate adapter failure and verify retry + graceful degradation

- [ ] T095 [US15] Implement Aadhaar Adapter mock (Verify Identity, Retrieve Profile) in `backend/src/mock_integrations/aadhaar_adapter.py`
- [ ] T096 [P] [US15] Implement DigiLocker Adapter mock (Fetch Certificates, Verify Documents) in `backend/src/mock_integrations/digilocker_adapter.py`
- [ ] T097 [P] [US15] Implement SMS Gateway mock (Submission Alerts, Status Notifications) in `backend/src/mock_integrations/sms_gateway.py`
- [ ] T098 [P] [US15] Implement Scheme Portal Adapter mock (Fetch Scheme Rules, Scheme Eligibility) in `backend/src/mock_integrations/scheme_portal_adapter.py`
- [ ] T099 [US15] Create MockIntegrationCall model and implement retry-3x-exponential-backoff + FAILED_PENDING_MANUAL_VERIFICATION flagging per FR-045 in `backend/src/mock_integrations/resilience.py`
- [ ] T100 [US15] Implement all mock adapter REST endpoints per contracts/api.md in `backend/src/mock_integrations/api.py`

---

## Phase 18: User Story 16 — Reporting & Analytics Dashboards (Priority: P3)

**Goal**: 9 dashboards operational

**Implements Requirements**: FR-034

**Independent Test**: Process test applications through approval/rejection, verify dashboards reflect correct counts

- [ ] T101 [US16] Implement dashboard query layer for Application Volume, Approval Rate, Rejection Rate, District Metrics, Processing SLA, Fraud Cases, Reviewer Performance, AI Accuracy, Override Statistics in `backend/src/analytics/dashboard_queries.py`
- [ ] T102 [US16] Implement GET /analytics/dashboards/{dashboard_name} endpoint in `backend/src/analytics/api.py`
- [ ] T103 [P] [US16] Create AnalyticsDashboard component with chart visualizations in `frontend/src/features/analytics/AnalyticsDashboard.tsx`

---

## Phase 19: User Story 17 — Audit Logging & Compliance (Priority: P1)

**Goal**: 100% event coverage with 5 required attributes; 7-year retention

**Implements Requirements**: FR-035, FR-036, FR-044

**Independent Test**: Perform upload, validation, AI scoring, conversation, workflow transition, human override — verify each produces one audit record with all 5 attributes

- [ ] T104 [US17] Verify and complete audit logging integration across all modules (applications, documents, scoring, copilots, workflow, review) — cross-check against the 6 required event types in `backend/src/audit/logger.py`
- [ ] T105 [US17] Implement GET /applications/{id}/audit-trail endpoint in `backend/src/audit/api.py`
- [ ] T106 [US17] Implement 7-year retention enforcement job (do not delete AuditRecord before retention_expires_at) in `backend/src/audit/retention.py`
- [ ] T107 [P] [US17] Create AuditTrailViewer component in `frontend/src/features/audit/AuditTrailViewer.tsx`

---

## Phase 20: Admin Configuration UI

**Goal**: Department Administrator can configure workflows/schemes/rules from the frontend

**Implements Requirements**: FR-047

- [ ] T108 [P] [US8] Create RoutingRuleEditor component (consumes 001-workflow-routing-engine's routing-rules API) in `frontend/src/features/admin/RoutingRuleEditor.tsx`
- [ ] T109 [P] [US8] Create ApprovalChainEditor component (consumes 001-workflow-routing-engine's approval-chains API) in `frontend/src/features/admin/ApprovalChainEditor.tsx`

---

## Phase 21: Polish & Cross-Cutting Concerns

**Purpose**: End-to-end validation, seed data, performance tuning, documentation

- [ ] T110 Create seed data script (sample applicants, applications for all 5 scheme types, default RBAC roles) in `backend/scripts/seed_data.py`
- [ ] T111 [P] Add E2E test covering full application lifecycle (submit → extraction → scoring → fraud check → review → decision) in `backend/tests/e2e/test_full_lifecycle.py`
- [ ] T112 [P] Add Playwright E2E test for applicant submission flow through the UI in `frontend/tests/e2e/application-submission.spec.ts`
- [ ] T113 [P] Verify OCR < 30s and AI Summary < 10s performance targets under load in `backend/tests/integration/test_performance.py`
- [ ] T114 Add API error response formatting per contracts (error code, message, details) across all backend API modules

---

## Phase 22: Observability & Scale (Remediation of /speckit.analyze findings C1, G1, G2, C2)

**Purpose**: Close constitution-mandated observability gap (C1, CRITICAL) and coverage gaps for scalability (G1) and availability (G2); add labeled-corpus AI accuracy validation (C2)

**Implements Requirements**: FR-041, FR-042, FR-043

- [ ] T115 Instrument `backend/src/main.py` and all service modules with OpenTelemetry distributed tracing (spans for API requests, AI gateway calls, workflow transitions) in `backend/src/observability/tracing.py`
- [ ] T116 [P] Expose a Prometheus metrics endpoint (request latency, error rate, queue depth, AI model call duration) in `backend/src/observability/metrics.py`
- [ ] T117 [P] Provision Grafana dashboards (application volume, API latency, error rate, AI accuracy trend) as code (JSON dashboard definitions) in `backend/observability/grafana/`
- [ ] T118 Add centralized structured logging (JSON logs correlated with OpenTelemetry trace IDs) across all backend modules in `backend/src/observability/logging.py`
- [ ] T119 Implement a load-testing suite validating 10,000+ concurrent applications (FR-041) using k6 or Locust in `backend/tests/load/test_concurrent_applications.py`
- [ ] T120 [P] Implement deep health checks (DB, Neo4j, Qdrant, MinIO, Redis, Temporal connectivity) and uptime monitoring/alerting wired to Grafana (FR-042) in `backend/src/main.py` health endpoint and `backend/observability/grafana/`
- [ ] T121 [P] Create a labeled test-document corpus (per-workflow sample documents with ground-truth extracted fields) in `backend/tests/fixtures/labeled_documents/` and accuracy-validation tests for OCR/classification/entity extraction in `backend/tests/integration/test_ai_accuracy.py` (Constitution Principle VII)

**Checkpoint**: Constitution compliance restored; FR-041/042/043 now have implementing tasks; AI pipeline accuracy is validated against a labeled corpus per Constitution Principle VII

---

## Dependencies

```mermaid
graph TD
    P1[Phase 1: Setup] --> P2[Phase 2: Foundation]
    P2 --> P3[US1: Application Submission]
    P3 --> P4[US2: Extraction]
    P4 --> P5[US3: Summarization]
    P4 --> P6[US4: Validation]
    P4 --> P7[US5: Scoring]
    P4 --> P8[US6: Fraud Detection]
    P5 --> P9[US7: Human Review]
    P6 --> P9
    P7 --> P9
    P8 --> P9
    P9 --> P10[US8: Workflow]
    P2 --> P11[US14: Guardrails]
    P10 --> P12[US9: Multilingual]
    P7 --> P13[US12: Knowledge Fabric]
    P8 --> P13
    P2 --> P14[US13: Model Router]
    P13 --> P15[US10: Copilots]
    P9 --> P16[US11: Feedback]
    P2 --> P17[US15: Mock Integrations]
    P16 --> P18[US16: Analytics]
    P9 --> P19[US17: Audit — validated throughout]
    P10 --> P20[Admin Config UI]
    P18 --> P21[Polish]
    P19 --> P21
    P20 --> P21
    P2 --> P22[Phase 22: Observability & Scale]
    P22 --> P21
```

### User Story Completion Order

1. **MVP Critical Path (P1)**: US-1 → US-2 → (US-3, US-4, US-5, US-6 in parallel) → US-7 → US-8 → US-14
2. **P2 Enhancements**: US-9, US-12, US-13, US-10 (in that dependency order)
3. **P3 Additions**: US-11, US-15, US-16
4. **Cross-cutting**: US-17 (Audit) validated continuously across all phases

### Parallel Execution Opportunities

- **Phase 1**: T002-T007 mostly parallel (frontend/backend independent scaffolding)
- **Phase 2**: T010-T013, T015-T018 parallel (independent foundational modules)
- **Phase 4-8** (US-2 through US-6): Can largely proceed in parallel once US-1 (Phase 3) completes, since they operate on independent extraction/validation/scoring/fraud pipelines reading the same Application/Document data
- **Frontend components**: Nearly all frontend tasks marked `[P]` can run in parallel with backend tasks for the same user story, once API contracts are stable

## Implementation Strategy

### MVP Scope (Recommended)

**Phases 1–11** (Setup, Foundation, US-1, US-2, US-3, US-4, US-5, US-6, US-7, US-8, US-14) deliver a fully functional core: applicants submit applications, AI extracts/summarizes/validates/scores/flags fraud, reviewers make human-in-the-loop decisions through a configurable workflow, all under Responsible AI guardrails.

### Incremental Delivery

1. **Increment 1 (MVP)**: Phases 1–11 (T001–T071) — core application lifecycle with AI decision support
2. **Increment 2**: Phases 12–15 (T072–T090) — multilingual support, knowledge fabric, model router hardening, copilots
3. **Increment 3**: Phases 16–21 (T091–T114) — feedback loop, mock integrations, analytics, admin UI, polish
