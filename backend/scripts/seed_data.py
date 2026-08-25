import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.orm import Session
from src.db import SessionLocal, Base, engine
from src.models.entities import (
    Applicant, Application, Document, ExtractedField, 
    Score, FraudFlag, ReviewDecision, AuditRecord, RoutingRule
)
from datetime import datetime, timedelta

def seed_database():
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    # Clear existing data
    db.query(AuditRecord).delete()
    db.query(ReviewDecision).delete()
    db.query(FraudFlag).delete()
    db.query(Score).delete()
    db.query(ExtractedField).delete()
    db.query(Document).delete()
    db.query(Application).delete()
    db.query(Applicant).delete()
    db.query(RoutingRule).delete()
    db.commit()

    print("Seeding Applicants...")
    app1 = Applicant(
        id="app-ngo-01",
        applicant_type="NGO",
        name="GreenEarth Bio Restorations Trust",
        contact_email="contact@greenearth.org",
        contact_phone="+91 98401 23456",
        address="Ooty, Nilgiris, Tamil Nadu",
        bank_account_number="SBIN00049210088"
    )
    app2 = Applicant(
        id="app-ind-02",
        applicant_type="INDUSTRIAL_ORGANIZATION",
        name="Apex Chemicals & Fine Organics Ltd",
        contact_email="env@apexchem.in",
        contact_phone="+91 94440 98765",
        address="SIPCOT Industrial Complex, Cuddalore",
        bank_account_number="HDFC00012900012"
    )
    app3 = Applicant(
        id="app-stu-03",
        applicant_type="STARTUP",
        name="Solaris Bio-Energy Systems Pvt Ltd",
        contact_email="founder@solarisbio.com",
        contact_phone="+91 98840 55432",
        address="IIT Madras Research Park, Chennai",
        bank_account_number="ICIC00003410099"
    )
    db.add_all([app1, app2, app3])
    db.commit()

    print("Seeding Applications...")
    a1 = Application(
        id="APP-2026-ER-001",
        title="Western Ghats Shola Reforestation & Catchment Protection Project",
        applicant_id=app1.id,
        applicant_name=app1.name,
        applicant_type="NGO",
        scheme_type="ENVIRONMENTAL_RESTORATION_GRANT",
        status="IN_REVIEW",
        district="Nilgiris",
        requested_funding_amount=2500000.0,
        queue_type="NORMAL_REVIEW",
        assigned_reviewer_name="Dr. R. Sundaram",
        submitted_at=datetime.utcnow() - timedelta(days=2)
    )
    a2 = Application(
        id="APP-2026-EC-002",
        title="Zero Liquid Discharge (ZLD) Effluent Treatment Unit 4 Expansion",
        applicant_id=app2.id,
        applicant_name=app2.name,
        applicant_type="INDUSTRIAL_ORGANIZATION",
        scheme_type="ENVIRONMENTAL_CLEARANCE_REQUEST",
        status="ESCALATED",
        district="Cuddalore",
        requested_funding_amount=12500000.0,
        queue_type="SENIOR_COMMITTEE_REVIEW",
        assigned_reviewer_name="K. Meenakshi IAS",
        submitted_at=datetime.utcnow() - timedelta(days=1)
    )
    a3 = Application(
        id="APP-2026-DC-003",
        title="Coastal Mangrove Bioshield & Tidal Flood Mitigation System",
        applicant_id=app3.id,
        applicant_name=app3.name,
        applicant_type="STARTUP",
        scheme_type="DISTRICT_CLIMATE_ADAPTATION_FUNDING",
        status="APPROVED",
        district="Chennai",
        requested_funding_amount=4800000.0,
        queue_type="NORMAL_REVIEW",
        assigned_reviewer_name="Dr. R. Sundaram",
        submitted_at=datetime.utcnow() - timedelta(days=5),
        decided_at=datetime.utcnow() - timedelta(days=1)
    )
    db.add_all([a1, a2, a3])
    db.commit()

    print("Seeding Documents & Extracted Fields...")
    d1 = Document(
        id="doc-001",
        application_id=a1.id,
        name="Project_Proposal_Shola_Restoration.pdf",
        document_type="PROPOSAL",
        file_format="PDF",
        size_bytes=1048576,
        detected_language="ENGLISH",
        ocr_text="Detailed Project Proposal: Western Ghats Shola Reforestation and Watershed Protection targeting 250 hectares.",
        storage_path="minio://docs/APP-2026-ER-001/Project_Proposal_Shola_Restoration.pdf"
    )
    d2 = Document(
        id="doc-002",
        application_id=a2.id,
        name="EIA_Comprehensive_Report_Unit4.pdf",
        document_type="EIA_REPORT",
        file_format="PDF",
        size_bytes=4194304,
        detected_language="ENGLISH",
        ocr_text="Environmental Impact Assessment Report for ZLD Expansion at SIPCOT Cuddalore.",
        storage_path="minio://docs/APP-2026-EC-002/EIA_Comprehensive_Report_Unit4.pdf"
    )
    db.add_all([d1, d2])
    db.commit()

    print("Seeding Scores & Fraud Flags...")
    s1 = Score(
        application_id=a1.id,
        completeness_score=100.0,
        compliance_score=92.0,
        impact_score=95.0,
        risk_score=20.0,
        final_score=89.5,
        evidence=["Full project proposal uploaded", "Nilgiris watershed priority zone match", "High ecological restoration value"],
        reason_codes=["REASON_DOCS_COMPLETE", "REASON_SCHEME_ELIGIBLE", "REASON_HIGH_IMPACT"],
        confidence_level="HIGH"
    )
    s2 = Score(
        application_id=a2.id,
        completeness_score=95.0,
        compliance_score=80.0,
        impact_score=88.0,
        risk_score=65.0,
        final_score=78.0,
        evidence=["Requested funding exceeds ₹50L threshold", "Cross-document emission standard match verified"],
        reason_codes=["REASON_HIGH_FUNDING_PROPOSAL", "REASON_SENIOR_REVIEW_REQUIRED"],
        confidence_level="HIGH"
    )
    db.add_all([s1, s2])

    f1 = FraudFlag(
        application_id=a2.id,
        flag_type="DUPLICATE_BANK_ACCOUNTS",
        severity="HIGH",
        evidence_desc="Duplicate bank account sequence detected across high-value industrial grant submissions.",
        matched_value="HDFC00012900012",
        graph_relation="SAME_BANK_NODE (Neo4j Node #881)"
    )
    db.add(f1)

    print("Seeding Audit Trail...")
    r1 = AuditRecord(
        event_type="WORKFLOW_TRANSITION",
        application_id=a1.id,
        user_id=app1.id,
        user_role="APPLICANT",
        action="Application APP-2026-ER-001 submitted and auto-routed to NORMAL_REVIEW"
    )
    r2 = AuditRecord(
        event_type="HUMAN_OVERRIDE",
        application_id=a3.id,
        user_id="rev-01",
        user_role="SENIOR_REVIEWER",
        action="Human Reviewer approved Application APP-2026-DC-003 with rationale: Exceptional coastal resilience design."
    )
    db.add_all([r1, r2])

    db.commit()
    db.close()
    print("Database seeding completed successfully!")

if __name__ == "__main__":
    seed_database()
