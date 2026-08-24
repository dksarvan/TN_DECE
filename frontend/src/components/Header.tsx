import React from 'react';
import { useApp } from '../context/AppContext';
import { UserRole, Language } from '../types';
import { Leaf, Shield, Globe, Bot, UserCheck } from 'lucide-react';

export const Header: React.FC = () => {
  const { role, setRole, language, setLanguage, isCopilotOpen, setIsCopilotOpen, t } = useApp();

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRole(e.target.value as UserRole);
  };

  const handleLangChange = (lang: Language) => {
    setLanguage(lang);
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-emerald-100 px-4 lg:px-8 py-3 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Branding */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/30">
            <Leaf className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-slate-900 font-heading">
                {t('appTitle')}
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                <Shield className="w-3 h-3 text-emerald-600" /> Government Portal
              </span>
            </div>
            <p className="text-xs text-slate-600 font-medium">
              {t('subTitle')} • <span className="text-emerald-700 font-semibold">Govt of Tamil Nadu</span>
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center flex-wrap gap-3">
          {/* Persona Switcher Widget */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs shadow-sm">
            <UserCheck className="w-4 h-4 text-emerald-700" />
            <span className="text-slate-600 hidden md:inline font-medium">Active Persona:</span>
            <select
              value={role}
              onChange={handleRoleChange}
              className="bg-transparent text-emerald-900 font-bold focus:outline-none cursor-pointer"
            >
              <option value="APPLICANT" className="bg-white text-slate-900">👤 {t('roleApplicant')}</option>
              <option value="DISTRICT_ENVIRONMENTAL_OFFICER" className="bg-white text-slate-900">🏛️ {t('roleOfficer')}</option>
              <option value="SENIOR_REVIEWER" className="bg-white text-slate-900">⚖️ {t('roleSenior')}</option>
              <option value="DEPARTMENT_ADMINISTRATOR" className="bg-white text-slate-900">⚙️ {t('roleAdmin')}</option>
            </select>
          </div>

          {/* Multilingual Selector */}
          <div className="flex items-center rounded-lg bg-emerald-50 border border-emerald-200 p-0.5 text-xs shadow-sm">
            <Globe className="w-3.5 h-3.5 text-slate-500 ml-2 mr-1" />
            <button
              onClick={() => handleLangChange('en')}
              className={`px-2 py-1 rounded-md transition-all font-semibold ${language === 'en' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-emerald-800'}`}
            >
              EN
            </button>
            <button
              onClick={() => handleLangChange('ta')}
              className={`px-2 py-1 rounded-md transition-all font-semibold ${language === 'ta' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-emerald-800'}`}
            >
              தமிழ்
            </button>
            <button
              onClick={() => handleLangChange('hi')}
              className={`px-2 py-1 rounded-md transition-all font-semibold ${language === 'hi' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-emerald-800'}`}
            >
              हिंदी
            </button>
          </div>

          {/* AI Copilot Drawer Button */}
          <button
            onClick={() => setIsCopilotOpen(!isCopilotOpen)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-sm ${
              isCopilotOpen 
                ? 'bg-emerald-700 text-white border border-emerald-800 shadow-md' 
                : 'bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-600 shadow-sm'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span className="hidden sm:inline">{t('btnCopilot')}</span>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
