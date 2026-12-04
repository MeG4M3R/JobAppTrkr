import { Status } from '@/constants/status';

export type JobApplication = {
  id: string;
  company: string;
  jobTitle: string;
  location: string;
  dateApplied: string;
  status: Status;
  salaryMin: string;
  salaryMax: string;
  interviewDate: string;
  offerAmount: string;
  contactEmail: string;
  notes: string;
};
