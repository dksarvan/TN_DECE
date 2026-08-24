# Implementation Plan: Enterprise AI Application Processing & Evaluation Platform

**Branch**: `002-enterprise-ai-application-platform` | **Date**: 2026-08-24 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/002-enterprise-ai-application-platform/spec.md`

## Summary

Build the full Enterprise AI Application Processing & Evaluation Platform for the Directorate of Environment & Climate Change: applicants submit one of five application types with supporting documents; the system performs OCR, classification, entity extraction, summarization, validation, explainable scoring, and fraud detection; reviewers (District Officer, Senior Reviewer) act on AI-advisory output through configurable workflows (routing, escalation, approval chains — detailed in [001-workflow-routing-engine](../001-workflow-routing-engine/plan.md)); the platform supports English/Tamil/Hindi processing, three conversational copilots, a Knowledge Fabric (graph + vector store), Responsible AI guardrails, mock government integrations, reporting dashboards, and full audit logging. The system is delivered as two independently deployable codebases: a **frontend** (React/TypeScript/Material UI) consuming REST/GraphQL APIs, and a **backend** (FastAPI/Python) hosting all AI services, workflow orchestration, and data persistence.

## Technical Context

**Language/Version**: Python 3.11 (backend), TypeScript 5.x / Node.js 20 LTS (frontend)  
**Primary Dependencies**: Backend — FastAPI, SQLAlchemy, Pydantic, Temporal (Python SDK), Neo4j Python driver, Qdrant client, Redis (event streaming via Redis Streams — standardized per [001-workflow-routing-engine/research.md](../001-workflow-routing-engine/research.md); Celery is NOT used, avoiding a dual async-mechanism split), Prometheus client, OpenTelemetry SDK; Frontend — React 18, Material UI (MUI) v5, React Query, React Router, Vite  
**Storage**: PostgreSQL (relational/workflow/application data), Neo4j (Knowledge Graph), Qdrant (Vector Store), MinIO (object store for documents), Redis (caching, Redis Streams event bus)  
**Testing**: Backend — pytest, pytest-asyncio, testcontainers; Frontend — Vitest, React Testing Library, Playwright (E2E); AI pipeline accuracy tests run against a labeled test-document corpus (Constitution Principle VII)  
**Target Platform**: Linux server (Docker containers) for backend; static-hosted SPA (served via Nginx/CDN) for frontend  
**Project Type**: web (frontend + backend, per BRD Section 19 Recommended Technology Stack and explicit user direction to structure the repository as two top-level folders: `frontend/` and `backend/`)  
**Performance Goals**: OCR < 30s per document; AI Summary generation < 10s (BRD Section 18)  
**Observability**: Prometheus (metrics), Grafana (dashboards), OpenTelemetry (distributed tracing) — mandated by Constitution's Technology & Performance Constraints and FR-043; instrumented across both `backend/` and the Temporal workflow worker  
**Constraints**: AI never auto-approves/rejects/finalizes (Constitution Principle I); every score explainable with Evidence/Reason Codes/Confidence (Constitution Principle II); 100% event audit coverage (Constitution Principle III); multilingual support for English/Tamil/Hindi from day one (Constitution Principle V)  
**Scale/Scope**: 10,000+ concurrent applications (validated via load testing, see Phase 22 Observability & Scale in tasks.md), 99% availability (validated via uptime monitoring + alerting), 5 workflow types, 17 user stories, 46 functional requirements + FR-047 (admin configuration UI)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Evidence |
|-----------|--------|----------|
| I. Human-in-the-Loop | ✅ PASS | US-7 (FR-010) and US-14 (FR-029) enforce that only human reviewers Approve/Reject/Finalize; AI outputs are always advisory, verified by SC-007. |
| II. AI as Decision-Support Only | ✅ PASS | US-5 (FR-008) requires Evidence, Reason Codes, and Confidence Level on every score; SC-006 requires 100% explainability coverage. |
| III. Auditability & Transparency | ✅ PASS | US-17 (FR-035, FR-036) requires immutable audit logging of 6 event types with 5 required attributes; SC-005 requires 100% coverage. |
| IV. Responsible AI & Guardrails | ✅ PASS | US-14 (FR-027, FR-028) mandates Input and Output Guardrails on every AI request/response before reaching a human or being finalized. |
| V. Multilingual-First | ✅ PASS | US-9 (FR-014, FR-015) mandates English/Tamil/Hindi support across OCR, translation, semantic search, and chat from the first release; SC-009 requires retrieval parity. |
| VI. Modular Service Architecture | ✅ PASS | Frontend and backend are independently deployable; AI services (OCR, NER, Summarization, Translation, Fraud Detection) are routed through a Model Router & Gateway (US-13/FR-025-026) with provider abstraction and fallback routing, avoiding vendor lock-in. |
| VII. Test-First | ✅ PASS | Every user story has an "Independent Test" defined in spec.md; acceptance scenarios map directly to integration/E2E tests for both frontend and backend. |

**Gate Result: PASS — proceed to Phase 0.**

## Project Structure

### Documentation (this feature)

```text
specs/002-enterprise-ai-application-platform/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

