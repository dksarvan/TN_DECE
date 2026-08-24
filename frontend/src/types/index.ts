export type UserRole = 
  | 'APPLICANT' 
  | 'DISTRICT_ENVIRONMENTAL_OFFICER' 
  | 'SENIOR_REVIEWER' 
  | 'DEPARTMENT_ADMINISTRATOR';

export type Language = 'en' | 'ta' | 'hi';

export type ApplicantType = 
  | 'CITIZEN'
  | 'NGO'
  | 'EDUCATIONAL_INSTITUTION'
  | 'CORPORATE'
  | 'STARTUP'
  | 'REAL_ESTATE_DEVELOPER'
  | 'INDUSTRIAL_ORGANIZATION'
  | 'INFRASTRUCTURE_AGENCY'
  | 'DISTRICT_ENVIRONMENTAL_OFFICER'
  | 'DISTRICT_ADMINISTRATION'
  | 'MSME'
  | 'UNIVERSITY_INCUBATOR'
  | 'PANCHAYAT_OFFICE';

export type SchemeType = 
  | 'ENVIRONMENTAL_RESTORATION_GRANT'
  | 'ENVIRONMENTAL_CLEARANCE_REQUEST'
  | 'DISTRICT_CLIMATE_ADAPTATION_FUNDING'
  | 'SUSTAINABILITY_STARTUP_GRANT'
  | 'ENVIRONMENTAL_POLLUTION_COMPLAINT';

export type ApplicationStatus = 
  | 'DRAFT'
  | 'SUBMITTED'
  | 'IN_REVIEW'
  | 'ESCALATED'
  | 'CLARIFICATION_REQUESTED'
  | 'APPROVED'
  | 'REJECTED';

export type DocumentType = 
  | 'PROPOSAL'
  | 'BUDGET'
  | 'CERTIFICATE'
  | 'REPORT'
  | 'EIA_REPORT'
  | 'LAND_DOCUMENT'
  | 'COMPLAINT_LETTER'
  | 'IMAGE_EVIDENCE'
  | 'STARTUP_CERTIFICATE'
  | 'BUSINESS_PLAN'
  | 'FINANCIAL_STATEMENT';

export type FileFormat = 'PDF' | 'DOCX' | 'XLSX' | 'JPG' | 'PNG';

export type DetectedLanguage = 'ENGLISH' | 'TAMIL' | 'HINDI';

export interface Applicant {
  id: string;
  applicant_type: ApplicantType;
  name: string;
  contact_email: string;
  contact_phone?: string;
  address?: string;
  bank_account_number?: string;
  created_at: string;
}

export interface DocumentFile {
  id: string;
  application_id: string;
  name: string;
  document_type: DocumentType;
  file_format: FileFormat;
  size_bytes: number;
  detected_language: DetectedLanguage;
  ocr_text?: string;
  uploaded_at: string;
  storage_path: string;
}

export interface ExtractedField {
  id: string;
  document_id: string;
  field_name: string;
  field_value: string;
  confidence: number;
  extracted_at: string;
}

export interface AISummaries {
  executive_summary: string;
  risk_summary: string;
  compliance_summary: string;
  environmental_impact_summary: string;
  generated_at: string;
}

export interface ValidationIssue {
  type: 'COMPLETENESS' | 'ELIGIBILITY' | 'CROSS_DOCUMENT';
  severity: 'WARNING' | 'ERROR';
  field_or_doc: string;
  message: string;
}

export interface ValidationResults {
  is_valid: boolean;
  completeness_passed: boolean;
  eligibility_passed: boolean;
  cross_document_passed: boolean;
  issues: ValidationIssue[];
}

export type ConfidenceLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface ApplicationScore {
  id: string;
  application_id: string;
  completeness_score: number;
  compliance_score: number;
  impact_score: number;
  risk_score: number;
  final_score: number;
  evidence: string[];
  reason_codes: string[];
  confidence_level: ConfidenceLevel;
  calculated_at: string;
}

export type FraudFlagType = 
  | 'DUPLICATE_APPLICANTS'
  | 'DUPLICATE_BANK_ACCOUNTS'
  | 'DUPLICATE_ADDRESSES'
  | 'SAME_DIRECTORS'
  | 'SIMILAR_PROPOSALS'
  | 'FORGED_DOCUMENTS'
  | 'REUSED_IMAGES';

export interface FraudFlag {
  id: string;
  application_id: string;
  flag_type: FraudFlagType;
  related_application_id?: string;
  related_application_title?: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  evidence: {
    description: string;
    matched_value?: string;
    similarity_score?: number;
    graph_relation?: string;
  };
  detected_at: string;
}

export type ReviewAction = 'APPROVE' | 'REJECT' | 'ESCALATE' | 'REQUEST_CLARIFICATION';

export interface ReviewDecision {
  id: string;
  application_id: string;
  reviewer_id: string;
  reviewer_name: string;
  action: ReviewAction;
  comments: string;
  ai_recommendation_snapshot: {
    final_score: number;
    risk_score: number;
    fraud_flags_count: number;
    recommended_action: string;
  };
  decided_at: string;
}

export type QueueType = 
  | 'NORMAL_REVIEW'
  | 'ESCALATION_REVIEW'
  | 'FRAUD_INVESTIGATION'
  | 'SENIOR_COMMITTEE_REVIEW';

export interface Application {
  id: string;
  title: string;
  applicant_id: string;
  applicant_name: string;
  applicant_type: ApplicantType;
  scheme_type: SchemeType;
  status: ApplicationStatus;
  district: string;
  requested_funding_amount: number;
  queue_type: QueueType;
  assigned_reviewer_id?: string;
  assigned_reviewer_name?: string;
  submitted_at?: string;
  decided_at?: string;
  created_at: string;
  retention_expires_at: string;
  documents: DocumentFile[];
  extracted_fields: ExtractedField[];
  summaries?: AISummaries;
  validation_results?: ValidationResults;
  score?: ApplicationScore;
  fraud_flags: FraudFlag[];
  decisions: ReviewDecision[];
  clarification_notes?: string[];
}

export type AuditEventType = 
  | 'UPLOAD'
  | 'VALIDATION'
  | 'AI_SCORING'
  | 'CONVERSATION'
  | 'WORKFLOW_TRANSITION'
  | 'HUMAN_OVERRIDE';

export interface AuditRecord {
  id: string;
  event_type: AuditEventType;
  application_id?: string;
  user_id: string;
  user_role: UserRole;
  action: string;
  model_version?: string;
  prompt_version?: string;
  metadata: Record<string, any>;
  created_at: string;
}

export interface CopilotMessage {
  id: string;
  sender: 'user' | 'copilot';
  text: string;
  timestamp: string;
  references?: string[];
  action_suggestion?: string;
}

export interface RoutingRule {
  id: string;
  name: string;
  scheme_type?: SchemeType;
  district?: string;
  min_funding_amount?: number;
  min_fraud_score?: number;
  target_queue: QueueType;
  priority: number;
  is_active: boolean;
}

export interface FeedbackItem {
  id: string;
  application_id: string;
  submitted_by_type: 'APPLICANT' | 'REVIEWER';
  feedback_type: 'REVIEW_EXPERIENCE' | 'PROCESS_FEEDBACK' | 'AI_USEFULNESS' | 'SCORE_USEFULNESS' | 'FALSE_POSITIVE';
  rating: number;
  comments: string;
  submitted_at: string;
}
