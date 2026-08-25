from sqlalchemy import Column, String, Integer, Float, Boolean, Text, DateTime, JSON, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timedelta
import uuid
from src.db import Base

def generate_uuid():
    return str(uuid.uuid4())

class Applicant(Base):
    __tablename__ = "applicants"

    id = Column(String(50), primary_key=True, default=generate_uuid)
    applicant_type = Column(String(50), nullable=False) # NGO, STARTUP, INDUSTRIAL_ORGANIZATION, etc.
    name = Column(String(255), nullable=False)
    contact_email = Column(String(255), nullable=False)
    contact_phone = Column(String(20), nullable=True)
    address = Column(Text, nullable=True)
    bank_account_number = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    applications = relationship("Application", back_populates="applicant")

class Application(Base):
    __tablename__ = "applications"

    id = Column(String(50), primary_key=True, default=generate_uuid)
    title = Column(String(255), nullable=False)
    applicant_id = Column(String(50), ForeignKey("applicants.id"), nullable=False)
    applicant_name = Column(String(255), nullable=False)
    applicant_type = Column(String(50), nullable=False)
    scheme_type = Column(String(100), nullable=False) # ENVIRONMENTAL_RESTORATION_GRANT, etc.
    status = Column(String(50), default="DRAFT") # DRAFT, SUBMITTED, IN_REVIEW, ESCALATED, CLARIFICATION_REQUESTED, APPROVED, REJECTED
    district = Column(String(100), nullable=False, default="Nilgiris")
    requested_funding_amount = Column(Float, default=1000000.0)
    queue_type = Column(String(50), default="NORMAL_REVIEW") # NORMAL_REVIEW, ESCALATION_REVIEW, FRAUD_INVESTIGATION, SENIOR_COMMITTEE_REVIEW
    assigned_reviewer_id = Column(String(50), nullable=True)
    assigned_reviewer_name = Column(String(100), nullable=True)
    submitted_at = Column(DateTime, nullable=True)
    decided_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    retention_expires_at = Column(DateTime, default=lambda: datetime.utcnow() + timedelta(days=7*365))

    applicant = relationship("Applicant", back_populates="applications")
    documents = relationship("Document", back_populates="application", cascade="all, delete-orphan")
    extracted_fields = relationship("ExtractedField", back_populates="application", cascade="all, delete-orphan")
    scores = relationship("Score", back_populates="application", cascade="all, delete-orphan")
    fraud_flags = relationship("FraudFlag", back_populates="application", cascade="all, delete-orphan")
    decisions = relationship("ReviewDecision", back_populates="application", cascade="all, delete-orphan")

class Document(Base):
    __tablename__ = "documents"

    id = Column(String(50), primary_key=True, default=generate_uuid)
    application_id = Column(String(50), ForeignKey("applications.id"), nullable=False)
    name = Column(String(255), nullable=False)
    document_type = Column(String(50), nullable=False) # PROPOSAL, BUDGET, CERTIFICATE, REPORT, EIA_REPORT, etc.
    file_format = Column(String(20), nullable=False) # PDF, DOCX, XLSX, JPG, PNG
    size_bytes = Column(Integer, default=1024)
    detected_language = Column(String(20), default="ENGLISH") # ENGLISH, TAMIL, HINDI
    ocr_text = Column(Text, nullable=True)
    storage_path = Column(String(500), nullable=False)
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    application = relationship("Application", back_populates="documents")
    extracted_fields = relationship("ExtractedField", back_populates="document", cascade="all, delete-orphan")

class ExtractedField(Base):
    __tablename__ = "extracted_fields"

    id = Column(String(50), primary_key=True, default=generate_uuid)
    application_id = Column(String(50), ForeignKey("applications.id"), nullable=False)
    document_id = Column(String(50), ForeignKey("documents.id"), nullable=False)
    field_name = Column(String(100), nullable=False)
    field_value = Column(Text, nullable=False)
    confidence = Column(Float, default=0.95)
    extracted_at = Column(DateTime, default=datetime.utcnow)

    application = relationship("Application", back_populates="extracted_fields")
    document = relationship("Document", back_populates="extracted_fields")

