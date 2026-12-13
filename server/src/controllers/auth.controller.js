import {
  changePassword,
  deleteAccount,
  loginUser,
  registerUser,
  revokeToken,
  updateProfile,
} from '../services/auth.service.js';

export async function register(req, res) {
  const session = await registerUser(req.validatedBody);
  res.status(201).json({ data: session });
}

export async function login(req, res) {
  const session = await loginUser(req.validatedBody);
  res.json({ data: session });
}

export async function logout(req, res) {
  await revokeToken(req.tokenPayload);
  res.status(204).end();
}

export function getCurrentUser(req, res) {
  res.json({ data: { user: req.user.toJSON() } });
}

export async function updateCurrentUser(req, res) {
  res.json({ data: { user: await updateProfile(req.user, req.validatedBody) } });
}

export async function updatePassword(req, res) {
  res.json({ data: await changePassword(req.user._id, req.validatedBody) });
}

export async function deleteCurrentUser(req, res) {
  await deleteAccount(req.user._id, req.validatedBody);
  res.status(204).end();
}
