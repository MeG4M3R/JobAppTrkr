import { z } from 'zod';
import { STATUSES } from '@/constants/status';

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function todayString() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export const applicationSchema = z
  .object({
    company: z.string().trim().min(1, 'Enter the company name'),
    jobTitle: z.string().trim().min(1, 'Enter the job title'),
    location: z.string().trim().min(1, 'Enter a city or Remote'),
    dateApplied: z
      .string()
      .min(1, 'Enter the date you applied')
      .regex(datePattern, 'Use the format YYYY-MM-DD'),
    status: z.enum(STATUSES),
    salaryMin: z.string().regex(/^\d*$/, 'Use numbers only, with no $ or commas'),
    salaryMax: z.string().regex(/^\d*$/, 'Use numbers only, with no $ or commas'),
    interviewDate: z
      .string()
      .refine((value) => value === '' || datePattern.test(value), 'Use the format YYYY-MM-DD'),
    offerAmount: z.string(),
    contactEmail: z
      .string()
      .refine(
        (value) => value === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        'Enter a valid email, or leave it empty'
      ),
    notes: z.string().max(500, 'Keep your notes to 500 characters or fewer'),
  })
  .refine((data) => data.dateApplied <= todayString(), {
    message: 'Choose today or an earlier date',
    path: ['dateApplied'],
  })
  .refine(
    (data) => data.salaryMin === '' || data.salaryMax === '' || Number(data.salaryMax) >= Number(data.salaryMin),
    { message: 'Maximum salary must be at least the minimum', path: ['salaryMax'] }
  )
  .refine((data) => data.status !== 'Interview' || data.interviewDate !== '', {
    message: 'Enter the interview date',
    path: ['interviewDate'],
  })
  .refine(
    (data) => data.interviewDate === '' || data.interviewDate >= data.dateApplied,
    { message: 'Interview date must be on or after the date applied', path: ['interviewDate'] }
  )
  .refine(
    (data) => data.status !== 'Offer' || (data.offerAmount !== '' && /^\d+$/.test(data.offerAmount)),
    { message: 'Enter a whole-number offer amount', path: ['offerAmount'] }
  )
  .refine((data) => data.status === 'Offer' || data.offerAmount === '', {
    message: 'Leave the offer amount empty unless status is Offer',
    path: ['offerAmount'],
  });

export type ApplicationFormValues = z.input<typeof applicationSchema>;