class Score(Base):
    __tablename__ = "scores"

    id = Column(String(50), primary_key=True, default=generate_uuid)
    application_id = Column(String(50), ForeignKey("applications.id"), nullable=False)
    completeness_score = Column(Float, nullable=False)
    compliance_score = Column(Float, nullable=False)
    impact_score = Column(Float, nullable=False)
    risk_score = Column(Float, nullable=False)
    final_score = Column(Float, nullable=False)
    evidence = Column(JSON, nullable=False) # Array of string evidence
    reason_codes = Column(JSON, nullable=False) # Array of reason codes
    confidence_level = Column(String(20), default="HIGH") # LOW, MEDIUM, HIGH
    calculated_at = Column(DateTime, default=datetime.utcnow)

    application = relationship("Application", back_populates="scores")

class FraudFlag(Base):
    __tablename__ = "fraud_flags"

    id = Column(String(50), primary_key=True, default=generate_uuid)
    application_id = Column(String(50), ForeignKey("applications.id"), nullable=False)
    flag_type = Column(String(100), nullable=False) # DUPLICATE_APPLICANTS, DUPLICATE_BANK_ACCOUNTS, etc.
    related_application_id = Column(String(50), nullable=True)
    related_application_title = Column(String(255), nullable=True)
    severity = Column(String(20), default="MEDIUM") # LOW, MEDIUM, HIGH, CRITICAL
    evidence_desc = Column(Text, nullable=False)
    matched_value = Column(String(255), nullable=True)
    graph_relation = Column(String(255), nullable=True)
    detected_at = Column(DateTime, default=datetime.utcnow)

    application = relationship("Application", back_populates="fraud_flags")

class ReviewDecision(Base):
    __tablename__ = "review_decisions"

    id = Column(String(50), primary_key=True, default=generate_uuid)
    application_id = Column(String(50), ForeignKey("applications.id"), nullable=False)
    reviewer_id = Column(String(50), nullable=False)
    reviewer_name = Column(String(100), nullable=False)
    action = Column(String(50), nullable=False) # APPROVE, REJECT, ESCALATE, REQUEST_CLARIFICATION
    comments = Column(Text, nullable=True)
    ai_recommendation_snapshot = Column(JSON, nullable=True)
    decided_at = Column(DateTime, default=datetime.utcnow)

    application = relationship("Application", back_populates="decisions")

class AuditRecord(Base):
    __tablename__ = "audit_records"

    id = Column(String(50), primary_key=True, default=generate_uuid)
    event_type = Column(String(50), nullable=False) # UPLOAD, VALIDATION, AI_SCORING, CONVERSATION, WORKFLOW_TRANSITION, HUMAN_OVERRIDE
    application_id = Column(String(50), nullable=True)
    user_id = Column(String(50), nullable=False)
    user_role = Column(String(50), nullable=False)
    action = Column(String(255), nullable=False)
    model_version = Column(String(100), nullable=True)
    prompt_version = Column(String(100), nullable=True)
    metadata_json = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class RoutingRule(Base):
    __tablename__ = "routing_rules"

    id = Column(String(50), primary_key=True, default=generate_uuid)
    name = Column(String(100), nullable=False)
    scheme_type = Column(String(100), nullable=True)
    district = Column(String(100), nullable=True)
    min_funding_amount = Column(Float, nullable=True)
    min_fraud_score = Column(Float, nullable=True)
    target_queue = Column(String(50), nullable=False)
    priority = Column(Integer, default=1)
    is_active = Column(Boolean, default=True)

class FeedbackItem(Base):
    __tablename__ = "feedback_items"

    id = Column(String(50), primary_key=True, default=generate_uuid)
    application_id = Column(String(50), nullable=False)
    submitted_by_type = Column(String(50), nullable=False)
    feedback_type = Column(String(50), nullable=False)
    rating = Column(Integer, default=5)
    comments = Column(Text, nullable=True)
    submitted_at = Column(DateTime, default=datetime.utcnow)
