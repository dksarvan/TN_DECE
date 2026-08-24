import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserRole, Language, Application, AuditRecord } from '../types';
import { MockPlatformApi } from '../services/mockApi';
import { translations } from '../i18n/translations';

interface AppContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  applications: Application[];
  refreshApplications: () => Promise<void>;
  selectedApplicationId: string | null;
  setSelectedApplicationId: (id: string | null) => void;
  auditTrail: AuditRecord[];
  refreshAuditTrail: () => Promise<void>;
  isCopilotOpen: boolean;
  setIsCopilotOpen: (open: boolean) => void;
  t: (key: string) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole>('DISTRICT_ENVIRONMENTAL_OFFICER');
  const [language, setLanguage] = useState<Language>('en');
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedApplicationId, setSelectedApplicationId] = useState<string | null>('APP-2026-ER-001');
  const [auditTrail, setAuditTrail] = useState<AuditRecord[]>([]);
  const [isCopilotOpen, setIsCopilotOpen] = useState<boolean>(false);

  const refreshApplications = async () => {
    const apps = await MockPlatformApi.getApplications();
    setApplications(apps);
  };

  const refreshAuditTrail = async () => {
    const logs = await MockPlatformApi.getAuditTrail();
    setAuditTrail(logs);
  };

  useEffect(() => {
    refreshApplications();
    refreshAuditTrail();
  }, []);

  const t = (key: string): string => {
    return translations[language]?.[key] || translations['en']?.[key] || key;
  };

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        language,
        setLanguage,
        applications,
        refreshApplications,
        selectedApplicationId,
        setSelectedApplicationId,
        auditTrail,
        refreshAuditTrail,
        isCopilotOpen,
        setIsCopilotOpen,
        t
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
