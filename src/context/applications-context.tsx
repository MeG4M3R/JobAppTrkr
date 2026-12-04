import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { loadApplications, saveApplications } from '@/storage/applications-storage';
import { JobApplication } from '@/types/application';

type ApplicationsContextValue = {
  applications: JobApplication[];
  isLoaded: boolean;
  addApplication: (application: JobApplication) => Promise<void>;
  updateApplication: (application: JobApplication) => Promise<void>;
  removeApplication: (id: string) => Promise<void>;
};

const ApplicationsContext = createContext<ApplicationsContextValue | null>(null);

export function ApplicationsProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    loadApplications()
      .then((stored) => active && setApplications(stored))
      .catch(() => active && setApplications([]))
      .finally(() => active && setIsLoaded(true));
    return () => { active = false; };
  }, []);

  const persist = async (next: JobApplication[]) => {
    setApplications(next);
    await saveApplications(next);
  };

  return (
    <ApplicationsContext.Provider
      value={{
        applications,
        isLoaded,
        addApplication: async (application) => persist([application, ...applications]),
        updateApplication: async (application) =>
          persist(applications.map((item) => (item.id === application.id ? application : item))),
        removeApplication: async (id) =>
          persist(applications.filter((item) => item.id !== id)),
      }}
    >
      {children}
    </ApplicationsContext.Provider>
  );
}

export function useApplications() {
  const context = useContext(ApplicationsContext);
  if (!context) throw new Error('useApplications must be used inside ApplicationsProvider');
  return context;
}
