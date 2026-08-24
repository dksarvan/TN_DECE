import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SchemeType, ApplicantType } from '../../types';
import { MockPlatformApi } from '../../services/mockApi';
import { 
  Upload, 
  CheckCircle2, 
  Save, 
  Send, 
  AlertCircle, 
  File, 
  Trash2,
  Building,
  DollarSign,
  MapPin,
  Sparkles
} from 'lucide-react';

export const ApplicationWizard: React.FC = () => {
  const { refreshApplications, setSelectedApplicationId, t } = useApp();

  const [schemeType, setSchemeType] = useState<SchemeType>('ENVIRONMENTAL_RESTORATION_GRANT');
  const [applicantType, setApplicantType] = useState<ApplicantType>('NGO');
  const [title, setTitle] = useState<string>('');
  const [district, setDistrict] = useState<string>('Nilgiris');
  const [fundingAmount, setFundingAmount] = useState<number>(2500000);

  const [files, setFiles] = useState<{ file: File; type: string }[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, docType: string) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      const ext = selectedFile.name.split('.').pop()?.toUpperCase();
      const allowed = ['PDF', 'DOCX', 'XLSX', 'JPG', 'PNG'];
      
      if (!ext || !allowed.includes(ext)) {
        setUploadError(`Invalid format .${ext}. Mandatory requirement FR-002 requires PDF, DOCX, XLSX, JPG, or PNG.`);
        return;
      }
      
      setUploadError(null);
      setFiles(prev => [...prev, { file: selectedFile, type: docType }]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSaveDraft = async () => {
    try {
      setIsSubmitting(true);
      const app = await MockPlatformApi.createDraftApplication(
        'app-user-001',
        schemeType,
        title || 'Untitled Draft Application',
        district,
        fundingAmount
      );
      
      for (const f of files) {
        await MockPlatformApi.uploadDocument(app.id, f.file, f.type);
      }

      await refreshApplications();
      setSuccessMessage(`Draft ${app.id} saved successfully! You can resume and submit later.`);
    } catch (err: any) {
      setUploadError(err.message || 'Failed to save draft');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) {
      setUploadError('Please provide an Application Title.');
      return;
    }
    if (files.length === 0) {
      setUploadError('Completeness Validation Error (FR-007): At least 1 mandatory supporting document must be attached.');
      return;
    }

    try {
      setIsSubmitting(true);
      setUploadError(null);

      const app = await MockPlatformApi.createDraftApplication(
        'app-user-001',
        schemeType,
        title,
        district,
        fundingAmount
      );

      for (const f of files) {
        await MockPlatformApi.uploadDocument(app.id, f.file, f.type);
      }

      const submittedApp = await MockPlatformApi.submitApplication(app.id);
      
      await refreshApplications();
      setSelectedApplicationId(submittedApp.id);
      setSuccessMessage(`Application ${submittedApp.id} submitted successfully! Auto-routed to ${submittedApp.queue_type}. AI Evaluation Score: ${submittedApp.score?.final_score}/100.`);
    } catch (err: any) {
      setUploadError(err.message || 'Submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-emerald-600" /> Application Submission Wizard (FR-001, FR-002)
        </div>
        <h2 className="text-xl font-bold text-slate-900 font-heading">
          Submit Environmental & Climate Grant / Clearance Application
        </h2>
        <p className="text-xs text-slate-600 font-medium">
          Select one of five scheme workflows, complete organization details, upload mandatory supporting documents (PDF, DOCX, XLSX, JPG, PNG), and submit for automated AI evaluation and reviewer routing.
        </p>
      </div>

      {/* Alerts */}
      {uploadError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
          <span>{uploadError}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Scheme Workflow Selection */}
        <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-bold">1</span>
            Select Scheme Type Workflow
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { id: 'ENVIRONMENTAL_RESTORATION_GRANT', name: 'Environmental Restoration Grant', desc: 'Restoration of forests, wetlands, and bio-shields' },
              { id: 'ENVIRONMENTAL_CLEARANCE_REQUEST', name: 'Environmental Clearance Request', desc: 'Industrial, real estate, & infrastructure projects' },
              { id: 'DISTRICT_CLIMATE_ADAPTATION_FUNDING', name: 'District Climate Adaptation Funding', desc: 'Local district climate resilience projects' },
              { id: 'SUSTAINABILITY_STARTUP_GRANT', name: 'Sustainability Startup Grant', desc: 'Green tech & eco-innovation incubators' },
              { id: 'ENVIRONMENTAL_POLLUTION_COMPLAINT', name: 'Environmental Pollution Complaint', desc: 'Citizen & NGO environmental grievance reporting' }
            ].map(s => (
              <label
                key={s.id}
                onClick={() => setSchemeType(s.id as SchemeType)}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between shadow-sm ${
                  schemeType === s.id
                    ? 'bg-emerald-600 border-emerald-700 text-white shadow-md'
                    : 'bg-white border-emerald-100 text-slate-700 hover:bg-emerald-50'
                }`}
              >
                <div className="space-y-1">
                  <div className={`text-xs font-bold ${schemeType === s.id ? 'text-white' : 'text-emerald-800'}`}>{s.name}</div>
                  <div className={`text-[11px] ${schemeType === s.id ? 'text-emerald-100' : 'text-slate-500'}`}>{s.desc}</div>
                </div>
                <input type="radio" name="scheme" checked={schemeType === s.id} onChange={() => {}} className="sr-only" />
              </label>
            ))}
          </div>
        </div>

        {/* Step 2: Application Details */}
        <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-bold">2</span>
            Project & Applicant Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5 col-span-2">
              <label className="text-xs font-bold text-slate-700">Application Project Title *</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Western Ghats Shola Reforestation & Catchment Protection Project"
                className="w-full p-3 rounded-xl glass-input text-xs border-emerald-200"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-emerald-600" /> Applicant Entity Category
              </label>
              <select
                value={applicantType}
                onChange={e => setApplicantType(e.target.value as ApplicantType)}
                className="w-full p-3 rounded-xl glass-input text-xs border-emerald-200"
              >
                <option value="NGO">NGO / Non-Profit Trust</option>
                <option value="STARTUP">Green Startup (DPIIT Registered)</option>
                <option value="INDUSTRIAL_ORGANIZATION">Industrial Enterprise</option>
                <option value="REAL_ESTATE_DEVELOPER">Real Estate Developer</option>
                <option value="CITIZEN">Individual Citizen / Resident</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-teal-600" /> District Location
              </label>
              <select
                value={district}
                onChange={e => setDistrict(e.target.value)}
                className="w-full p-3 rounded-xl glass-input text-xs border-emerald-200"
              >
                <option value="Nilgiris">Nilgiris</option>
                <option value="Cuddalore">Cuddalore</option>
                <option value="Chennai">Chennai</option>
                <option value="Coimbatore">Coimbatore</option>
                <option value="Tiruppur">Tiruppur</option>
                <option value="Madurai">Madurai</option>
              </select>
            </div>

            <div className="space-y-1.5 col-span-2 md:col-span-1">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-amber-600" /> Requested Outlay / Funding Amount (₹ INR)
              </label>
              <input
                type="number"
                value={fundingAmount}
                onChange={e => setFundingAmount(Number(e.target.value))}
                className="w-full p-3 rounded-xl glass-input text-xs font-mono border-emerald-200"
              />
              <span className="text-[10px] text-slate-500 font-medium">
                Note: Amount &gt; ₹50,00,000 automatically triggers Senior Committee Review queue (FR-046).
              </span>
            </div>
          </div>
        </div>

        {/* Step 3: Document Uploads */}
        <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-bold">3</span>
            Supporting Document Upload (FR-002)
          </h3>
          <p className="text-xs text-slate-600 font-medium">
            Allowed Formats: <span className="text-emerald-700 font-bold">PDF, DOCX, XLSX, JPG, PNG</span>. OCR and field extraction will run automatically.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { type: 'PROPOSAL', label: '1. Project Proposal Document' },
              { type: 'BUDGET', label: '2. Detailed Budget Sheet' },
              { type: 'CERTIFICATE', label: '3. Registration / EIA Certificate' }
            ].map(docSlot => (
              <div key={docSlot.type} className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 text-center space-y-2">
                <div className="text-xs font-bold text-slate-800">{docSlot.label}</div>
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer transition-colors shadow-sm">
                  <Upload className="w-3.5 h-3.5" /> Choose File
                  <input type="file" onChange={e => handleFileUpload(e, docSlot.type)} className="sr-only" />
                </label>
              </div>
            ))}
          </div>

          {/* Attached Files List */}
          {files.length > 0 && (
            <div className="space-y-2 pt-2">
              <div className="text-xs font-bold text-slate-800">Attached Documents ({files.length}):</div>
              <div className="space-y-1.5">
                {files.map((f, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-emerald-200 text-xs shadow-sm">
                    <div className="flex items-center gap-2">
                      <File className="w-4 h-4 text-emerald-600" />
                      <span className="font-bold text-slate-900">{f.file.name}</span>
                      <span className="text-[10px] text-slate-500 font-medium">({f.type} • {(f.file.size / 1024).toFixed(1)} KB)</span>
                    </div>
                    <button type="button" onClick={() => removeFile(idx)} className="text-slate-400 hover:text-rose-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Step 4: Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={isSubmitting}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-300 transition-colors"
          >
            <Save className="w-4 h-4" /> {t('btnSaveDraft')}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/30 transition-all"
          >
            <Send className="w-4 h-4" /> {isSubmitting ? 'Processing AI Evaluation...' : t('btnSubmit')}
          </button>
        </div>
      </form>
    </div>
  );
};
