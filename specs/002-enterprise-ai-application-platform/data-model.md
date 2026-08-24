# Data Model: Enterprise AI Application Processing & Evaluation Platform

**Feature**: 002-enterprise-ai-application-platform  
**Date**: 2026-08-24  
**Storage**: PostgreSQL (relational), Neo4j (graph), Qdrant (vector), MinIO (object store)

## Relational Entities (PostgreSQL)

### Applicant

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PK | Unique applicant identifier |
| applicant_type | enum | NOT NULL | CITIZEN, NGO, EDUCATIONAL_INSTITUTION, CORPORATE, STARTUP, REAL_ESTATE_DEVELOPER, INDUSTRIAL_ORGANIZATION, INFRASTRUCTURE_AGENCY, DISTRICT_ENVIRONMENTAL_OFFICE, DISTRICT_ADMINISTRATION, MSME, UNIVERSITY_INCUBATOR, PANCHAYAT_OFFICE |
| name | string(255) | NOT NULL | Individual or organization name |
| contact_email | string(255) | NOT NULL | |
| contact_phone | string(20) | nullable | |
| address | text | nullable | Used for Duplicate Addresses fraud check |
| bank_account_number | string(50) | nullable, encrypted | Used for Duplicate Bank Accounts fraud check |
| created_at | timestamp | NOT NULL | |

### Application

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PK | |
| applicant_id | UUID | FK → Applicant.id, NOT NULL | |
| scheme_type | enum | NOT NULL | ENVIRONMENTAL_RESTORATION_GRANT, ENVIRONMENTAL_CLEARANCE_REQUEST, DISTRICT_CLIMATE_ADAPTATION_FUNDING, SUSTAINABILITY_STARTUP_GRANT, ENVIRONMENTAL_POLLUTION_COMPLAINT |
| status | enum | NOT NULL | DRAFT, SUBMITTED, IN_REVIEW, ESCALATED, CLARIFICATION_REQUESTED, APPROVED, REJECTED |
| district | string(100) | nullable | Used for routing (FR-011) |
| requested_funding_amount | decimal | nullable | Used for escalation threshold (FR-046) |
| submitted_at | timestamp | nullable | Null while Draft |
| decided_at | timestamp | nullable | |
| created_at | timestamp | NOT NULL | |
| retention_expires_at | timestamp | NOT NULL | Computed as decided_at + 7 years (FR-044) |

**Validation Rules**: Cannot transition to SUBMITTED without all mandatory documents for `scheme_type` present (FR-007 Completeness Validation).

### Document

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PK | |
| application_id | UUID | FK → Application.id, NOT NULL | |
| document_type | enum | NOT NULL | PROPOSAL, BUDGET, CERTIFICATE, REPORT, EIA_REPORT, LAND_DOCUMENT, COMPLAINT_LETTER, IMAGE_EVIDENCE, etc. (classified automatically, FR-004) |
| file_format | enum | NOT NULL | PDF, DOCX, XLSX, JPG, PNG |
| storage_path | string(500) | NOT NULL | MinIO object key |
| detected_language | enum | nullable | ENGLISH, TAMIL, HINDI (FR-003) |
| ocr_text | text | nullable | Raw OCR output |
| uploaded_at | timestamp | NOT NULL | |

### ExtractedField

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PK | |
| document_id | UUID | FK → Document.id, NOT NULL | |
| field_name | string(100) | NOT NULL | e.g., "Project Name", "Requested Amount" |
| field_value | text | NOT NULL | |
| confidence | float | NOT NULL | 0.0-1.0 |
| extracted_at | timestamp | NOT NULL | |

### Score

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PK | |
| application_id | UUID | FK → Application.id, NOT NULL | |
| completeness_score | float | NOT NULL | 0-100 |
| compliance_score | float | NOT NULL | 0-100 |
| impact_score | float | NOT NULL | 0-100 |
| risk_score | float | NOT NULL | 0-100 |
| final_score | float | NOT NULL | 0-100, aggregated |
| evidence | jsonb | NOT NULL | Supporting evidence per FR-008 |
| reason_codes | jsonb | NOT NULL | Array of reason code strings |
| confidence_level | enum | NOT NULL | LOW, MEDIUM, HIGH |
| calculated_at | timestamp | NOT NULL | |

### FraudFlag

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PK | |
| application_id | UUID | FK → Application.id, NOT NULL | |
| flag_type | enum | NOT NULL | DUPLICATE_APPLICANTS, DUPLICATE_BANK_ACCOUNTS, DUPLICATE_ADDRESSES, SAME_DIRECTORS, SIMILAR_PROPOSALS, FORGED_DOCUMENTS, REUSED_IMAGES |
| related_application_id | UUID | FK → Application.id, nullable | The other application involved, if applicable |
| evidence | jsonb | NOT NULL | |
| detected_at | timestamp | NOT NULL | |