Per explicit user direction, the repository is organized as two independent top-level folders: `frontend/` and `backend/`. Frontend code lives exclusively under `frontend/`; backend code lives exclusively under `backend/`. This mirrors the workflow-engine service structure already established in [001-workflow-routing-engine/plan.md](../001-workflow-routing-engine/plan.md), which becomes one internal module of the `backend/` codebase described here (`backend/src/workflow/`).

```text
backend/
├── src/
│   ├── applications/         # US-1: Application submission, draft, tracking (FR-001, FR-002)
│   │   ├── models.py          # Application, Draft entities
│   │   ├── api.py              # Submission/draft/tracking endpoints
│   │   └── services.py
│   ├── documents/             # US-1/US-2: Upload, storage, OCR trigger (FR-002, FR-003)
│   │   ├── models.py          # Document entity
│   │   ├── api.py              # Upload endpoints
│   │   └── storage.py          # MinIO integration
│   ├── ai_extraction/         # US-2: OCR, classification, entity extraction (FR-003-005)
│   │   ├── ocr_service.py      # PaddleOCR / Azure Document Intelligence Mock
│   │   ├── classifier.py       # Document type classification
│   │   └── entity_extractor.py # Workflow-specific field extraction
│   ├── ai_summarization/      # US-3: Executive/Risk/Compliance/Impact summaries (FR-006)
│   │   └── summarizer.py
│   ├── validation/            # US-4: Completeness/Eligibility/Cross-document (FR-007)
│   │   ├── completeness.py
│   │   ├── eligibility.py
│   │   └── cross_document.py
│   ├── scoring/               # US-5: Explainable scoring engine (FR-008)
│   │   └── scorer.py           # Completeness/Compliance/Impact/Risk + Final Score
│   ├── fraud_detection/       # US-6: Fraud pattern detection (FR-009)
│   │   ├── duplicate_detector.py
│   │   ├── forgery_detector.py
│   │   └── image_reuse_detector.py
│   ├── review/                # US-7: Human review actions (FR-010)
│   │   ├── models.py           # Review decisions
│   │   └── api.py              # Approve/Reject/Escalate/Clarify endpoints
│   ├── workflow/               # US-8: Routing/Assignment/Escalation/Approval Chain
│   │   └── ...                 # Full detail in 001-workflow-routing-engine/plan.md
│   ├── multilingual/           # US-9: Translation, cross-language search (FR-014-015)
│   │   ├── translator.py       # NLLB / IndicTrans
│   │   └── cross_lang_search.py
│   ├── copilots/               # US-10: Applicant/Reviewer/Admin copilots (FR-016-018)
│   │   ├── applicant_copilot.py
│   │   ├── reviewer_copilot.py
│   │   └── admin_copilot.py
│   ├── feedback/                # US-11: Feedback capture, model learning (FR-019-021)
│   │   ├── models.py
│   │   └── learning_tracker.py  # Agreement/Override Rate, Drift
│   ├── knowledge_fabric/       # US-12: Knowledge Graph, Vector Store, Metadata Catalog
│   │   ├── graph_client.py      # Neo4j
│   │   ├── vector_client.py     # Qdrant
│   │   └── metadata_catalog.py
│   ├── ai_gateway/              # US-13: Model Router & Gateway (FR-025-026)
│   │   ├── router.py            # Small/Large/Specialized model routing
│   │   └── providers/           # Provider abstraction (Phi-4, Llama, GPT, Indic models)
│   ├── guardrails/               # US-14: Input/Output guardrails (FR-027-029)
│   │   ├── input_guardrails.py   # Prompt injection, PII, data classification
│   │   └── output_guardrails.py  # Hallucination, confidence, evidence validation
│   ├── mock_integrations/        # US-15: Aadhaar/DigiLocker/SMS/Scheme Portal mocks
│   │   ├── aadhaar_adapter.py
│   │   ├── digilocker_adapter.py
│   │   ├── sms_gateway.py
│   │   └── scheme_portal_adapter.py
│   ├── analytics/                 # US-16: Reporting dashboards data layer (FR-034)
│   │   └── dashboard_queries.py
│   ├── audit/                     # US-17: Audit logging (FR-035-036)
│   │   ├── models.py               # Immutable AuditRecord
│   │   └── logger.py
│   ├── auth/                        # FR-037: RBAC
│   │   └── rbac.py
│   ├── security/                    # FR-038: Encryption helpers
│   │   └── encryption.py
│   └── main.py                       # FastAPI app entrypoint, router registration
├── tests/
│   ├── unit/                         # One test module per src/ subpackage above
│   ├── integration/                  # Cross-module + external service integration tests
│   └── e2e/                          # Full application lifecycle tests (submit → decision)
├── alembic/
│   └── versions/                     # Database migrations
├── pyproject.toml
└── Dockerfile

frontend/
├── src/
│   ├── features/
│   │   ├── applicant/                 # US-1: Application creation/draft/tracking UI
│   │   │   ├── ApplicationForm.tsx
│   │   │   ├── DraftList.tsx
│   │   │   └── ApplicationTracker.tsx
│   │   ├── documents/                  # US-1/2: Upload UI, extracted field display
│   │   │   └── DocumentUpload.tsx
│   │   ├── review/                      # US-3/4/5/6/7: Reviewer dashboard, summaries, scores, fraud flags, decisions
│   │   │   ├── ReviewerDashboard.tsx
│   │   │   ├── SummaryPanel.tsx
│   │   │   ├── ScorePanel.tsx
│   │   │   ├── FraudFlagsPanel.tsx
│   │   │   └── DecisionActions.tsx
│   │   ├── workflow/                     # US-8: Queue views, escalation, approval chain UI
│   │   │   ├── QueueView.tsx
│   │   │   └── ApprovalChainView.tsx
│   │   ├── copilots/                      # US-10: Applicant/Reviewer/Admin chat widgets
│   │   │   ├── ApplicantCopilotWidget.tsx
│   │   │   ├── ReviewerCopilotWidget.tsx
│   │   │   └── AdminCopilotWidget.tsx
│   │   ├── feedback/                       # US-11: Feedback forms
│   │   │   └── FeedbackForm.tsx
│   │   ├── analytics/                       # US-16: Dashboards
│   │   │   └── AnalyticsDashboard.tsx
│   │   ├── admin/                            # Workflow/scheme/rule configuration UI
│   │   │   ├── RoutingRuleEditor.tsx
│   │   │   └── ApprovalChainEditor.tsx
│   │   └── audit/                             # US-17: Audit trail viewer
│   │       └── AuditTrailViewer.tsx
│   ├── components/                             # Shared MUI-based components
│   ├── services/                                # API client layer (REST calls to backend/)
│   │   └── apiClient.ts
│   ├── i18n/                                     # US-9: English/Tamil/Hindi UI translations
│   │   ├── en.json
│   │   ├── ta.json
│   │   └── hi.json
│   ├── routes/                                    # React Router route definitions
│   ├── theme/                                      # Material UI theme configuration
│   └── main.tsx
├── tests/
│   ├── unit/                                        # Vitest + React Testing Library
│   └── e2e/                                          # Playwright end-to-end tests
├── public/
├── package.json
├── vite.config.ts
└── Dockerfile
```

