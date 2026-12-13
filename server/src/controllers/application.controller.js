import * as applicationService from '../services/application.service.js';
import { ApiError } from '../utils/ApiError.js';
import { parseListQuery, parseStatsQuery } from '../validators/application.validator.js';

export async function listApplications(req, res) {
  const { value: query, errors } = parseListQuery(req.query);
  if (!query) throw ApiError.badRequest('Invalid list parameters.', errors);

  const { items, meta } = await applicationService.listApplications(req.user._id, query);
  res.json({ data: items, meta });
}

export async function getStats(req, res) {
  const { value: query, errors } = parseStatsQuery(req.query);
  if (!query) throw ApiError.badRequest('Invalid stats parameters.', errors);
  res.json({ data: await applicationService.getApplicationStats(req.user._id, query) });
}

export async function getApplication(req, res) {
  res.json({ data: await applicationService.getApplication(req.user._id, req.params.id) });
}

export async function createApplication(req, res) {
  const application = await applicationService.createApplication(req.user._id, req.validatedBody);
  res.status(201).location(`/api/applications/${application.id}`).json({ data: application });
}

export async function updateApplication(req, res) {
  const application = await applicationService.updateApplication(
    req.user._id,
    req.params.id,
    req.validatedBody,
  );
  res.json({ data: application });
}

export async function deleteApplication(req, res) {
  await applicationService.deleteApplication(req.user._id, req.params.id);
  res.status(204).end();
}
