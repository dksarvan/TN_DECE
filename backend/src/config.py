import os
from pydantic_settings import BaseSettings

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "platform.db")

class Settings(BaseSettings):
    PROJECT_NAME: str = "Enterprise AI Application Processing & Evaluation Platform"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Database
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        f"sqlite:///{DB_PATH}"
    )
    
    # Routing & Threshold Defaults (FR-046)
    FRAUD_SCORE_ESCALATION_THRESHOLD: float = 70.0
    HIGH_FUNDING_THRESHOLD_INR: float = 5000000.0  # ₹50 Lakhs
    REVIEWER_TIMEOUT_HOURS_NORMAL: int = 48
    REVIEWER_TIMEOUT_HOURS_ESCALATED: int = 24
    RETENTION_YEARS: int = 7

    class Config:
        case_sensitive = True

settings = Settings()
