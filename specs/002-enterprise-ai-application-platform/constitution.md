<!--
SYNC IMPACT REPORT
- Version change: N/A → 1.0.0 (initial constitution)
- Added principles:
  - I. Human-in-the-Loop (NON-NEGOTIABLE)
  - II. AI as Decision-Support Only
  - III. Auditability & Transparency
  - IV. Responsible AI & Guardrails
  - V. Multilingual-First
  - VI. Modular Service Architecture
  - VII. Test-First
- Added sections:
  - Technology & Performance Constraints
  - Development Workflow & Quality Gates
  - Governance
- Removed sections: None (initial)
- Templates requiring updates:
  - .specify/templates/plan-template.md ✅ no changes needed (Constitution Check section is dynamic)
  - .specify/templates/spec-template.md ✅ no changes needed (traceability structure compatible)
  - .specify/templates/tasks-template.md ✅ no changes needed (story-based grouping compatible)
- Follow-up TODOs: None
-->

# Enterprise AI Application Processing & Evaluation Platform Constitution

## Core Principles

### I. Human-in-the-Loop (NON-NEGOTIABLE)

AI MUST NOT approve, reject, or finalize any application decision. Every AI
output (score, recommendation, flag) remains advisory until a human reviewer
explicitly confirms action. No automated workflow path may bypass human
approval for irreversible decisions.

Rationale: Government processes require accountability; algorithmic decisions
on grants, clearances, and complaints carry legal and social consequences.

### II. AI as Decision-Support Only

AI services MUST produce explainable outputs: every score includes evidence,
reason codes, and confidence level. Reviewers MUST be able to override any AI
recommendation without system penalty. The system MUST track agreement rate,
override rate, and model drift to enable continuous improvement.

Rationale: Trust in AI requires transparency; unexplainable outputs erode
reviewer confidence and public trust.

### III. Auditability & Transparency

Every system event MUST be logged with: timestamp, user, action, model
version, and prompt version. Audit records MUST be immutable and retained
for compliance review. No system state change may occur without a
corresponding audit entry.

Rationale: Government platform requires full traceability for regulatory
compliance and public accountability.

### IV. Responsible AI & Guardrails

Input guardrails MUST include: prompt injection detection, PII detection,
and data classification. Output guardrails MUST include: hallucination
detection, confidence scoring, and evidence validation. No AI-generated
content may reach end users without passing both input and output guardrail
checks.

Rationale: Prevents misuse, protects citizen data, and ensures AI outputs
meet quality thresholds before presentation.

### V. Multilingual-First

All document processing pipelines MUST support English, Tamil, and Hindi
from initial implementation. OCR, entity extraction, summarization, and
search MUST operate across supported languages. Cross-language retrieval
(e.g., English query → Tamil document) MUST be supported.

Rationale: The Directorate serves a multilingual population; language must
not be a barrier to access or review quality.

### VI. Modular Service Architecture

Each AI capability (OCR, NER, summarization, translation, fraud detection)
MUST be an independently deployable service behind the Model Router. Services
MUST support fallback routing and provider abstraction. No service may have
hard dependencies on a specific model provider.

Rationale: Enables cost optimization, model upgrades without system downtime,
and avoids vendor lock-in for a government platform.

### VII. Test-First

Features MUST have acceptance tests defined before implementation begins.
Integration tests MUST cover: API contracts between services, workflow state
transitions, and cross-service data flows. AI pipeline tests MUST validate
extraction accuracy against labeled test documents.

Rationale: A government-facing POC must demonstrate reliability; untested
AI pipelines produce unpredictable results at scale.

## Technology & Performance Constraints

**Stack Requirements**:
- Frontend: React, TypeScript, Material UI
- Backend: FastAPI, Python
- Workflow Engine: Camunda or Temporal
- Knowledge Graph: Neo4j
- Vector Store: Qdrant
- Database: PostgreSQL
- Object Store: MinIO
- AI Models: Phi-4, Llama 3.x, GPT, IndicTrans/NLLB
- Monitoring: Prometheus, Grafana, OpenTelemetry

**Performance Thresholds**:
- OCR processing MUST complete within 30 seconds per document
- AI summarization MUST complete within 10 seconds
- System MUST support 10,000+ concurrent applications
- Availability target: 99%

**Security Requirements**:
- RBAC MUST be enforced for all endpoints
- Data MUST be encrypted at rest and in transit
- Mock integrations (Aadhaar, DigiLocker, SMS, Scheme Portal) MUST
  never use real citizen data in the POC

## Development Workflow & Quality Gates

**Quality Gates (ordered)**:
1. Constitution compliance check — verify feature aligns with principles
2. Spec review — acceptance scenarios defined per user story
3. Design review — architecture follows modular service principle
4. Implementation — code passes linting, type checking, unit tests
5. Integration test — cross-service contracts validated
6. AI validation — pipeline outputs verified against test corpus
7. Human review — PR approved by at least one reviewer

**Workflow Rules**:
- All PRs MUST reference the requirement ID (FR-xxx) being addressed
- AI model changes MUST include before/after accuracy metrics
- Workflow configuration changes MUST include rollback procedure
- No direct commits to main branch; all changes via feature branches

## Governance

This constitution supersedes all other development practices for this
project. Amendments require:

1. Written proposal describing the change and rationale
2. Impact assessment on existing principles and dependent artifacts
3. Version increment following semantic versioning:
   - MAJOR: principle removal or backward-incompatible redefinition
   - MINOR: new principle/section added or materially expanded
   - PATCH: clarifications, wording, non-semantic refinements
4. Update to all dependent templates and documentation

Compliance review: every PR review MUST verify adherence to these
principles. Violations MUST be resolved before merge.

**Version**: 1.0.0 | **Ratified**: 2026-08-24 | **Last Amended**: 2026-08-24
