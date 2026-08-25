from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import uuid

from src.db import get_db
from src.models.entities import (
    Applicant, Application, Document, ExtractedField, 
    Score, FraudFlag, ReviewDecision, AuditRecord, RoutingRule, FeedbackItem
)
from src.services.ai_services import AIServicesEngine

router = APIRouter()

# --- Applications ---
@router.post("/applications", status_code=201)
def create_draft_application(
    title: str = Form(...),
    applicant_type: str = Form("NGO"),
    applicant_name: str = Form("GreenEarth Bio Restorations Trust"),
    scheme_type: str = Form("ENVIRONMENTAL_RESTORATION_GRANT"),
    district: str = Form("Nilgiris"),
    requested_funding_amount: float = Form(2500000.0),
    db: Session = Depends(get_db)
):
    # Ensure applicant exists
    applicant = db.query(Applicant).filter(Applicant.name == applicant_name).first()
    if not applicant:
        applicant = Applicant(
            name=applicant_name,
            applicant_type=applicant_type,
            contact_email="contact@greenearth.org",
            address="Nilgiris, Tamil Nadu"
        )
        db.add(applicant)
        db.commit()
        db.refresh(applicant)

    app_id = f"APP-2026-{scheme_type[:3]}-{str(uuid.uuid4())[:4].upper()}"
    new_app = Application(
        id=app_id,
        title=title,
        applicant_id=applicant.id,
        applicant_name=applicant.name,
        applicant_type=applicant_type,
        scheme_type=scheme_type,
        status="DRAFT",
        district=district,
        requested_funding_amount=requested_funding_amount,
        queue_type="NORMAL_REVIEW"
    )
    db.add(new_app)

    # Immutable Audit Log (FR-035)
    audit = AuditRecord(
        event_type="WORKFLOW_TRANSITION",
        application_id=app_id,
        user_id=applicant.id,
        user_role="APPLICANT",
        action=f"Created Draft Application {app_id}",
        metadata_json={"status": "DRAFT", "scheme_type": scheme_type}
    )
    db.add(audit)
    db.commit()
    db.refresh(new_app)

    return {"id": new_app.id, "status": new_app.status, "title": new_app.title}

@router.get("/applications")
def list_applications(queue_type: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Application)
    if queue_type:
        query = query.filter(Application.queue_type == queue_type)
    apps = query.order_by(Application.created_at.desc()).all()
    
    result = []
    for a in apps:
        latest_score = db.query(Score).filter(Score.application_id == a.id).first()
        flags = db.query(FraudFlag).filter(FraudFlag.application_id == a.id).all()
        result.append({
            "id": a.id,
            "title": a.title,
            "applicant_name": a.applicant_name,
            "applicant_type": a.applicant_type,
            "scheme_type": a.scheme_type,
            "status": a.status,
            "district": a.district,
            "requested_funding_amount": a.requested_funding_amount,
            "queue_type": a.queue_type,
            "submitted_at": a.submitted_at.isoformat() if a.submitted_at else None,
            "created_at": a.created_at.isoformat() if a.created_at else None,
            "score": {"final_score": latest_score.final_score} if latest_score else None,
            "fraud_flags_count": len(flags)
        })
    return result

