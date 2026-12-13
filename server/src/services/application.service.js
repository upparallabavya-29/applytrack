import {
  ACTIVITY_WEEKS,
  APPLICATION_STATUSES,
  CLOSED_STATUSES,
  RESPONDED_STATUSES,
} from '../constants/application.js';
import { Application } from '../models/Application.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex } from '../utils/escapeRegex.js';

const NOT_FOUND_MESSAGE = 'Application not found.';

const LIST_PROJECTION = '-statusHistory';

const COMPANY_COLLATION = Object.freeze({ locale: 'en', strength: 2 });

export async function listApplications(userId, { page, limit, status, search, sort }) {
  const filter = { user: userId };
  if (status) filter.status = status;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ company: pattern }, { role: pattern }, { location: pattern }];
  }

  const [field, direction] = sort.startsWith('-') ? [sort.slice(1), -1] : [sort, 1];
  const skip = (page - 1) * limit;

  let itemsQuery;
  if (field === 'appliedDate' && direction === 1) {
    itemsQuery = Application.aggregate([
      { $match: filter },
      { $addFields: { noAppliedDate: { $cond: [{ $eq: [{ $ifNull: ['$appliedDate', null] }, null] }, 1, 0] } } },
      { $sort: { noAppliedDate: 1, appliedDate: 1, _id: 1 } },
      { $skip: skip },
      { $limit: limit },
      { $project: { statusHistory: 0, noAppliedDate: 0 } },
    ]).then((documents) => documents.map((document) => Application.hydrate(document, { statusHistory: 0 })));
  } else {
    itemsQuery = Application.find(filter, LIST_PROJECTION).sort({ [field]: direction, _id: direction }).skip(skip).limit(limit);
    if (field === 'company') itemsQuery = itemsQuery.collation(COMPANY_COLLATION);
  }

  const [items, total] = await Promise.all([itemsQuery, Application.countDocuments(filter)]);

  return {
    items,
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function getApplication(userId, applicationId) {
  const application = await Application.findOne({ _id: applicationId, user: userId });
  if (!application) throw ApiError.notFound(NOT_FOUND_MESSAGE);
  return application;
}

export async function createApplication(userId, data) {
  return Application.create({ ...data, user: userId });
}

export async function updateApplication(userId, applicationId, changes) {
  const application = await getApplication(userId, applicationId);
  if (application.statusHistory.length === 0) {
    application.statusHistory.push({ status: application.status, changedAt: application.createdAt });
  }
  application.set(changes);
  return application.save();
}

export async function deleteApplication(userId, applicationId) {
  const result = await Application.deleteOne({ _id: applicationId, user: userId });
  if (result.deletedCount === 0) throw ApiError.notFound(NOT_FOUND_MESSAGE);
}

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;

function startOfWeek(date) {
  const daysSinceMonday = (date.getUTCDay() + 6) % 7;
  return new Date(date.getTime() - daysSinceMonday * DAY_MS);
}

async function getWeeklyActivity(userId, today) {
  const currentWeek = startOfWeek(today);
  const from = new Date(currentWeek.getTime() - (ACTIVITY_WEEKS - 1) * WEEK_MS);
  const to = new Date(currentWeek.getTime() + WEEK_MS);

  const rows = await Application.aggregate([
    { $match: { user: userId, status: { $ne: 'wishlist' }, appliedDate: { $gte: from, $lt: to } } },
    {
      $group: {
        _id: { $dateTrunc: { date: '$appliedDate', unit: 'week', startOfWeek: 'monday', timezone: 'UTC' } },
        count: { $sum: 1 },
      },
    },
  ]);
  const countByWeek = new Map(rows.map(({ _id, count }) => [_id.getTime(), count]));

  return Array.from({ length: ACTIVITY_WEEKS }, (_, index) => {
    const weekStart = new Date(from.getTime() + index * WEEK_MS);
    return { weekStart: weekStart.toISOString().slice(0, 10), count: countByWeek.get(weekStart.getTime()) ?? 0 };
  });
}

export async function getApplicationStats(userId, { today }) {
  const openFilter = { user: userId, status: { $nin: CLOSED_STATUSES } };

  const [statusCounts, overdueFollowUps, upcomingFollowUps, recentlyUpdated, weeklyActivity] = await Promise.all([
    Application.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.countDocuments({ ...openFilter, followUpDate: { $lt: today } }),
    Application.find({ ...openFilter, followUpDate: { $gte: today } }, LIST_PROJECTION)
      .sort({ followUpDate: 1 })
      .limit(5),
    Application.find({ user: userId }, LIST_PROJECTION).sort({ updatedAt: -1 }).limit(5),
    getWeeklyActivity(userId, today),
  ]);

  const byStatus = Object.fromEntries(APPLICATION_STATUSES.map((status) => [status, 0]));
  for (const { _id: status, count } of statusCounts) byStatus[status] = count;

  const total = Object.values(byStatus).reduce((sum, count) => sum + count, 0);
  const submitted = total - byStatus.wishlist;
  const responded = RESPONDED_STATUSES.reduce((sum, status) => sum + byStatus[status], 0);

  return {
    total,
    byStatus,
    active: byStatus.applied + byStatus.interview,
    responseRate: submitted > 0 ? Math.round((responded / submitted) * 100) : 0,
    overdueFollowUps,
    upcomingFollowUps,
    recentlyUpdated,
    weeklyActivity,
  };
}
