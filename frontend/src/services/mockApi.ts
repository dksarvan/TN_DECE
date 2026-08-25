import { 
  Application, 
  Applicant, 
  DocumentFile, 
  ExtractedField, 
  AISummaries, 
  ValidationResults, 
  ApplicationScore, 
  FraudFlag, 
  ReviewDecision, 
  AuditRecord, 
  SchemeType, 
  QueueType, 
  UserRole,
  RoutingRule,
  FeedbackItem,
  CopilotMessage
} from '../types';

// Initial Mock Seed Data
const MOCK_APPLICANTS: Applicant[] = [
  {
    id: 'app-user-001',
    applicant_type: 'NGO',
    name: 'GreenEarth Bio Restorations Trust',
    contact_email: 'contact@greenearth.org',
    contact_phone: '+91 98401 23456',
    address: '42 Ecological Way, Nilgiris District, Tamil Nadu',
    bank_account_number: 'SBIN00049210088',
    created_at: new Date(Date.now() - 15 * 86400000).toISOString()
  },
  {
    id: 'app-user-002',
    applicant_type: 'INDUSTRIAL_ORGANIZATION',
    name: 'Apex Chemicals & Eco Infrastructure Ltd',
    contact_email: 'environment@apexchem.com',
    contact_phone: '+91 98840 98765',
    address: '88 Industrial Corridor, SIPCOT Cuddalore, Tamil Nadu',
    bank_account_number: 'HDFC00018277211',
    created_at: new Date(Date.now() - 30 * 86400000).toISOString()
  },
  {
    id: 'app-user-003',
    applicant_type: 'STARTUP',
    name: 'AquaPure BioTech Solutions Pvt Ltd',
    contact_email: 'founder@aquapurebio.io',
    contact_phone: '+91 97910 11223',
    address: 'TIDEL Park Module 402, Chennai, Tamil Nadu',
    bank_account_number: 'ICIC00099881122',
    created_at: new Date(Date.now() - 5 * 86400000).toISOString()
  }
];

