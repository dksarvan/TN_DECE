# API Contracts: Enterprise AI Application Processing & Evaluation Platform

**Feature**: 002-enterprise-ai-application-platform  
**Date**: 2026-08-24  
**Base URL**: `/api/v1`  
**Consumers**: `frontend/` SPA (primary); other backend modules internally

> Workflow-specific endpoints (routing rules, queues, approval chains) are defined in [001-workflow-routing-engine/contracts/api.md](../001-workflow-routing-engine/contracts/api.md) and are not repeated here.

## Applications (US-1: FR-001, FR-002)

### POST /applications
Create a new Draft application.
```json
{ "scheme_type": "environmental_restoration_grant", "applicant_id": "uuid" }
```
**Response 201**: `{ "id": "uuid", "status": "DRAFT" }`

### PUT /applications/{id}
Update Draft fields (Save Draft).

### POST /applications/{id}/submit
Transition Draft → Submitted. Triggers Completeness Validation (FR-007).
**Response 200**: `{ "id": "uuid", "status": "SUBMITTED" }`
**Response 409**: Missing mandatory documents/fields.

### GET /applications/{id}
Application Tracking — returns current status, scores, summaries (if reviewer/admin) or status only (if applicant, own application).

### POST /applications/{id}/documents
Upload a document (FR-002). Multipart form upload; formats PDF, DOCX, XLSX, JPG, PNG.
**Response 201**: `{ "document_id": "uuid", "status": "PROCESSING" }`
**Response 415**: Unsupported format.

## AI Processing Results (US-2, US-3, US-5, US-6: FR-003-006, FR-008-009)

### GET /applications/{id}/extraction
Returns OCR text, classification, and extracted fields per document.

### GET /applications/{id}/summaries
Returns Executive Summary, Risk Summary, Compliance Summary, Environmental Impact Summary.

### GET /applications/{id}/score
Returns Completeness/Compliance/Impact/Risk/Final Score with Evidence, Reason Codes, Confidence Level (FR-008).

### GET /applications/{id}/fraud-flags
Returns detected fraud flags (FR-009), each with type, related application (if any), and evidence.

## Human Review (US-7: FR-010)

### POST /applications/{id}/decisions
```json
{ "reviewer_id": "uuid", "action": "APPROVE|REJECT|ESCALATE|REQUEST_CLARIFICATION", "comments": "string" }
```
**Response 200**: Decision recorded; AI recommendation snapshot stored alongside (FR-021).

## Multilingual (US-9: FR-014, FR-015)

### GET /search?q={query}&lang={en|ta|hi}
Cross-language semantic search across documents/applications.

### POST /translate
```json
{ "text": "string", "source_lang": "ta", "target_lang": "en" }
```

## Conversational Copilots (US-10: FR-016-018)

### POST /copilot/applicant/chat
```json
{ "applicant_id": "uuid", "message": "What documents are required?" }
```

### POST /copilot/reviewer/chat
```json
{ "reviewer_id": "uuid", "application_id": "uuid", "message": "Why was this score assigned?" }
```

### POST /copilot/admin/chat
```json
{ "admin_id": "uuid", "message": "Show top rejected districts." }
```

## Feedback (US-11: FR-019-021)

### POST /feedback
```json
{ "application_id": "uuid", "submitted_by_type": "APPLICANT|REVIEWER", "feedback_type": "REVIEW_EXPERIENCE|PROCESS_FEEDBACK|AI_USEFULNESS|SCORE_USEFULNESS|FALSE_POSITIVE", "rating": 4, "comments": "string" }
```

### GET /analytics/model-learning
Returns Agreement Rate, Override Rate, Drift metrics (FR-021).

## Knowledge Fabric (US-12: FR-022-024)

### GET /knowledge-graph/applicant/{id}/network
Returns graph neighborhood (Organization, Project, Scheme, Reviewer nodes and relationships) for an applicant.

### GET /documents/{id}/similar
Returns similar documents via vector search (FR-023).

### GET /documents/{id}/metadata
Returns Document Metadata, AI Metadata, and Audit Metadata (FR-024).

## Mock Government Integrations (US-15: FR-030-033, FR-045)

### POST /mock/aadhaar/verify-identity
### POST /mock/aadhaar/retrieve-profile
### POST /mock/digilocker/fetch-certificates
### POST /mock/digilocker/verify-documents
### POST /mock/sms/submission-alert
### POST /mock/sms/status-notification
### GET /mock/scheme-portal/rules?scheme_type={type}
### GET /mock/scheme-portal/eligibility?scheme_type={type}&applicant_id={id}

All mock endpoints return simulated data only; on failure, the caller (per FR-045) retries 3× with exponential backoff before marking `FAILED_PENDING_MANUAL_VERIFICATION`.

## Reporting & Analytics (US-16: FR-034)

### GET /analytics/dashboards/{dashboard_name}
Where `dashboard_name` ∈ `application-volume`, `approval-rate`, `rejection-rate`, `district-metrics`, `processing-sla`, `fraud-cases`, `reviewer-performance`, `ai-accuracy`, `override-statistics`.

## Audit (US-17: FR-035-036)

### GET /applications/{id}/audit-trail
Returns all AuditRecord entries for an application (Timestamp, User, Action, Model Version, Prompt Version).

## RBAC (FR-037)

All endpoints require Bearer token auth. Default roles: `APPLICANT`, `DISTRICT_ENVIRONMENTAL_OFFICER`, `SENIOR_REVIEWER`, `DEPARTMENT_ADMINISTRATOR` — permission matrix defined in spec.md FR-037.

## Error Format

```json
{ "error": { "code": "VALIDATION_ERROR|NOT_FOUND|FORBIDDEN|CONFLICT|UNSUPPORTED_FORMAT", "message": "string", "details": [] } }
```
