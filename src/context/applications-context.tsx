import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { loadApplications, saveApplications } from '@/storage/applications-storage';
import { JobApplication } from '@/types/application';

type ApplicationsContextValue = {
  applications: JobApplication[];
  isLoaded: boolean;
  storageError: string | null;
  addApplication: (application: JobApplication) => Promise<void>;
  updateApplication: (application: JobApplication) => Promise<void>;
  removeApplication: (id: string) => Promise<void>;
};

const ApplicationsContext = createContext<ApplicationsContextValue | null>(null);

function getStorageError(action: 'load' | 'save', error: unknown) {
  const detail = error instanceof Error ? error.message : 'Please try again.';
  return `Could not ${action} saved applications: ${detail}`;
}

export function ApplicationsProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadApplications()
      .then((stored) => {
        if (active) {
          setApplications(stored);
          setStorageError(null);
        }
      })
      .catch((error: unknown) => {
        if (active) setStorageError(getStorageError('load', error));
      })
      .finally(() => active && setIsLoaded(true));
    return () => { active = false; };
  }, []);

  const persist = async (next: JobApplication[]) => {
    try {
      await saveApplications(next);
      setApplications(next);
      setStorageError(null);
    } catch (error) {
      setStorageError(getStorageError('save', error));
      throw error;
    }
  };

  return (
    <ApplicationsContext.Provider
      value={{
        applications,
        isLoaded,
        storageError,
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
