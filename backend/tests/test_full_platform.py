import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from src.main import app
from src.db import Base, engine, SessionLocal
from scripts.seed_data import seed_database

client = TestClient(app)

def test_full_platform_lifecycle():
    # 1. Seed Initial Data
    seed_database()

    # 2. Test Health Endpoint
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "UP"

    # 3. Test Create Draft Application
    draft_data = {
        "title": "Automated End-to-End Test Restoration Project",
        "applicant_type": "NGO",
        "applicant_name": "Test Environmental NGO",
        "scheme_type": "ENVIRONMENTAL_RESTORATION_GRANT",
        "district": "Nilgiris",
        "requested_funding_amount": "3000000.0"
    }
    resp = client.post("/api/v1/applications", data=draft_data)
    assert resp.status_code == 201
    app_id = resp.json()["id"]
    assert app_id.startswith("APP-2026-ENV")

    # 4. Upload Document
    files = {"file": ("Test_Proposal.pdf", b"Dummy PDF content for testing OCR.", "application/pdf")}
    doc_data = {"document_type": "PROPOSAL"}
    resp = client.post(f"/api/v1/applications/{app_id}/documents", files=files, data=doc_data)
    assert resp.status_code == 201
    assert resp.json()["status"] == "PROCESSING"

    # 5. Submit Application & Trigger AI Pipeline
    resp = client.post(f"/api/v1/applications/{app_id}/submit")
    assert resp.status_code == 200
    submit_res = resp.json()
    assert submit_res["status"] in ["IN_REVIEW", "ESCALATED"]
    assert submit_res["final_score"] > 0

    # 6. Retrieve Application Details
    resp = client.get(f"/api/v1/applications/{app_id}")
    assert resp.status_code == 200
    details = resp.json()
    assert len(details["documents"]) >= 1
    assert details["score"]["final_score"] > 0

    # 7. Submit Human Review Decision
    decision_data = {
        "reviewer_name": "Dr. R. Sundaram",
        "action": "APPROVE",
        "comments": "Verified in end-to-end automated integration dry run. Project passes all compliance standards."
    }
    resp = client.post(f"/api/v1/applications/{app_id}/decisions", data=decision_data)
    assert resp.status_code == 200
    assert resp.json()["status"] == "APPROVED"

    # 8. Check Audit Trail Log
    resp = client.get("/api/v1/audit-trail")
    assert resp.status_code == 200
    logs = resp.json()
    assert len(logs) >= 3

    print("ALL END-TO-END PLATFORM TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_full_platform_lifecycle()