let MOCK_APPLICATIONS: Application[] = [
  {
    id: 'APP-2026-ER-001',
    title: 'Western Ghats Bio-Shield & Shola Forest Restoration Initiative',
    applicant_id: 'app-user-001',
    applicant_name: 'GreenEarth Bio Restorations Trust',
    applicant_type: 'NGO',
    scheme_type: 'ENVIRONMENTAL_RESTORATION_GRANT',
    status: 'SUBMITTED',
    district: 'Nilgiris',
    requested_funding_amount: 3500000,
    queue_type: 'NORMAL_REVIEW',
    assigned_reviewer_id: 'officer-01',
    assigned_reviewer_name: 'Dr. R. Sundaram (District Env Officer)',
    submitted_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    retention_expires_at: new Date(Date.now() + 7 * 365 * 86400000).toISOString(),
    documents: [
      {
        id: 'doc-101',
        application_id: 'APP-2026-ER-001',
        name: 'Project_Proposal_Shola_Restoration.pdf',
        document_type: 'PROPOSAL',
        file_format: 'PDF',
        size_bytes: 4250000,
        detected_language: 'ENGLISH',
        ocr_text: 'Project Proposal: Restoration of 120 Hectares of degraded Shola Forest biome in upper Nilgiris catchment area. Beneficiary count: 4,500 indigenous tribal households.',
        uploaded_at: new Date(Date.now() - 4 * 86400000).toISOString(),
        storage_path: 'minio://docs/APP-2026-ER-001/Proposal.pdf'
      },
      {
        id: 'doc-102',
        application_id: 'APP-2026-ER-001',
        name: 'Detailed_Budget_Breakdown_FY26.xlsx',
        document_type: 'BUDGET',
        file_format: 'XLSX',
        size_bytes: 1120000,
        detected_language: 'ENGLISH',
        ocr_text: 'Requested Amount: Rs 35,00,000. Capital Expenditure: Rs 20,00,000. Operational Maintenance Cost: Rs 15,00,000.',
        uploaded_at: new Date(Date.now() - 4 * 86400000).toISOString(),
        storage_path: 'minio://docs/APP-2026-ER-001/Budget.xlsx'
      },
      {
        id: 'doc-103',
        application_id: 'APP-2026-ER-001',
        name: 'NGO_Registration_Certificate.pdf',
        document_type: 'CERTIFICATE',
        file_format: 'PDF',
        size_bytes: 890000,
        detected_language: 'ENGLISH',
        ocr_text: 'Trust Registration No: TN/NLG/2018/88921. Registered Org Name: GreenEarth Bio Restorations Trust. Date of Registration: 14-March-2018.',
        uploaded_at: new Date(Date.now() - 4 * 86400000).toISOString(),
        storage_path: 'minio://docs/APP-2026-ER-001/Cert.pdf'
      }
    ],
    extracted_fields: [
      { id: 'ex-1', document_id: 'doc-101', field_name: 'Project Name', field_value: 'Western Ghats Shola Restoration Initiative', confidence: 0.98, extracted_at: new Date().toISOString() },
      { id: 'ex-2', document_id: 'doc-101', field_name: 'Objective', field_value: 'Restore 120 Hectares of degraded Shola forest biome', confidence: 0.95, extracted_at: new Date().toISOString() },
      { id: 'ex-3', document_id: 'doc-101', field_name: 'Beneficiary Count', field_value: '4,500 Tribal Households', confidence: 0.92, extracted_at: new Date().toISOString() },
      { id: 'ex-4', document_id: 'doc-102', field_name: 'Requested Amount', field_value: 'Rs 35,00,000', confidence: 0.99, extracted_at: new Date().toISOString() },
      { id: 'ex-5', document_id: 'doc-102', field_name: 'Capital Cost', field_value: 'Rs 20,00,000', confidence: 0.96, extracted_at: new Date().toISOString() },
      { id: 'ex-6', document_id: 'doc-103', field_name: 'Organization Name', field_value: 'GreenEarth Bio Restorations Trust', confidence: 0.99, extracted_at: new Date().toISOString() },
      { id: 'ex-7', document_id: 'doc-103', field_name: 'Registration Number', field_value: 'TN/NLG/2018/88921', confidence: 0.97, extracted_at: new Date().toISOString() }
    ],
    summaries: {
      executive_summary: 'GreenEarth Bio Restorations Trust proposes a ₹35 Lakh restoration project across 120 hectares of degraded Shola forest in Nilgiris District. Project engages 4,500 tribal households over 24 months with eco-restoration species.',
      risk_summary: 'Low risk profile. High local community involvement mitigates land dispute risks. Monsoon planting dependency identified.',
      compliance_summary: 'Fully compliant with Tamil Nadu Forest Conservation Guidelines 2024 and NGO registration mandates. All mandatory certificates uploaded.',
      environmental_impact_summary: 'Expected outcome: 45,000 native Shola trees planted, 18% improvement in local soil moisture retention, and reduction in hill slope erosion.',
      generated_at: new Date(Date.now() - 2 * 86400000).toISOString()
    },
    validation_results: {
      is_valid: true,
      completeness_passed: true,
      eligibility_passed: true,
      cross_document_passed: true,
      issues: []
    },
    score: {
      id: 'sc-101',
      application_id: 'APP-2026-ER-001',
      completeness_score: 100,
      compliance_score: 95,
      impact_score: 92,
      risk_score: 18,
      final_score: 91.5,
      evidence: [
        'Mandatory documents (Proposal, Budget, Registration Cert) present and complete.',
        'Organization registration verified against Trust Database.',
        'High environmental impact score driven by 45,000 native tree planting target in vulnerable Nilgiris watershed.',
        'Low financial risk with itemized capital and operational cost breakdown.'
      ],
      reason_codes: ['REASON_COMPLETE_DOCS', 'REASON_VERIFIED_NGO', 'REASON_HIGH_BIO_IMPACT', 'REASON_LOW_FINANCIAL_RISK'],
      confidence_level: 'HIGH',
      calculated_at: new Date(Date.now() - 2 * 86400000).toISOString()
    },
    fraud_flags: [],
    decisions: []
  },
  {
    id: 'APP-2026-EC-002',
    title: 'Zero Liquid Discharge Expansion - Industrial Chemical Plant Unit 4',
    applicant_id: 'app-user-002',
    applicant_name: 'Apex Chemicals & Eco Infrastructure Ltd',
    applicant_type: 'INDUSTRIAL_ORGANIZATION',
    scheme_type: 'ENVIRONMENTAL_CLEARANCE_REQUEST',
    status: 'ESCALATED',
    district: 'Cuddalore',
    requested_funding_amount: 85000000,
    queue_type: 'SENIOR_COMMITTEE_REVIEW',
    assigned_reviewer_id: 'senior-01',
    assigned_reviewer_name: 'K. Meenakshi IAS (Senior Reviewer)',
    submitted_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 10 * 86400000).toISOString(),
    retention_expires_at: new Date(Date.now() + 7 * 365 * 86400000).toISOString(),
    documents: [
      {
        id: 'doc-201',
        application_id: 'APP-2026-EC-002',
        name: 'EIA_Comprehensive_Report_Unit4.pdf',
        document_type: 'EIA_REPORT',
        file_format: 'PDF',
        size_bytes: 18500000,
        detected_language: 'ENGLISH',
        ocr_text: 'Environmental Impact Assessment Report for ZLD Expansion at SIPCOT Cuddalore. Hazardous effluent treatment capacity: 500 KLD.',
        uploaded_at: new Date(Date.now() - 3 * 86400000).toISOString(),
        storage_path: 'minio://docs/APP-2026-EC-002/EIA.pdf'
      },
      {
        id: 'doc-202',
        application_id: 'APP-2026-EC-002',
        name: 'Land_Ownership_Survey_402.pdf',
        document_type: 'LAND_DOCUMENT',
        file_format: 'PDF',
        size_bytes: 2400000,
        detected_language: 'ENGLISH',
        ocr_text: 'Land Document Survey No: 402/A2. Extent: 14.5 Acres. Owner Name: Apex Chemicals Infrastructure.',
        uploaded_at: new Date(Date.now() - 3 * 86400000).toISOString(),
        storage_path: 'minio://docs/APP-2026-EC-002/Land.pdf'
      }
    ],
    extracted_fields: [
      { id: 'ex-201', document_id: 'doc-201', field_name: 'Project Name', field_value: 'Apex ZLD Expansion Unit 4', confidence: 0.96, extracted_at: new Date().toISOString() },
      { id: 'ex-202', document_id: 'doc-201', field_name: 'Risk Factors', field_value: 'Coastal aquifer proximity, Thermal discharge', confidence: 0.88, extracted_at: new Date().toISOString() },
      { id: 'ex-203', document_id: 'doc-202', field_name: 'Owner Name', field_value: 'Apex Chemicals Infrastructure', confidence: 0.94, extracted_at: new Date().toISOString() },
      { id: 'ex-204', document_id: 'doc-202', field_name: 'Survey Number', field_value: '402/A2', confidence: 0.97, extracted_at: new Date().toISOString() }
    ],
    summaries: {
      executive_summary: 'Apex Chemicals requests Environmental Clearance for expanding ZLD effluent treatment capacity by 500 KLD in Cuddalore SIPCOT industrial complex with project outlay of ₹8.5 Crore.',
      risk_summary: 'High Funding Proposal (₹8.5 Cr > ₹50L threshold). Coastal proximity requires strict thermal and chemical discharge monitoring.',
      compliance_summary: 'EIA submitted. Consent Certificate from State Pollution Control Board requires verification.',
      environmental_impact_summary: 'ZLD technology prevents direct marine outfall discharge, recovering 95% process water.',
      generated_at: new Date(Date.now() - 3 * 86400000).toISOString()
    },
    validation_results: {
      is_valid: true,
      completeness_passed: true,
      eligibility_passed: true,
      cross_document_passed: false,
      issues: [
        { type: 'CROSS_DOCUMENT', severity: 'WARNING', field_or_doc: 'Owner Name', message: 'Name mismatch: "Apex Chemicals & Eco Infrastructure Ltd" vs "Apex Chemicals Infrastructure"' }
      ]
    },
    score: {
      id: 'sc-202',
      application_id: 'APP-2026-EC-002',
      completeness_score: 95,
      compliance_score: 82,
      impact_score: 88,
      risk_score: 65,
      final_score: 76.5,
      evidence: [
        'High value project exceeding ₹50,00,000 threshold triggers Senior Committee Review.',
        'Minor cross-document organization name variance detected between application header and land survey deed.',
        'ZLD technology offers positive long-term groundwater impact.'
      ],
      reason_codes: ['REASON_HIGH_FUNDING_PROPOSAL', 'REASON_CROSS_DOC_NAME_VARIANCE', 'REASON_EIA_COMPLETE'],
      confidence_level: 'MEDIUM',
      calculated_at: new Date(Date.now() - 3 * 86400000).toISOString()
    },
    fraud_flags: [
      {
        id: 'ff-201',
        application_id: 'APP-2026-EC-002',
        flag_type: 'SAME_DIRECTORS',
        related_application_id: 'APP-2025-IND-889',
        related_application_title: 'Cuddalore Effluent Discharge Permit 2025',
        severity: 'MEDIUM',
        evidence: {
          description: 'Director Rajesh V. Ramachandran listed on both Apex Chemicals and Cuddalore Effluent Pipe Co.',
          graph_relation: 'SAME_DIRECTOR_LINK (Neo4j Graph Node #9021)'
        },
        detected_at: new Date(Date.now() - 3 * 86400000).toISOString()
      }
    ],
    decisions: []
  },
  {
    id: 'APP-2026-SG-003',
    title: 'MicroAlgae Carbon Sequestration & Bio-Polymer Cell Technology',
    applicant_id: 'app-user-003',
    applicant_name: 'AquaPure BioTech Solutions Pvt Ltd',
    applicant_type: 'STARTUP',
    scheme_type: 'SUSTAINABILITY_STARTUP_GRANT',
    status: 'IN_REVIEW',
    district: 'Chennai',
    requested_funding_amount: 4800000,
    queue_type: 'NORMAL_REVIEW',
    assigned_reviewer_id: 'officer-02',
    assigned_reviewer_name: 'P. Anandhan (District Env Officer)',
    submitted_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 4 * 86400000).toISOString(),
    retention_expires_at: new Date(Date.now() + 7 * 365 * 86400000).toISOString(),
    documents: [
      {
        id: 'doc-301',
        application_id: 'APP-2026-SG-003',
        name: 'DPIIT_Startup_Certificate.pdf',
        document_type: 'STARTUP_CERTIFICATE',
        file_format: 'PDF',
        size_bytes: 1200000,
        detected_language: 'ENGLISH',
        ocr_text: 'DPIIT Registration: DIPP99821. Entity: AquaPure BioTech Solutions. Date: 10-Jan-2024.',
        uploaded_at: new Date(Date.now() - 1 * 86400000).toISOString(),
        storage_path: 'minio://docs/APP-2026-SG-003/DPIIT.pdf'
      },
      {
        id: 'doc-302',
        application_id: 'APP-2026-SG-003',
        name: 'Business_Plan_Carbon_Algae.pdf',
        document_type: 'BUSINESS_PLAN',
        file_format: 'PDF',
        size_bytes: 5400000,
        detected_language: 'ENGLISH',
        ocr_text: 'Business Plan: Cultivating spirulina strains for capturing industrial CO2 emissions into bio-degradable packaging pellets.',
        uploaded_at: new Date(Date.now() - 1 * 86400000).toISOString(),
        storage_path: 'minio://docs/APP-2026-SG-003/BizPlan.pdf'
      }
    ],
    extracted_fields: [
      { id: 'ex-301', document_id: 'doc-301', field_name: 'Startup Name', field_value: 'AquaPure BioTech Solutions Pvt Ltd', confidence: 0.99, extracted_at: new Date().toISOString() },
      { id: 'ex-302', document_id: 'doc-301', field_name: 'Registration Number', field_value: 'DIPP99821', confidence: 0.98, extracted_at: new Date().toISOString() },
      { id: 'ex-303', document_id: 'doc-302', field_name: 'Product', field_value: 'MicroAlgae CO2 Bio-Polymer Pellets', confidence: 0.95, extracted_at: new Date().toISOString() },
      { id: 'ex-304', document_id: 'doc-302', field_name: 'Revenue Model', field_value: 'B2B Carbon Offset Credits + Packaging Sale', confidence: 0.91, extracted_at: new Date().toISOString() }
    ],
    summaries: {
      executive_summary: 'AquaPure BioTech seeks ₹48 Lakh startup grant to pilot a photo-bioreactor system capturing 50 Tons CO2 annually into bio-degradable polymers.',
      risk_summary: 'Technology scale-up risk from laboratory to commercial pilot photobioreactors.',
      compliance_summary: 'Verified DPIIT startup registration. Clean audit record.',
      environmental_impact_summary: 'Direct carbon sequestration + replacement of single-use plastic packaging.',
      generated_at: new Date(Date.now() - 1 * 86400000).toISOString()
    },
    validation_results: {
      is_valid: true,
      completeness_passed: true,
      eligibility_passed: true,
      cross_document_passed: true,
      issues: []
    },
    score: {
      id: 'sc-303',
      application_id: 'APP-2026-SG-003',
      completeness_score: 100,
      compliance_score: 98,
      impact_score: 94,
      risk_score: 22,
      final_score: 92.5,
      evidence: [
        'Valid DPIIT startup certificate.',
        'High climate innovation potential targeting direct industrial carbon capture.',
        'Well defined revenue model and pilot deployment roadmap.'
      ],
      reason_codes: ['REASON_DPIIT_VERIFIED', 'REASON_HIGH_INNOVATION', 'REASON_STRONG_IMPACT'],
      confidence_level: 'HIGH',
      calculated_at: new Date(Date.now() - 1 * 86400000).toISOString()
    },
    fraud_flags: [],
    decisions: []
  }
];

