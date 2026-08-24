# Research: Enterprise AI Application Processing & Evaluation Platform

**Feature**: 002-enterprise-ai-application-platform  
**Date**: 2026-08-24  
**Purpose**: Resolve technical decisions for the full-platform implementation, building on prior research in [001-workflow-routing-engine/research.md](../001-workflow-routing-engine/research.md).

## Research Task 1: Frontend/Backend Repository Split

**Question**: How should the two independently deployable codebases be organized and communicate?

**Decision**: `frontend/` (React 18 + TypeScript + Material UI, built with Vite) communicates exclusively via versioned REST APIs exposed by `backend/` (FastAPI). No shared code/package between the two; API contracts in `contracts/api.md` are the sole integration surface.

**Rationale**:
- Matches explicit user direction for two top-level folders.
- Matches BRD Section 19 Recommended Technology Stack (React/TypeScript/MUI frontend, FastAPI/Python backend).
- Clean separation allows independent CI/CD pipelines, independent scaling, and independent teams.

**Alternatives Considered**:
- **Monorepo with shared TypeScript types via OpenAPI codegen**: Valuable for type safety but adds build tooling complexity for a hackathon POC; deferred as a future enhancement (generate frontend types from backend's OpenAPI schema post-POC).
- **Server-rendered frontend (Next.js) sharing a Node runtime with backend**: Rejected because backend is explicitly Python/FastAPI per BRD, and mixing runtimes in one folder violates the user's explicit two-folder direction.

## Research Task 2: OCR & Document Intelligence Provider Strategy

**Question**: How to implement FR-003 (OCR) and FR-025 (AI Architecture OCR services) for a POC without production licensing costs?

**Decision**: PaddleOCR (open-source, self-hosted) as primary; Azure Document Intelligence as a mocked fallback provider behind the Model Router & Gateway abstraction.

**Rationale**:
- PaddleOCR supports English natively and has community models for Indic scripts including Tamil and Hindi, satisfying FR-003/FR-014.
- Mocking Azure Document Intelligence avoids production cloud costs while preserving the provider-abstraction pattern required by Constitution Principle VI and FR-026.

**Alternatives Considered**:
- **Tesseract OCR**: Weaker multilingual accuracy for Tamil/Hindi scripts compared to PaddleOCR in current benchmarks.
- **Cloud-only OCR (real Azure/Google Vision)**: Rejected due to BRD's explicit "Out of Scope: Production... Networks" and cost/licensing concerns for a hackathon POC.

## Research Task 3: NER, Summarization, and Translation Model Selection

**Question**: Which models satisfy FR-005, FR-006, FR-014/015, and FR-025 while staying within POC infrastructure constraints?

**Decision**: Phi-4 (small, local) for NER/entity extraction; a larger hosted model (GPT-class or Llama 3.x, selected at deploy time via `ai_gateway`) for summarization; IndicTrans2 for Tamil/Hindi translation, NLLB as fallback for other language pairs.

**Rationale**:
- Matches BRD Section 12 AI Architecture recommendations exactly (Phi/Llama for NER, GPT/Llama for summarization, NLLB/IndicTrans for translation).
- Small-model-for-extraction / large-model-for-summarization matches the Model Router & Gateway routing rule explicitly stated in BRD Section 13.
- IndicTrans2 has stronger benchmarked performance for Tamil/Hindi than generic NLLB, so it is primary for those two languages; NLLB remains as the general-purpose fallback.

**Alternatives Considered**:
- **Single large model for all tasks**: Rejected — violates BRD's explicit Model Router design (different task classes should route to differently-sized models for cost optimization, per FR-026).
- **Google Translate API for translation**: Rejected as a production/paid external dependency inappropriate for a POC with mocked integrations elsewhere.

## Research Task 4: Fraud Detection Approach

**Question**: How to implement the seven fraud patterns in FR-009 (Duplicate Applicants, Duplicate Bank Accounts, Duplicate Addresses, Same Directors, Similar Proposals, Forged Documents, Reused Images)?

**Decision**: Hybrid rule engine + Knowledge Graph analytics, matching BRD Section 12 exactly.
- Duplicate Applicants/Bank Accounts/Addresses/Same Directors: Neo4j graph queries detecting shared identity attributes across Applicant/Organization nodes.
- Similar Proposals: Vector similarity search in Qdrant comparing proposal text embeddings.
- Forged Documents: Rule-based heuristics (metadata inconsistency, font/layout anomaly detection) as a POC-appropriate approximation of full forensic document analysis.
- Reused Images: Perceptual image hashing (e.g., pHash) compared against a hash index of previously submitted images.

**Rationale**: Directly matches BRD Section 12's stated Fraud Detection architecture ("Rule Engine", "Knowledge Graph Analytics") while using the Knowledge Fabric (Neo4j + Qdrant) already required by FR-022/023.

**Alternatives Considered**:
- **ML-based fraud classifier trained on historical labeled fraud data**: Rejected for POC — no historical labeled dataset exists yet; the rule + graph + vector approach is explainable by design, satisfying Constitution Principle II (explainability) better than an opaque classifier.

## Research Task 5: Knowledge Fabric Data Flow

**Question**: When and how are Knowledge Graph nodes/relationships and Vector Store embeddings created during the application lifecycle?

**Decision**: Event-driven synchronization — every application state transition emits a domain event consumed by a `knowledge_fabric` background worker that (a) upserts Neo4j nodes/relationships and (b) generates/upserts Qdrant embeddings for newly processed documents.

**Rationale**:
- Keeps the primary submission/review request path fast (Knowledge Fabric updates happen asynchronously, satisfying the <30s OCR / <10s summary performance goals which are unrelated to graph/vector indexing latency).
- Matches the "Central intelligence layer" description in BRD Section 11, which implies a system-wide, cross-cutting layer rather than a request-blocking dependency.

**Alternatives Considered**:
- **Synchronous graph/vector writes in the request path**: Rejected — would add latency risk to the FR-039/FR-040 performance targets without a corresponding functional requirement demanding real-time graph consistency.

## Research Task 6: Responsible AI Guardrails Implementation

**Question**: How to implement Input Guardrails (Prompt Injection Detection, PII Detection, Data Classification) and Output Guardrails (Hallucination Detection, Confidence Scoring, Evidence Validation) as required by FR-027/028?

**Decision**: A shared `guardrails` middleware layer inside `ai_gateway` that all AI service calls MUST pass through:
- Input: regex/heuristic prompt-injection pattern detection + a PII-detection library (e.g., Presidio) + a simple data-classification tagger (public/internal/confidential based on field type).
- Output: confidence score already produced by the underlying model is surfaced; hallucination detection uses evidence-grounding checks (does the summary/claim trace back to extracted source text?); evidence validation cross-references Reason Codes against the underlying extracted fields.

**Rationale**: Centralizing guardrails in one gateway layer (rather than duplicating checks in every AI module) ensures 100% coverage per Constitution Principle IV and FR-027/028, and makes guardrail behavior auditable in one place (feeding `audit/logger.py`).

**Alternatives Considered**:
- **Per-module guardrail implementation**: Rejected — risk of inconsistent coverage and duplicated logic; a shared gateway pass-through guarantees no AI request bypasses guardrails.

## Research Task 7: Conversational Copilot Architecture

**Question**: How should the three copilots (Applicant, Reviewer, Admin) be implemented to share infrastructure while serving distinct personas?

**Decision**: A single `copilots` backend module with persona-specific prompt templates and tool/function-calling definitions, backed by the same Model Router & Gateway used elsewhere; RAG context is retrieved from the Knowledge Fabric (vector store for document search, graph queries for structured facts like "top rejected districts").

**Rationale**: Avoids three separate chat stacks; persona differentiation happens at the prompt/tool layer, not the infrastructure layer, keeping the system modular (Constitution Principle VI) while meeting FR-016/017/018.

**Alternatives Considered**:
- **Three fully separate copilot services**: Rejected as unnecessary duplication for a POC; persona-specific tool restriction (e.g., Applicant Copilot cannot query cross-applicant analytics) is enforced via RBAC-scoped tool access, not separate deployments.

## Summary of Decisions

| Decision Area | Choice | Key Reason |
|---|---|---|
| Repository structure | `frontend/` + `backend/` top-level folders | Explicit user direction; matches BRD tech stack split |
| OCR | PaddleOCR primary, Azure Doc Intelligence mocked fallback | Multilingual support, no production cloud cost |
| NER / Summarization / Translation | Phi-4 / GPT-Llama / IndicTrans2+NLLB | Matches BRD Section 12 exactly; supports Model Router pattern |
| Fraud Detection | Rule engine + Neo4j graph + Qdrant vector similarity + perceptual hashing | Matches BRD Section 12; fully explainable (Constitution Principle II) |
| Knowledge Fabric sync | Event-driven async worker | Keeps request path fast; matches BRD's "central intelligence layer" framing |
| Guardrails | Shared gateway middleware (input + output) | Guarantees 100% coverage, centralizes audit |
| Copilots | Single module, persona-scoped prompts/tools | Avoids duplication; RBAC-scoped tool access per persona |