@router.get("/applications/{app_id}")
def get_application(app_id: str, db: Session = Depends(get_db)):
    app = db.query(Application).filter(Application.id == app_id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    
    docs = db.query(Document).filter(Document.application_id == app.id).all()
    score = db.query(Score).filter(Score.application_id == app.id).first()
    fraud_flags = db.query(FraudFlag).filter(FraudFlag.application_id == app.id).all()
    decisions = db.query(ReviewDecision).filter(ReviewDecision.application_id == app.id).all()
    summaries = AIServicesEngine.generate_summaries(app.title, app.applicant_name, app.scheme_type, app.district, app.requested_funding_amount)

    return {
        "id": app.id,
        "title": app.title,
        "applicant_name": app.applicant_name,
        "applicant_type": app.applicant_type,
        "scheme_type": app.scheme_type,
        "status": app.status,
        "district": app.district,
        "requested_funding_amount": app.requested_funding_amount,
        "queue_type": app.queue_type,
        "submitted_at": app.submitted_at.isoformat() if app.submitted_at else None,
        "documents": [{"id": d.id, "name": d.name, "document_type": d.document_type, "file_format": d.file_format} for d in docs],
        "summaries": summaries,
        "score": {
            "completeness_score": score.completeness_score,
            "compliance_score": score.compliance_score,
            "impact_score": score.impact_score,
            "risk_score": score.risk_score,
            "final_score": score.final_score,
            "evidence": score.evidence,
            "reason_codes": score.reason_codes,
            "confidence_level": score.confidence_level
        } if score else None,
        "fraud_flags": [{"id": f.id, "flag_type": f.flag_type, "severity": f.severity, "evidence_desc": f.evidence_desc} for f in fraud_flags],
        "decisions": [{"id": d.id, "reviewer_name": d.reviewer_name, "action": d.action, "comments": d.comments} for d in decisions]
    }

@router.post("/applications/{app_id}/documents", status_code=201)
def upload_document(
    app_id: str,
    file: UploadFile = File(...),
    document_type: str = Form("PROPOSAL"),
    db: Session = Depends(get_db)
):
    app = db.query(Application).filter(Application.id == app_id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    ext = file.filename.split(".")[-1].upper() if "." in file.filename else "PDF"
    if ext not in ["PDF", "DOCX", "XLSX", "JPG", "PNG"]:
        raise HTTPException(status_code=415, detail=f"Unsupported file format: {ext}. Allowed: PDF, DOCX, XLSX, JPG, PNG")

    # Run AI OCR & Extraction
    extraction_data = AIServicesEngine.extract_document_entities(file.filename, document_type, ext, app.applicant_name)
    
    doc = Document(
        application_id=app.id,
        name=file.filename,
        document_type=document_type,
        file_format=ext,
        size_bytes=10240,
        detected_language=extraction_data["detected_language"],
        ocr_text=extraction_data["ocr_text"],
        storage_path=f"minio://docs/{app.id}/{file.filename}"
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    for field in extraction_data["extracted_fields"]:
        ef = ExtractedField(
            application_id=app.id,
            document_id=doc.id,
            field_name=field["field_name"],
            field_value=field["field_value"],
            confidence=field["confidence"]
        )
        db.add(ef)

    # Audit Logging
    audit = AuditRecord(
        event_type="UPLOAD",
        application_id=app.id,
        user_id=app.applicant_id,
        user_role="APPLICANT",
        action=f"Uploaded document {file.filename} ({ext})",
        metadata_json={"file_name": file.filename, "document_type": document_type}
    )
    db.add(audit)
    db.commit()

    return {"document_id": doc.id, "status": "PROCESSING", "filename": doc.name}

@router.post("/applications/{app_id}/submit")
def submit_application(app_id: str, db: Session = Depends(get_db)):
    app = db.query(Application).filter(Application.id == app_id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    docs = db.query(Document).filter(Document.application_id == app.id).all()
    if not docs:
        raise HTTPException(status_code=409, detail="Completeness Validation Error (FR-007): At least 1 document required before submission.")

    app.status = "SUBMITTED"
    app.submitted_at = datetime.utcnow()

    # Calculate Explainable Score
    score_data = AIServicesEngine.calculate_explainable_score(app.requested_funding_amount, len(docs))
    score = Score(
        application_id=app.id,
        completeness_score=score_data["completeness_score"],
        compliance_score=score_data["compliance_score"],
        impact_score=score_data["impact_score"],
        risk_score=score_data["risk_score"],
        final_score=score_data["final_score"],
        evidence=score_data["evidence"],
        reason_codes=score_data["reason_codes"],
        confidence_level=score_data["confidence_level"]
    )
    db.add(score)

    # Fraud Detection Simulation
    fraud_flags = AIServicesEngine.detect_fraud_patterns(app.applicant_name, app.requested_funding_amount)
    for ff in fraud_flags:
        flag = FraudFlag(
            application_id=app.id,
            flag_type=ff["flag_type"],
            severity=ff["severity"],
            evidence_desc=ff["evidence_desc"],
            matched_value=ff.get("matched_value"),
            graph_relation=ff.get("graph_relation")
        )
        db.add(flag)

    # Workflow Queue Routing
    if app.requested_funding_amount > 5000000.0:
        app.queue_type = "SENIOR_COMMITTEE_REVIEW"
        app.status = "ESCALATED"
    elif len(fraud_flags) > 0:
        app.queue_type = "FRAUD_INVESTIGATION"
        app.status = "ESCALATED"
    else:
        app.queue_type = "NORMAL_REVIEW"
        app.status = "IN_REVIEW"

    # Audit Logging
    audit = AuditRecord(
        event_type="WORKFLOW_TRANSITION",
        application_id=app.id,
        user_id=app.applicant_id,
        user_role="APPLICANT",
        action=f"Submitted Application {app.id}. Auto-routed to {app.queue_type}",
        metadata_json={"final_score": score_data["final_score"], "queue_type": app.queue_type}
    )
    db.add(audit)
    db.commit()

    return {"id": app.id, "status": app.status, "queue_type": app.queue_type, "final_score": score_data["final_score"]}

@router.post("/applications/{app_id}/decisions")
def submit_decision(
    app_id: str,
    reviewer_name: str = Form(...),
    action: str = Form(...), # APPROVE, REJECT, ESCALATE, REQUEST_CLARIFICATION
    comments: str = Form(...),
    db: Session = Depends(get_db)
):
    app = db.query(Application).filter(Application.id == app_id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    score = db.query(Score).filter(Score.application_id == app.id).first()
    decision = ReviewDecision(
        application_id=app.id,
        reviewer_id="rev-01",
        reviewer_name=reviewer_name,
        action=action,
        comments=comments,
        ai_recommendation_snapshot={
            "final_score": score.final_score if score else 85.0,
            "recommended_action": "APPROVE" if (score and score.final_score >= 80) else "ESCALATE"
        }
    )
    db.add(decision)

    if action == "APPROVE":
        app.status = "APPROVED"
        app.decided_at = datetime.utcnow()
    elif action == "REJECT":
        app.status = "REJECTED"
        app.decided_at = datetime.utcnow()
    elif action == "ESCALATE":
        app.status = "ESCALATED"
        app.queue_type = "SENIOR_COMMITTEE_REVIEW"
    elif action == "REQUEST_CLARIFICATION":
        app.status = "CLARIFICATION_REQUESTED"

    audit = AuditRecord(
        event_type="HUMAN_OVERRIDE",
        application_id=app.id,
        user_id="rev-01",
        user_role="SENIOR_REVIEWER",
        action=f"Human Reviewer executed decision '{action}' for Application {app.id}",
        metadata_json={"action": action, "comments": comments}
    )
    db.add(audit)
    db.commit()

    return {"id": decision.id, "application_id": app.id, "status": app.status, "action": action}

# --- Audit & Analytics ---
@router.get("/audit-trail")
def get_audit_trail(db: Session = Depends(get_db)):
    logs = db.query(AuditRecord).order_by(AuditRecord.created_at.desc()).limit(100).all()
    return [{
        "id": l.id,
        "event_type": l.event_type,
        "application_id": l.application_id,
        "user_id": l.user_id,
        "user_role": l.user_role,
        "action": l.action,
        "model_version": l.model_version,
        "prompt_version": l.prompt_version,
        "created_at": l.created_at.isoformat()
    } for l in logs]