let MOCK_AUDIT_LOGS: AuditRecord[] = [
  {
    id: 'aud-001',
    event_type: 'UPLOAD',
    application_id: 'APP-2026-ER-001',
    user_id: 'app-user-001',
    user_role: 'APPLICANT',
    action: 'Uploaded mandatory file Project_Proposal_Shola_Restoration.pdf',
    model_version: 'N/A',
    prompt_version: 'N/A',
    metadata: { format: 'PDF', bytes: 4250000 },
    created_at: new Date(Date.now() - 4 * 86400000).toISOString()
  },
  {
    id: 'aud-002',
    event_type: 'VALIDATION',
    application_id: 'APP-2026-ER-001',
    user_id: 'system',
    user_role: 'DEPARTMENT_ADMINISTRATOR',
    action: 'Executed Completeness, Eligibility, & Cross-document Validation Pass',
    model_version: 'RuleEngine v2.4',
    prompt_version: 'ValRules_2026_v1',
    metadata: { is_valid: true, issues_count: 0 },
    created_at: new Date(Date.now() - 2 * 86400000).toISOString()
  },
  {
    id: 'aud-003',
    event_type: 'AI_SCORING',
    application_id: 'APP-2026-ER-001',
    user_id: 'system-ai',
    user_role: 'DEPARTMENT_ADMINISTRATOR',
    action: 'Calculated Final Score (91.5) with Evidence & Reason Codes',
    model_version: 'Phi-4-Eval-v1',
    prompt_version: 'EvalPrompt_v3.2',
    metadata: { final_score: 91.5, confidence: 'HIGH' },
    created_at: new Date(Date.now() - 2 * 86400000).toISOString()
  },
  {
    id: 'aud-004',
    event_type: 'WORKFLOW_TRANSITION',
    application_id: 'APP-2026-EC-002',
    user_id: 'system-router',
    user_role: 'DEPARTMENT_ADMINISTRATOR',
    action: 'Routed application to SENIOR_COMMITTEE_REVIEW queue (Funding ₹8.5Cr > ₹50L)',
    model_version: 'TemporalWorkflow v1.2',
    prompt_version: 'RoutingRules_v1',
    metadata: { from_queue: 'NORMAL', to_queue: 'SENIOR_COMMITTEE_REVIEW' },
    created_at: new Date(Date.now() - 3 * 86400000).toISOString()
  }
];

