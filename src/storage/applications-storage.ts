import AsyncStorage from '@react-native-async-storage/async-storage';
import { JobApplication } from '@/types/application';

const STORAGE_KEY = 'job-applications-v1';

export async function loadApplications(): Promise<JobApplication[]> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  try {
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? (parsed as JobApplication[]) : [];
  } catch {
    return [];
  }
}

export async function saveApplications(applications: JobApplication[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}
