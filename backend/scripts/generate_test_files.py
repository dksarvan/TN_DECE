import os

target_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "..", "test_data_001")
os.makedirs(target_dir, exist_ok=True)

# 1. Project Proposal Document (PDF / Plain Document Text)
proposal_content = """================================================================================
NGO / NON-PROFIT TRUST PROJECT PROPOSAL DOCUMENT
================================================================================

PROJECT TITLE: Western Ghats Shola Reforestation & Catchment Protection Project
APPLICANT ENTITY: GreenEarth Bio Restorations Trust (Reg No: NGO-TN-2018-88492)
ENTITY CATEGORY: NGO / Non-Profit Trust
LOCATION: Nilgiris District, Western Ghats Region, Tamil Nadu
REQUESTED GRANT OUTLAY: ₹25,00,000 (INR Twenty-Five Lakhs)

--------------------------------------------------------------------------------
1. EXECUTIVE SUMMARY & ECOLOGICAL OBJECTIVES
--------------------------------------------------------------------------------
The Nilgiris Shola-Grassland ecosystem is one of the most biodiverse carbon sinks 
in southern India. Over recent decades, monoculture plantations and invasive alien 
wattle/eucalyptus species have severely degraded natural water catchment streams.

This 24-month restoration initiative will:
- Eradicate invasive wattle across 150 hectares of degraded catchment.
- Re-introduce 45 native Shola tree species (e.g. Syzygium calophyllifolium, Litsea).
- Construct 85 check-dams using natural stone to arrest soil erosion.
- Provide green livelihood employment for 120 indigenous Tribal Community members.

--------------------------------------------------------------------------------
2. PROJECT TIMELINE & IMPLEMENTATION PHASES
--------------------------------------------------------------------------------
Phase I (Months 1-6): Community mobilization, nursery setup (100,000 saplings), land prep.
Phase II (Months 7-18): Planting drive, soil moisture conservation, check-dam construction.
Phase III (Months 19-24): Survival rate auditing (>85% target), community handover.

--------------------------------------------------------------------------------
3. APPLICANT CREDENTIALS & GOVERNANCE
--------------------------------------------------------------------------------
- NITI Aayog Darpan ID: TN/2018/0199482
- 12A & 80G Tax Exemption Certificates Valid Through 2030
- Audited Annual Turnover (FY 2024-25): ₹1.42 Crores
- Bank Account: State Bank of India, Ooty Branch (A/C: 38492010088, IFSC: SBIN0004921)

Authorized Signatory:
Dr. A. Ramachandran, Managing Trustee
GreenEarth Bio Restorations Trust
"""

with open(os.path.join(target_dir, "1_Project_Proposal_Shola_Restoration.pdf"), "w") as f:
    f.write(proposal_content)

# 2. Detailed Budget Sheet
budget_content = """================================================================================
DETAILED BUDGET SHEET & FINANCIAL BREAKDOWN
================================================================================
Project: Western Ghats Shola Reforestation Project
Applicant: GreenEarth Bio Restorations Trust
Total Funding Amount: ₹25,00,000 INR

--------------------------------------------------------------------------------
ITEM HEAD                                QTY / UNITS      UNIT COST (₹)  TOTAL (₹)
--------------------------------------------------------------------------------
1. Native Shola Sapling Raising          100,000 Units    ₹8.00          ₹8,00,000
2. Invasive Alien Species Removal        150 Hectares     ₹3,000/Ha      ₹4,50,000
3. Stone Check-Dam Construction          85 Dams          ₹4,000/Dam     ₹3,40,000
4. Tribal Community Labor Wages          120 Workers      ₹350/Day       ₹6,30,000
5. Soil Quality & Water Auditing         4 Seasons        ₹30,000/Audit  ₹1,20,000
6. Project Monitoring & Reporting        24 Months        ₹6,666/Month   ₹1,60,000
--------------------------------------------------------------------------------
TOTAL PROJECT BUDGET:                                                    ₹25,00,000
================================================================================
Bank Transfer Details: SBI Ooty Branch | Account: 38492010088 | IFSC: SBIN0004921
"""

with open(os.path.join(target_dir, "2_Detailed_Budget_Sheet_Shola_Restoration.xlsx"), "w") as f:
    f.write(budget_content)

# 3. Registration / EIA Certificate
cert_content = """================================================================================
GOVERNMENT OF TAMIL NADU - DEPARTMENT OF ENVIRONMENT & CLIMATE CHANGE
OFFICIAL REGISTRATION & ENVIRONMENTAL COMPLIANCE CERTIFICATE
================================================================================

CERTIFICATE NO: DECC/NGO-CERT/2026/NILGIRIS-0492

This is to certify that:
Entity Name: GreenEarth Bio Restorations Trust
Registration No: TRUST-TN-482/2018
Category: Registered Non-Governmental Organization (NGO)
NITI Aayog Darpan Reg: TN/2018/0199482

has fulfilled all preliminary Environmental Clearance & Compliance guidelines 
under the Tamil Nadu State Environmental Policy (TN-SEP 2024).

SCOPE OF PERMITTED ACTIVITIES:
- Ecological Reforestation & Native Species Seed Collection in Nilgiris Watershed.
- Soil Conservation & Non-Commercial Eco-Restoration.

VALIDITY:
Issued Date: 15th January 2026
Valid Through: 14th January 2031

Issuing Authority:
Directorate of Environment & Climate Change (DECC)
Government of Tamil Nadu, Chennai
"""

with open(os.path.join(target_dir, "3_NGO_Registration_EIA_Certificate.pdf"), "w") as f:
    f.write(cert_content)

print("Test data files created successfully in test_data_001/")