**Structure Decision**: Two independent top-level codebases as explicitly directed: `frontend/` (React/TypeScript/Material UI SPA) and `backend/` (FastAPI/Python service). The `backend/src/workflow/` module reuses the detailed design already produced in [001-workflow-routing-engine](../001-workflow-routing-engine/plan.md) rather than duplicating it. All 17 user stories map to one or more backend modules and, where user-facing, a corresponding frontend feature folder.

## Code Traceability Standards *(mandatory)*

### Overview

All code MUST include traceability markers linking back to:
- **Functional Requirements (FR-XXX)** from spec.md
- **User Stories (US-X)** from spec.md  
- **Tasks (TXXX)** from tasks.md

This enables:
- **Impact analysis**: What code changes when requirements change?
- **Code review**: Does this code implement the right requirements?
- **Test coverage**: Are all requirements tested?
- **Compliance**: Audit trail from requirements → code → tests

### Code Annotation Format

**Standard Comment Format** (language-agnostic):

```
// @implements FR-XXX, FR-YYY | US-X | TXXX
// @description: [Brief description of what this implements]
```

**Examples by Language:**

**Python:**
```python
# @implements FR-001, FR-002 | US-1 | T012
# @description: User model with email validation
class User:
    """
    User entity implementing account creation requirements.
    
    Requirements Traceability:
    - FR-001: System MUST allow users to create accounts
    - FR-002: System MUST validate email addresses
    """
    def __init__(self, email: str):
        # FR-002: Email validation
        if not self._validate_email(email):
            raise ValueError("Invalid email format")
        self.email = email
```

