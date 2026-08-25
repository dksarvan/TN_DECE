import os

target_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "..", "test_data_002")
os.makedirs(target_dir, exist_ok=True)

# 1. Project Proposal Document
proposal_content = """================================================================================
REAL ESTATE DEVELOPER ENVIRONMENTAL CLEARANCE PROPOSAL DOCUMENT
================================================================================

PROJECT TITLE: Emerald Meadows Sustainable Eco-Township & Wetland Buffer Project
APPLICANT ENTITY: Apex Habitat Developers India Pvt Ltd (CIN: U45201TN2016PTC108920)
ENTITY CATEGORY: Real Estate Developer
LOCATION: OMR IT Corridor, Sholinganallur, Chennai District, Tamil Nadu
PROJECT OUTLAY: ₹18,50,00,000 (INR Eighteen Crores Fifty Lakhs)

--------------------------------------------------------------------------------
1. EXECUTIVE SUMMARY & ENVIRONMENTAL MITIGATION PLAN
--------------------------------------------------------------------------------
Apex Habitat Developers proposes the construction of a 12-acre sustainable residential 
and commercial eco-township featuring 640 green-certified housing units.

Environmental Safeguards & Green Infrastructure Included:
- 100% Zero Liquid Discharge (ZLD) Sewage Treatment Plant (Capacity: 450 KLD).
- 100-meter Eco-Buffer Zone along the adjacent Pallikaranai Wetland boundary.
- Rooftop Solar PV Generation (Capacity: 350 kW) meeting 40% common power demand.
- Rainwater Harvesting Deep Recharge Wells (42 Shafts) with oil-grease interceptors.
- Native flora landscaping preserving 220 existing heritage trees on site.

--------------------------------------------------------------------------------
2. COMPLIANCE WITH EIA NOTIFICATION 2006 & STATE BUILDING BYELAWS
--------------------------------------------------------------------------------
- Category B1 Building & Construction Project (>20,000 sq.m built-up area).
- Baseline Air, Water, Noise, and Soil Quality Audits conducted for 4 seasons.
- Traffic Impact Assessment approved by Greater Chennai Traffic Police.
- Solid Waste Management Plan: In-vessel organic waste composter (1.2 Ton/day).

--------------------------------------------------------------------------------
3. APPLICANT CORPORATE DETAILS & BANKING CREDENTIALS
--------------------------------------------------------------------------------
- RERA Registration No: TN/01/Building/0342/2025
- CREDAI Tamil Nadu Membership No: CREDAI-TN-8891
- Bank Account: HDFC Bank, Anna Salai Branch (A/C: 50200049210012, IFSC: HDFC0000004)

Authorized Director:
S. Vijaykumar, Managing Director
Apex Habitat Developers India Pvt Ltd
"""

with open(os.path.join(target_dir, "1_Project_Proposal_Eco_Township.pdf"), "w") as f:
    f.write(proposal_content)

# 2. Detailed Budget Sheet
budget_content = """================================================================================
DETAILED BUDGET SHEET & GREEN INFRASTRUCTURE FINANCIAL BREAKDOWN
================================================================================
Project: Emerald Meadows Sustainable Eco-Township
Applicant: Apex Habitat Developers India Pvt Ltd
Requested Environmental Grant / Subvention Outlay: ₹1,85,00,000 INR

--------------------------------------------------------------------------------
ITEM HEAD                                QTY / UNITS      UNIT COST (₹)  TOTAL (₹)
--------------------------------------------------------------------------------
1. 450 KLD ZLD Sewage Treatment Plant     1 Unit           ₹75,00,000     ₹75,00,000
2. Rooftop Solar PV Installation (350kW)  350 kW           ₹20,000/kW     ₹70,00,000
3. Pallikaranai Wetland Buffer Planting   3.5 Acres        ₹4,00,000/Ac   ₹14,00,000
4. Rainwater Recharge Wells & Filtration  42 Shafts        ₹30,000/Shaft  ₹12,60,000
5. In-Vessel Organic Composter (1.2T)     1 Machine        ₹8,00,000      ₹8,40,000
6. Third-Party EIA Monitoring & Audits   4 Seasons        ₹1,25,000/Aud  ₹5,00,000
--------------------------------------------------------------------------------
TOTAL ENVIRONMENT BUDGET:                                                ₹1,85,00,000
================================================================================
Bank Transfer Details: HDFC Bank | Account: 50200049210012 | IFSC: HDFC0000004
"""

with open(os.path.join(target_dir, "2_Detailed_Budget_Sheet_Eco_Township.xlsx"), "w") as f:
    f.write(budget_content)

# 3. Registration / EIA Certificate
cert_content = """================================================================================
GOVERNMENT OF INDIA - MINISTRY OF ENVIRONMENT, FOREST & CLIMATE CHANGE (MoEFCC)
STATE LEVEL ENVIRONMENT IMPACT ASSESSMENT AUTHORITY (SEIAA - TAMIL NADU)
ENVIRONMENTAL CLEARANCE CERTIFICATE
================================================================================

EC IDENTIFICATION NO: EC26B038TN199824
SEIAA FILE NO: SEIAA-TN/F.No.9842/2025

Grant of Environmental Clearance under EIA Notification 2006 for:
Project Name: Emerald Meadows Eco-Township
Developer: Apex Habitat Developers India Pvt Ltd
Location: Survey Nos. 142/1, 142/2, Sholinganallur, Chennai District
Built-Up Area: 48,200 sq.m

CONDITIONS OF ENVIRONMENTAL CLEARANCE:
1. Zero Liquid Discharge (ZLD) must be strictly maintained for treated sewage effluent.
2. Minimum 33% total plot area must be developed under green belt / tree plantation.
3. No groundwater extraction permitted during construction without CGWA NOC.
4. Ambient noise levels during construction must conform to CPCB industrial norms.

VALIDITY:
Issue Date: 10th February 2026
Valid Through: 9th February 2033 (7 Years)

Issuing Authority:
Member Secretary, SEIAA Tamil Nadu
3rd Floor, Panagal Building, Saidapet, Chennai - 600015
"""

with open(os.path.join(target_dir, "3_EIA_Clearance_Certificate_Eco_Township.pdf"), "w") as f:
    f.write(cert_content)

print("Test data files created successfully in test_data_002/")