### ReviewDecision

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PK | |
| application_id | UUID | FK → Application.id, NOT NULL | |
| reviewer_id | UUID | NOT NULL | |
| action | enum | NOT NULL | APPROVE, REJECT, ESCALATE, REQUEST_CLARIFICATION |
| ai_recommendation | jsonb | nullable | Snapshot of AI recommendation at time of decision (FR-010, FR-021) |
| comments | text | nullable | |
| decided_at | timestamp | NOT NULL | |

### FeedbackEntry

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PK | |
| application_id | UUID | FK → Application.id, NOT NULL | |
| submitted_by_type | enum | NOT NULL | APPLICANT, REVIEWER |
| feedback_type | enum | NOT NULL | REVIEW_EXPERIENCE, PROCESS_FEEDBACK, AI_USEFULNESS, SCORE_USEFULNESS, FALSE_POSITIVE |
| rating | integer | nullable | 1-5 scale where applicable |
| comments | text | nullable | |
| submitted_at | timestamp | NOT NULL | |

### AuditRecord (Immutable)

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PK | |
| event_type | enum | NOT NULL | UPLOAD, VALIDATION, AI_SCORING, CONVERSATION, WORKFLOW_TRANSITION, HUMAN_OVERRIDE |
| application_id | UUID | nullable, indexed | |
| user_id | UUID | nullable | Null for system-initiated events |
| action | string(255) | NOT NULL | |
| model_version | string(100) | nullable | |
| prompt_version | string(100) | nullable | |
| metadata | jsonb | nullable | |
| created_at | timestamp | NOT NULL, DEFAULT now() | |

**Constraints**: INSERT-ONLY table (no UPDATE/DELETE), retained per FR-044 (7 years).

### MockIntegrationCall

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PK | |
| adapter_type | enum | NOT NULL | AADHAAR, DIGILOCKER, SMS_GATEWAY, SCHEME_PORTAL |
| application_id | UUID | nullable | |
| request_payload | jsonb | NOT NULL | |
| response_payload | jsonb | nullable | |
| status | enum | NOT NULL | SUCCESS, RETRYING, FAILED_PENDING_MANUAL_VERIFICATION (FR-045) |
| attempt_count | integer | NOT NULL, DEFAULT 0 | |
| called_at | timestamp | NOT NULL | |

## Knowledge Graph Entities (Neo4j)

Per FR-022, nodes and relationships exactly as specified in BRD Section 11:

**Nodes**: `Applicant`, `Organization`, `Project`, `Scheme`, `Reviewer`, `Location`, `Certificate`

**Relationships**: `APPLIED_FOR` (Applicant → Scheme), `SUBMITTED` (Applicant → Project/Application), `REVIEWED_BY` (Application → Reviewer), `FUNDED_UNDER` (Project → Scheme), `LOCATED_AT` (Project → Location)

## Vector Store Entities (Qdrant)

| Collection | Vector Source | Purpose |
|---|---|---|
| `document_embeddings` | OCR text / extracted content per Document | Semantic Search, Similar Document Discovery (FR-023) |
| `proposal_embeddings` | Project Proposal / Business Plan text | Similar Proposals fraud detection (FR-009), Reviewer Copilot similar-case discovery (FR-017) |
| `image_hashes` | Perceptual hash vectors of Image Evidence | Reused Images fraud detection (FR-009) |

## Metadata Catalog (PostgreSQL, per FR-024)

| Field | Type | Description |
|---|---|---|
| document_metadata | jsonb | File size, MIME type, page count, upload source |
| ai_metadata | jsonb | Model versions used, processing duration, confidence scores |
| audit_metadata | jsonb | Cross-reference to AuditRecord IDs for this document |

## State Transitions (Application Lifecycle)

```mermaid
stateDiagram-v2
    [*] --> Draft : Applicant creates
    Draft --> Draft : Save Draft
    Draft --> Submitted : Submit (completeness validated)
    Submitted --> InReview : Routed + Assigned
    InReview --> Escalated : Fraud/Funding/Timeout threshold
    InReview --> ClarificationRequested : Reviewer requests
    ClarificationRequested --> InReview : Applicant responds
    Escalated --> InReview : Higher-authority assigns
    InReview --> Approved : Reviewer approves (final level)
    InReview --> Rejected : Reviewer rejects
    Approved --> [*]
    Rejected --> [*]
```

## Cross-Feature Relationship

This data model extends and reuses entities defined in [001-workflow-routing-engine/data-model.md](../001-workflow-routing-engine/data-model.md) (RoutingRule, ReviewQueue, ApprovalChainTemplate, WorkflowTransition, etc.). The `Application.status` field here corresponds to the workflow states managed by that feature's Temporal-based orchestration engine.