**JavaScript/TypeScript:**
```typescript
// @implements FR-003 | US-1 | T015
// @description: Password reset endpoint
/**
 * POST /auth/reset-password
 * 
 * Requirements Traceability:
 * - FR-003: Users MUST be able to reset their password
 * - US-1: User Story 1 - Account management
 * - T015: Implement password reset endpoint
 */
export async function resetPassword(req: Request, res: Response) {
  // Implementation here
}
```

**Java:**
```java
/**
 * @implements FR-004, FR-005 | US-2 | T021
 * @description User preferences service
 * 
 * Requirements Traceability:
 * - FR-004: System MUST persist user preferences
 * - FR-005: System MUST log all security events
 */
@Service
public class UserPreferencesService {
    // Implementation here
}
```

**C#:**
```csharp
/// <summary>
/// @implements FR-006 | US-3 | T026
/// @description Authentication service using OAuth
/// 
/// Requirements Traceability:
/// - FR-006: System MUST authenticate users via OAuth
/// </summary>
public class AuthenticationService {
    // Implementation here
}
```

**Go:**
```go
// @implements FR-007 | US-1 | T014
// @description: Data retention service
//
// Requirements Traceability:
// - FR-007: System MUST retain user data per policy
type RetentionService struct {
    // Implementation here
}
```

### Git Commit Message Convention

**Format:**
```
[TXXX] [US-X] Brief description

Implements: FR-XXX, FR-YYY
User Story: US-X - [Story title]
Task: TXXX - [Task description]

[Detailed description of changes]

Closes #issue-number (if applicable)
```

**Examples:**

```
[T012] [US-1] Add User model with email validation

Implements: FR-001, FR-002
User Story: US-1 - Account creation
Task: T012 - Create User model in src/models/user.py

- Added User class with email validation
- Implemented validation regex per FR-002
- Added unit tests for email validation edge cases

Related to: spec.md User Story 1
```

```
[T015] [US-1] Implement password reset endpoint

Implements: FR-003
User Story: US-1 - Account management
Task: T015 - Implement password reset in src/api/auth.py

- Added POST /auth/reset-password endpoint
- Integrated with email service
- Added rate limiting per security requirements

Closes #42
```

### Pull Request Template

Create `.github/pull_request_template.md` (or similar for your platform):

