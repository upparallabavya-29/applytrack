import { APPLICATION_STATUSES, SORT_OPTIONS } from '../constants/application.js';

const MAX_SEARCH_LENGTH = 100;
const MAX_PAGE = 100000;

const validStatuses = new Set(
  APPLICATION_STATUSES.map(({ value }) => value),
);
const validSorts = new Set(SORT_OPTIONS.map(({ value }) => value));

/**
 * Parse URLSearchParams into { search, status, sort, page } with validation.
 * Invalid values silently fall back to defaults without errors.
 *
 * @param {string} searchParams - The window.location.search string
 * @returns {{ search: string, status: string, sort: string, page: number }}
 */
export function parseFilters(searchParams) {
  const params = new URLSearchParams(searchParams || '');

  // search: max 100 chars, default ''
  let search = params.get('search') || '';
  if (search.length > MAX_SEARCH_LENGTH) {
    search = search.slice(0, MAX_SEARCH_LENGTH);
  }
  search = search.trim();

  // status: must be in APPLICATION_STATUSES or 'all', default 'all'
  let status = params.get('status') || 'all';
  if (!validStatuses.has(status) && status !== 'all') {
    status = 'all';
  }

  // sort: must be in SORT_OPTIONS, default '-createdAt'
  let sort = params.get('sort') || '-createdAt';
  if (!validSorts.has(sort)) {
    sort = '-createdAt';
  }

  // page: integer 1–100000, default 1
  let pageStr = params.get('page');
  let page = 1;
  if (pageStr !== null) {
    const pageNum = Number(pageStr);
    if (
      Number.isInteger(pageNum) &&
      pageNum >= 1 &&
      pageNum <= MAX_PAGE
    ) {
      page = pageNum;
    } else {
      page = 1;
    }
  }

  return { search, status, sort, page };
}

/**
 * Serialize filter object into a full path string.
 * - Returns "/applications" when all values are defaults.
 * - Returns "/applications?..." with non-default values only.
 * - Omits default values from the query string.
 *
 * @param {{ search: string, status: string, sort: string, page: number }} filters
 * @returns {string}
 */
export function serializeFilters({ search, status, sort, page }) {
  const defaults = { search: '', status: 'all', sort: '-createdAt', page: 1 };
  const isDefault =
    search === defaults.search &&
    status === defaults.status &&
    sort === defaults.sort &&
    page === defaults.page;

  if (isDefault) {
    return '/applications';
  }

  const searchParam = search ? `search=${encodeURIComponent(search)}` : '';
  const statusParam = status !== defaults.status ? `status=${status}` : '';
  const sortParam = sort !== defaults.sort ? `sort=${sort}` : '';
  const pageParam = page !== defaults.page ? `page=${page}` : '';

  const params = [searchParam, statusParam, sortParam, pageParam]
    .filter(Boolean)
    .join('&');

  return `/applications?${params}`;
}