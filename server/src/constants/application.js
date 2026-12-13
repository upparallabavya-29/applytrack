export const APPLICATION_STATUSES = Object.freeze(['wishlist', 'applied', 'interview', 'offer', 'rejected']);

export const JOB_TYPES = Object.freeze(['full-time', 'part-time', 'internship', 'contract', 'freelance']);

export const RESPONDED_STATUSES = Object.freeze(['interview', 'offer', 'rejected']);

export const CLOSED_STATUSES = Object.freeze(['offer', 'rejected']);

export const SORT_OPTIONS = Object.freeze([
  '-createdAt',
  'createdAt',
  '-appliedDate',
  'appliedDate',
  'company',
  '-company',
  '-updatedAt',
]);

export const FIELD_LIMITS = Object.freeze({
  company: 100,
  role: 100,
  location: 100,
  jobUrl: 500,
  notes: 2000,
  salary: 100_000_000,
  statusHistory: 50,
});

export const ACTIVITY_WEEKS = 12;

export const PAGINATION = Object.freeze({ defaultLimit: 10, maxLimit: 50, maxPage: 100_000 });