```markdown
## Requirements Traceability

- **Implements Requirements**: FR-XXX, FR-YYY
- **User Story**: US-X - [Story title]
- **Tasks**: TXXX, TYYY, TZZZ
- **Reference**: `specs/[###-feature]/spec.md`, `specs/[###-feature]/tasks.md`

## Changes Description

[Describe what was implemented]

## Acceptance Criteria Met

- [ ] Acceptance scenario 1 from spec.md (FR-XXX)
- [ ] Acceptance scenario 2 from spec.md (FR-YYY)
- [ ] Independent test passes for this user story

## Testing

- [ ] Unit tests added/updated (with FR/US/Task references in test names)
- [ ] Integration tests pass
- [ ] Manual testing completed per acceptance criteria

## Code Traceability

- [ ] All new code has `@implements` annotations
- [ ] Commit messages reference FR/US/Task IDs
- [ ] No orphaned code (all code traces to a requirement)

## Checklist

- [ ] Code follows project structure from plan.md
- [ ] All requirements from spec.md are implemented
- [ ] All tasks from tasks.md are complete
- [ ] Documentation updated (if needed)
- [ ] Traceability matrix in tasks.md updated
```

### Test Naming Convention

**Test names MUST include traceability references:**

**Python (pytest):**
```python
# @implements FR-002 | US-1 | T010 (contract test)
def test_fr002_user_email_validation_accepts_valid_email():
    """FR-002: System MUST validate email addresses - valid case"""
    user = User("valid@example.com")
    assert user.email == "valid@example.com"

def test_fr002_user_email_validation_rejects_invalid_email():
    """FR-002: System MUST validate email addresses - invalid case"""
    with pytest.raises(ValueError, match="Invalid email format"):
        User("invalid-email")
```

**JavaScript (Jest):**
```javascript
// @implements FR-003 | US-1 | T011 (integration test)
describe('FR-003: Password Reset', () => {
  it('should send reset email for valid user (FR-003, US-1)', async () => {
    // Test implementation
  });
  
  it('should reject reset for non-existent user (FR-003, US-1)', async () => {
    // Test implementation
  });
});
```

### Traceability in Code Reviews

**Reviewers MUST verify:**

1. **Annotation presence**: All new classes/functions have `@implements` tags
2. **Correct mappings**: FR/US/Task IDs match spec.md and tasks.md
3. **Complete coverage**: All FRs from the task are implemented
4. **No orphaned code**: All code has traceability to a requirement

**Review checklist:**
```markdown
- [ ] All code has `@implements` annotations
- [ ] FR/US/Task IDs are valid (exist in spec.md and tasks.md)
- [ ] Code matches acceptance criteria from spec.md
- [ ] Tests reference same FR/US/Task IDs
- [ ] Commit messages follow convention
- [ ] PR template is filled completely
```

### Automated Traceability Validation

**Recommended tooling:**

1. **Pre-commit hook** to enforce commit message format
2. **PR linting** to check for traceability references
3. **Coverage tool** to map code → requirements

**Example pre-commit hook (`.git/hooks/commit-msg`):**
```bash
#!/bin/bash
# Validate commit message includes traceability

commit_msg=$(cat "$1")

if ! echo "$commit_msg" | grep -qE '\[T[0-9]+\].*\[US-[0-9]+\]'; then
  echo "ERROR: Commit message must include task and user story IDs"
  echo "Format: [TXXX] [US-X] Brief description"
  echo ""
  echo "Example:"
  echo "[T012] [US-1] Add User model with email validation"
  exit 1
fi

if ! echo "$commit_msg" | grep -qE 'Implements: FR-[0-9]+'; then
  echo "ERROR: Commit message must include 'Implements: FR-XXX'"
  exit 1
fi
```

### Traceability Reports

**Generate traceability matrix from code:**

Use static analysis tools to extract `@implements` annotations and generate reports:

```markdown
## Code → Requirements Traceability Report

| File | Lines | Implements | User Story | Task |
|------|-------|------------|------------|------|
| src/models/user.py | 45-78 | FR-001, FR-002 | US-1 | T012 |
| src/api/auth.py | 120-156 | FR-003 | US-1 | T015 |
| src/services/prefs.py | 23-89 | FR-004, FR-005 | US-2 | T021 |

**Coverage Summary:**
- FR-001: ✅ Implemented in 1 file
- FR-002: ✅ Implemented in 1 file  
- FR-003: ✅ Implemented in 1 file
- FR-004: ✅ Implemented in 1 file
- FR-005: ✅ Implemented in 1 file
- FR-006: ❌ Not yet implemented
- FR-007: ❌ Not yet implemented
```

### Example: Complete Traceability Flow

**1. Requirement (spec.md):**
```markdown
**FR-001**: System MUST allow users to create accounts
```

**2. User Story (spec.md):**
```markdown
### User Story 1 - Account Creation (Priority: P1)
**Implements Requirements**: FR-001, FR-002
```

**3. Task (tasks.md):**
```markdown
- [ ] T012 [US1] Create User model in src/models/user.py
```

**4. Code (src/models/user.py):**
```python
# @implements FR-001, FR-002 | US-1 | T012
class User:
    """User entity implementing account creation requirements."""
```

**5. Test (tests/unit/test_user.py):**
```python
def test_fr001_user_creation_succeeds():
    """FR-001: System MUST allow users to create accounts"""
```

**6. Git Commit:**
```
[T012] [US-1] Add User model with email validation

Implements: FR-001, FR-002
User Story: US-1 - Account creation
Task: T012 - Create User model
```

**7. Pull Request:**
```markdown
## Requirements Traceability
- Implements: FR-001, FR-002
- User Story: US-1 - Account creation
- Tasks: T012
```

**Result**: Complete bidirectional traceability from requirement to code and back!

## Complexity Tracking

> No constitution violations detected. All 7 principles pass both pre-design and post-design checks.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | — | — |

## Post-Design Constitution Re-Check

| Principle | Status | Post-Design Evidence |
|-----------|--------|----------------------|
| I. Human-in-the-Loop | ✅ PASS | `backend/src/review/api.py` only exposes Approve/Reject/Escalate/Clarify endpoints requiring an authenticated human reviewer_id; no automated decision path exists in `ai_extraction/`, `scoring/`, or `fraud_detection/`. |
| II. AI as Decision-Support Only | ✅ PASS | `backend/src/scoring/scorer.py` design requires every score object to carry evidence, reason codes, and confidence — enforced at the data-model level (see data-model.md). |
| III. Auditability & Transparency | ✅ PASS | `backend/src/audit/models.py` defines an immutable AuditRecord written by every module (`applications/`, `documents/`, `review/`, `workflow/`, `copilots/`) via a shared `audit/logger.py` helper. |
| IV. Responsible AI & Guardrails | ✅ PASS | `backend/src/guardrails/` sits between `ai_gateway/router.py` and all AI-service modules, applying Input Guardrails before every request and Output Guardrails before every response reaches `review/` or `copilots/`. |
| V. Multilingual-First | ✅ PASS | `backend/src/multilingual/` and `frontend/src/i18n/` are first-class modules present from initial structure, not retrofitted; English/Tamil/Hindi are default-supported locales. |
| VI. Modular Service Architecture | ✅ PASS | `frontend/` and `backend/` are fully independent deployables (separate Dockerfiles, separate dependency manifests); `ai_gateway/providers/` abstracts model providers behind a common interface. |
| VII. Test-First | ✅ PASS | Both codebases define `tests/unit/`, `tests/integration/` (backend) and `tests/unit/`, `tests/e2e/` (frontend) directories aligned 1:1 with the 17 user stories' Independent Test criteria from spec.md; `backend/tests/fixtures/labeled_documents/` provides the labeled corpus required for AI pipeline accuracy validation. |

**Post-Design Gate Result: PASS**

### Remediation Notes (post-/speckit.analyze)

The following gaps identified by `/speckit.analyze` are addressed in this revision:
- **C1 (CRITICAL)**: Observability stack (Prometheus/Grafana/OpenTelemetry) added to Technical Context above; implementing tasks added in tasks.md Phase 22.
- **G1/G2 (HIGH)**: Scalability (FR-041) and availability (FR-042) validation tasks added in tasks.md Phase 22.
- **C2 (MEDIUM)**: Labeled test-document corpus requirement added to Testing section above and to tasks.md Phase 22.
- **I1 (MEDIUM)**: Standardized on Redis Streams (dropping Celery) for async/event mechanism, matching 001-workflow-routing-engine's established decision.
- **G3 (MEDIUM)**: Added FR-047 to spec.md for admin configuration UI traceability; T108/T109 in tasks.md now cite FR-047.
