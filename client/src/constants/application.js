export const APPLICATION_STATUSES = Object.freeze([
  { value: 'wishlist', label: 'Wishlist', description: 'Saved, not applied yet' },
  { value: 'applied', label: 'Applied', description: 'Waiting for a reply' },
  { value: 'interview', label: 'Interview', description: 'In the interview process' },
  { value: 'offer', label: 'Offer', description: 'Offer received' },
  { value: 'rejected', label: 'Rejected', description: 'Not selected' },
]);

export const STATUS_LABELS = Object.freeze(
  Object.fromEntries(APPLICATION_STATUSES.map(({ value, label }) => [value, label])),
);

export const JOB_TYPES = Object.freeze([
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'internship', label: 'Internship' },
  { value: 'contract', label: 'Contract' },
  { value: 'freelance', label: 'Freelance' },
]);

export const JOB_TYPE_LABELS = Object.freeze(
  Object.fromEntries(JOB_TYPES.map(({ value, label }) => [value, label])),
);

export const SORT_OPTIONS = Object.freeze([
  { value: '-createdAt', label: 'Newest first' },
  { value: 'createdAt', label: 'Oldest first' },
  { value: '-appliedDate', label: 'Applied date (latest)' },
  { value: 'appliedDate', label: 'Applied date (earliest)' },
  { value: 'company', label: 'Company A–Z' },
  { value: '-company', label: 'Company Z–A' },
  { value: '-updatedAt', label: 'Recently updated' },
]);

export const FIELD_LIMITS = Object.freeze({
  company: 100,
  role: 100,
  location: 100,
  jobUrl: 500,
  notes: 2000,
  salary: 100_000_000,
});

export const PAGE_SIZE = 10;

export const EMPTY_APPLICATION_FORM = Object.freeze({
  company: '',
  role: '',
  status: 'applied',
  jobType: 'full-time',
  location: '',
  salaryMin: '',
  salaryMax: '',
  appliedDate: '',
  followUpDate: '',
  jobUrl: '',
  notes: '',
});
