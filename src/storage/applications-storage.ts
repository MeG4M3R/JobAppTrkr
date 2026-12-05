import AsyncStorage from '@react-native-async-storage/async-storage';
import { JobApplication } from '@/types/application';

const STORAGE_KEY = 'job-applications-v1';

export async function loadApplications(): Promise<JobApplication[]> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  if (!stored) return [];

  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed)) {
    throw new Error('Saved application data is not in the expected format.');
  }
  return parsed as JobApplication[];
}

export async function saveApplications(applications: JobApplication[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}