let MOCK_FEEDBACK: FeedbackItem[] = [];

let MOCK_ROUTING_RULES: RoutingRule[] = [
  { id: 'rr-1', name: 'High Value Proposals > ₹50 Lakhs', min_funding_amount: 5000000, target_queue: 'SENIOR_COMMITTEE_REVIEW', priority: 1, is_active: true },
  { id: 'rr-2', name: 'High Fraud Score Risk > 70', min_fraud_score: 70, target_queue: 'FRAUD_INVESTIGATION', priority: 2, is_active: true },
  { id: 'rr-3', name: 'Environmental Clearance Complex Projects', scheme_type: 'ENVIRONMENTAL_CLEARANCE_REQUEST', target_queue: 'ESCALATION_REVIEW', priority: 3, is_active: true }
];

// Mock API Class Implementation
export class MockPlatformApi {
  // Async API Operations
  static async getApplications(queueType?: QueueType): Promise<Application[]> {
    try {
      const url = queueType 
        ? `http://localhost:8000/api/v1/applications?queue_type=${queueType}`
        : `http://localhost:8000/api/v1/applications`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          // Merge API data into local applications
          return data.map((a: any) => ({
            id: a.id,
            title: a.title,
            applicant_id: a.applicant_id || 'app-user-001',
            applicant_name: a.applicant_name,
            applicant_type: a.applicant_type,
            scheme_type: a.scheme_type,
            status: a.status,
            district: a.district,
            requested_funding_amount: a.requested_funding_amount,
            queue_type: a.queue_type,
            submitted_at: a.submitted_at,
            created_at: a.created_at,
            retention_expires_at: a.retention_expires_at || new Date(Date.now() + 7 * 365 * 86400000).toISOString(),
            score: a.score,
            documents: [],
            extracted_fields: [],
            fraud_flags: [],
            decisions: []
          }));
        }
      }
    } catch (e) {
      console.warn("Backend API offline, falling back to browser memory:", e);
    }
    if (queueType) {
      if (queueType === 'NORMAL_REVIEW') {
        return MOCK_APPLICATIONS.filter(a => a.queue_type === 'NORMAL_REVIEW' || !a.queue_type);
      }
      return MOCK_APPLICATIONS.filter(a => a.queue_type === queueType);
    }
    return MOCK_APPLICATIONS;
  }

  static async getApplicationById(id: string): Promise<Application | undefined> {
    try {
      const res = await fetch(`http://localhost:8000/api/v1/applications/${id}`);
      if (res.ok) {
        const data = await res.json();
        return {
          id: data.id,
          title: data.title,
          applicant_id: 'app-user-001',
          applicant_name: data.applicant_name,
          applicant_type: data.applicant_type,
          scheme_type: data.scheme_type,
          status: data.status,
          district: data.district,
          requested_funding_amount: data.requested_funding_amount,
          queue_type: data.queue_type,
          submitted_at: data.submitted_at,
          created_at: new Date().toISOString(),
          retention_expires_at: new Date(Date.now() + 7 * 365 * 86400000).toISOString(),
          documents: (data.documents || []).map((d: any) => ({
            id: d.id,
            application_id: data.id,
            name: d.name,
            document_type: d.document_type || 'PROPOSAL',
            file_format: d.file_format || 'PDF',
            size_bytes: 10240,
            detected_language: 'ENGLISH',
            ocr_text: `Simulated OCR for ${d.name}`,
            uploaded_at: new Date().toISOString(),
            storage_path: `minio://docs/${data.id}/${d.name}`
          })),
          summaries: data.summaries,
          score: data.score,
          extracted_fields: [],
          fraud_flags: (data.fraud_flags || []).map((f: any) => ({
            id: f.id,
            application_id: data.id,
            flag_type: f.flag_type,
            severity: f.severity,
            evidence: { description: f.evidence_desc },
            detected_at: new Date().toISOString()
          })),
          decisions: (data.decisions || []).map((d: any) => ({
            id: d.id,
            application_id: data.id,
            reviewer_id: 'rev-01',
            reviewer_name: d.reviewer_name,
            action: d.action,
            comments: d.comments,
            decided_at: new Date().toISOString()
          }))
        };
      }
    } catch (e) {
      console.warn("Backend API offline for getApplicationById:", e);
    }
    return MOCK_APPLICATIONS.find(a => a.id === id);
  }

  static async createDraftApplication(applicant_id: string, scheme_type: SchemeType, title: string, district: string, requested_funding_amount: number): Promise<Application> {
    const applicant = MOCK_APPLICANTS.find(a => a.id === applicant_id) || MOCK_APPLICANTS[0];
    let createdApp: Application | null = null;

    try {
      const formData = new FormData();
      formData.append('title', title || `${scheme_type.replace(/_/g, ' ')} Application`);
      formData.append('applicant_type', applicant.applicant_type);
      formData.append('applicant_name', applicant.name);
      formData.append('scheme_type', scheme_type);
      formData.append('district', district || 'Nilgiris');
      formData.append('requested_funding_amount', (requested_funding_amount || 1000000).toString());

      const res = await fetch('http://localhost:8000/api/v1/applications', {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        const data = await res.json();
        createdApp = {
          id: data.id,
          title: data.title,
          applicant_id: applicant.id,
          applicant_name: applicant.name,
          applicant_type: applicant.applicant_type,
          scheme_type: scheme_type,
          status: data.status,
          district: district || 'Nilgiris',
          requested_funding_amount: requested_funding_amount || 1000000,
          queue_type: 'NORMAL_REVIEW',
          created_at: new Date().toISOString(),
          retention_expires_at: new Date(Date.now() + 7 * 365 * 86400000).toISOString(),
          documents: [],
          extracted_fields: [],
          fraud_flags: [],
          decisions: []
        };
      }
    } catch (e) {
      console.warn("Backend API offline during createDraftApplication, creating locally:", e);
    }

    if (!createdApp) {
      const newId = `APP-2026-${scheme_type.substring(0, 3)}-${Math.floor(100 + Math.random() * 900)}`;
      createdApp = {
        id: newId,
        title: title || `${scheme_type.replace(/_/g, ' ')} Application`,
        applicant_id: applicant.id,
        applicant_name: applicant.name,
        applicant_type: applicant.applicant_type,
        scheme_type: scheme_type,
        status: 'DRAFT',
        district: district || 'Nilgiris',
        requested_funding_amount: requested_funding_amount || 1000000,
        queue_type: 'NORMAL_REVIEW',
        created_at: new Date().toISOString(),
        retention_expires_at: new Date(Date.now() + 7 * 365 * 86400000).toISOString(),
        documents: [],
        extracted_fields: [],
        fraud_flags: [],
        decisions: []
      };
    }

    MOCK_APPLICATIONS.unshift(createdApp);
    this.addAuditRecord({
      event_type: 'WORKFLOW_TRANSITION',
      application_id: createdApp.id,
      user_id: applicant.id,
      user_role: 'APPLICANT',
      action: `Created Draft Application ${createdApp.id} for ${scheme_type}`,
      metadata: { status: 'DRAFT', scheme_type }
    });

    return createdApp;
  }

  static async uploadDocument(application_id: string, file: File, document_type: string): Promise<DocumentFile> {
    let app = MOCK_APPLICATIONS.find(a => a.id === application_id);
    const ext = file.name.split('.').pop()?.toUpperCase() || 'PDF';
    const allowed = ['PDF', 'DOCX', 'XLSX', 'JPG', 'PNG'];
    if (!allowed.includes(ext)) {
      throw new Error(`Unsupported file format: ${ext}. Supported formats are PDF, DOCX, XLSX, JPG, PNG.`);
    }

    let uploadedDoc: DocumentFile | null = null;

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('document_type', document_type || 'PROPOSAL');

      const res = await fetch(`http://localhost:8000/api/v1/applications/${application_id}/documents`, {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        const data = await res.json();
        uploadedDoc = {
          id: data.document_id,
          application_id: application_id,
          name: file.name,
          document_type: (document_type as any) || 'PROPOSAL',
          file_format: ext as any,
          size_bytes: file.size,
          detected_language: 'ENGLISH',
          ocr_text: `Extracted OCR text for ${file.name}`,
          uploaded_at: new Date().toISOString(),
          storage_path: `minio://docs/${application_id}/${file.name}`
        };
      }
    } catch (e) {
      console.warn("Backend API offline during uploadDocument, creating locally:", e);
    }

    if (!uploadedDoc) {
      const docId = `doc-${Date.now().toString().slice(-4)}`;
      uploadedDoc = {
        id: docId,
        application_id: application_id,
        name: file.name,
        document_type: (document_type as any) || 'PROPOSAL',
        file_format: ext as any,
        size_bytes: file.size,
        detected_language: 'ENGLISH',
        ocr_text: `Simulated OCR content for ${file.name}. Validated format ${ext}.`,
        uploaded_at: new Date().toISOString(),
        storage_path: `minio://docs/${application_id}/${file.name}`
      };
    }

    if (app) {
      app.documents.push(uploadedDoc);
      app.extracted_fields.push({
        id: `ex-${Date.now()}-1`,
        document_id: uploadedDoc.id,
        field_name: 'Extracted Title',
        field_value: file.name.replace(/\.[^/.]+$/, ""),
        confidence: 0.96,
        extracted_at: new Date().toISOString()
      });
    }

    this.addAuditRecord({
      event_type: 'UPLOAD',
      application_id: application_id,
      user_id: app?.applicant_id || 'app-user-001',
      user_role: 'APPLICANT',
      action: `Uploaded document ${file.name} (${ext})`,
      metadata: { file_name: file.name, file_format: ext, size_bytes: file.size }
    });

    return uploadedDoc;
  }

  static async submitApplication(id: string): Promise<Application> {
    let app = MOCK_APPLICATIONS.find(a => a.id === id);

    try {
      const res = await fetch(`http://localhost:8000/api/v1/applications/${id}/submit`, {
        method: 'POST'
      });

      if (res.ok) {
        const data = await res.json();
        if (app) {
          app.status = data.status;
          app.queue_type = data.queue_type;
          app.submitted_at = new Date().toISOString();
          if (data.final_score) {
            app.score = {
              id: `sc-${Date.now()}`,
              application_id: id,
              completeness_score: 95,
              compliance_score: 90,
              impact_score: 88,
              risk_score: app.requested_funding_amount > 5000000 ? 60 : 20,
              final_score: data.final_score,
              evidence: ['Mandatory documents uploaded and scored via API pipeline.'],
              reason_codes: ['REASON_AUTO_SUBMIT_VALIDATED'],
              confidence_level: 'HIGH',
              calculated_at: new Date().toISOString()
            };
          }
          return app;
        }
      }
    } catch (e) {
      console.warn("Backend API offline during submitApplication, processing locally:", e);
    }

    if (!app) throw new Error('Application not found');

    app.status = 'SUBMITTED';
    app.submitted_at = new Date().toISOString();
    if (app.requested_funding_amount > 5000000) {
      app.queue_type = 'SENIOR_COMMITTEE_REVIEW';
      app.status = 'ESCALATED';
    } else {
      app.queue_type = 'NORMAL_REVIEW';
      app.status = 'IN_REVIEW';
    }

    const finalScore = Number((85.0 + Math.random() * 8).toFixed(1));
    app.score = {
      id: `sc-${Date.now()}`,
      application_id: app.id,
      completeness_score: 95,
      compliance_score: 90,
      impact_score: 88,
      risk_score: app.requested_funding_amount > 5000000 ? 60 : 20,
      final_score: finalScore,
      evidence: ['Mandatory documents verified.', 'District environmental priorities matched.'],
      reason_codes: ['REASON_AUTO_SUBMIT_VALIDATED'],
      confidence_level: 'HIGH',
      calculated_at: new Date().toISOString()
    };

    this.addAuditRecord({
      event_type: 'WORKFLOW_TRANSITION',
      application_id: app.id,
      user_id: app.applicant_id,
      user_role: 'APPLICANT',
      action: `Submitted Application ${app.id}. Auto-routed to ${app.queue_type}`,
      metadata: { final_score: finalScore, queue_type: app.queue_type }
    });

    return app;
  }

  static async submitReviewDecision(application_id: string, reviewer_id: string, reviewer_name: string, action: 'APPROVE' | 'REJECT' | 'ESCALATE' | 'REQUEST_CLARIFICATION', comments: string): Promise<ReviewDecision> {
    let app = MOCK_APPLICATIONS.find(a => a.id === application_id);

    try {
      const formData = new FormData();
      formData.append('reviewer_name', reviewer_name);
      formData.append('action', action);
      formData.append('comments', comments);

      const res = await fetch(`http://localhost:8000/api/v1/applications/${application_id}/decisions`, {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        const data = await res.json();
        if (app) {
          app.status = data.status;
        }
      }
    } catch (e) {
      console.warn("Backend API offline during submitReviewDecision, processing locally:", e);
    }

    if (!app) throw new Error('Application not found');

    const decision: ReviewDecision = {
      id: `dec-${Date.now()}`,
      application_id: app.id,
      reviewer_id,
      reviewer_name,
      action,
      comments,
      ai_recommendation_snapshot: {
        final_score: app.score?.final_score || 80,
        risk_score: app.score?.risk_score || 25,
        fraud_flags_count: app.fraud_flags.length,
        recommended_action: app.score && app.score.final_score >= 80 ? 'APPROVE' : 'ESCALATE'
      },
      decided_at: new Date().toISOString()
    };

    app.decisions.push(decision);

    if (action === 'APPROVE') {
      app.status = 'APPROVED';
      app.decided_at = new Date().toISOString();
    } else if (action === 'REJECT') {
      app.status = 'REJECTED';
      app.decided_at = new Date().toISOString();
    } else if (action === 'ESCALATE') {
      app.status = 'ESCALATED';
      app.queue_type = 'SENIOR_COMMITTEE_REVIEW';
    } else if (action === 'REQUEST_CLARIFICATION') {
      app.status = 'CLARIFICATION_REQUESTED';
      if (!app.clarification_notes) app.clarification_notes = [];
      app.clarification_notes.push(comments);
    }

    this.addAuditRecord({
      event_type: 'HUMAN_OVERRIDE',
      application_id: app.id,
      user_id: reviewer_id,
      user_role: 'SENIOR_REVIEWER',
      action: `Human Reviewer executed decision: ${action} for Application ${app.id}`,
      metadata: { action, comments, ai_snapshot: decision.ai_recommendation_snapshot }
    });

    return decision;
  }

  // Audit Trails
  static async getAuditTrail(application_id?: string): Promise<AuditRecord[]> {
    if (application_id) {
      return MOCK_AUDIT_LOGS.filter(a => a.application_id === application_id);
    }
    return [...MOCK_AUDIT_LOGS];
  }

  static addAuditRecord(record: Omit<AuditRecord, 'id' | 'created_at'>): AuditRecord {
    const newRecord: AuditRecord = {
      ...record,
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      created_at: new Date().toISOString()
    };
    MOCK_AUDIT_LOGS.unshift(newRecord);
    return newRecord;
  }

  // Copilot Response Simulator
  static async queryCopilot(role: UserRole, userMessage: string, applicationId?: string): Promise<CopilotMessage> {
    let text = "";
    let references: string[] = [];

    const lower = userMessage.toLowerCase();

    if (role === 'APPLICANT') {
      if (lower.includes('document') || lower.includes('require')) {
        text = "Mandatory document checklist for Environmental Restoration Grants:\n1. Detailed Project Proposal (PDF)\n2. Financial Budget & Cost Breakdown (XLSX)\n3. NGO / Entity Registration Certificate (PDF)\n4. Land Use Permission (if applicable)";
        references = ["BRD Section 5: Mandatory Document Checklist"];
      } else if (lower.includes('track') || lower.includes('status')) {
        text = "Your active application 'Western Ghats Shola Restoration Initiative' (APP-2026-ER-001) is currently IN REVIEW under District Officer Dr. R. Sundaram. Current AI Evaluation Score: 91.5/100.";
        references = ["APP-2026-ER-001 Application Tracker"];
      } else {
        text = "Hello! I am your Applicant Copilot. I can assist you with scheme eligibility guidelines, required document checklists, and application status tracking.";
      }
    } else if (role === 'DISTRICT_ENVIRONMENTAL_OFFICER' || role === 'SENIOR_REVIEWER') {
      if (lower.includes('score') || lower.includes('why')) {
        text = "Score Analysis for APP-2026-ER-001 (Final Score 91.5/100):\n• Completeness: 100/100 (All mandatory uploads present)\n• Compliance: 95/100 (Verified trust registration)\n• Impact: 92/100 (45,000 native tree target in Nilgiris watershed)\n• Risk Score: 18/100 (Low risk profile)";
        references = ["Scoring Engine Output SC-101", "FR-008 Explainable Scoring"];
      } else if (lower.includes('similar') || lower.includes('case')) {
        text = "Discovered 2 semantically similar past proposals in Vector Knowledge Store:\n1. APP-2025-ER-042: Palani Hills Reforestation (Match: 89% similarity, APPROVED)\n2. APP-2024-ER-019: Anamalai Native Flora Restoration (Match: 84% similarity, APPROVED)";
        references = ["Qdrant Vector Store Collection: proposal_embeddings"];
      } else {
        text = "I am your Reviewer Copilot. I can analyze score breakdowns, extract evidence, discover similar past cases, and summarize document anomalies for you.";
      }
    } else {
      if (lower.includes('district') || lower.includes('reject')) {
        text = "Top Districts by Rejection Rate (FY 2025-26):\n1. Cuddalore: 28% rejection (Primary reason: EIA thermal discharge non-compliance)\n2. Tiruppur: 22% rejection (Primary reason: Incomplete ZLD effluent data)\n3. Ennore/Chennai: 18% rejection";
        references = ["Analytics Dashboard: District Metrics"];
      } else {
        text = "I am your Department Admin Copilot. Ask me operational queries such as 'Show top rejected districts', 'Check review queue bottlenecks', or 'Model override rate metrics'.";
      }
    }

    return {
      id: `msg-${Date.now()}`,
      sender: 'copilot',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      references
    };
  }

  // Admin Config & Feedback
  static async getRoutingRules(): Promise<RoutingRule[]> {
    return [...MOCK_ROUTING_RULES];
  }

  static async saveRoutingRule(rule: RoutingRule): Promise<RoutingRule> {
    const idx = MOCK_ROUTING_RULES.findIndex(r => r.id === rule.id);
    if (idx >= 0) {
      MOCK_ROUTING_RULES[idx] = rule;
    } else {
      MOCK_ROUTING_RULES.push(rule);
    }
    return rule;
  }

  static async submitFeedback(feedback: Omit<FeedbackItem, 'id' | 'submitted_at'>): Promise<FeedbackItem> {
    const item: FeedbackItem = {
      ...feedback,
      id: `fb-${Date.now()}`,
      submitted_at: new Date().toISOString()
    };
    MOCK_FEEDBACK.push(item);
    return item;
  }

  // Mock Government Integration Calls (FR-030-033, FR-045)
  static async invokeMockAdapter(adapterName: 'AADHAAR' | 'DIGILOCKER' | 'SMS' | 'SCHEME_PORTAL', payload: any) {
    await new Promise(resolve => setTimeout(resolve, 800)); // Simulate API network latency
    
    if (adapterName === 'AADHAAR') {
      return { status: 'SUCCESS', verified: true, mock_aadhaar_ref: 'XXXX-XXXX-9921', profile: { name: payload.name || 'Verified User', status: 'ACTIVE_KYC' } };
    } else if (adapterName === 'DIGILOCKER') {
      return { status: 'SUCCESS', verified: true, certificate_ref: 'DL-TN-2026-90021', documents_found: 3 };
    } else if (adapterName === 'SMS') {
      return { status: 'SUCCESS', message_id: 'SMS-MSG-99281', alert_sent_to: payload.phone || '+91 98401 23456' };
    } else {
      return { status: 'SUCCESS', scheme_rules_version: '2026.1', eligibility_status: 'ELIGIBLE_FOR_GRANT', max_funding_allowed: 5000000 };
    }
  }
}
