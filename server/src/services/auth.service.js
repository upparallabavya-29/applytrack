import { Application } from '../models/Application.js';
import { RevokedToken } from '../models/RevokedToken.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { signAccessToken } from '../utils/token.js';

const INVALID_CREDENTIALS = 'Incorrect email or password.';

let dummyHashPromise;
const getDummyHash = () => (dummyHashPromise ??= hashPassword('not-a-real-password-0'));

function buildSession(user, token = signAccessToken(user.id, user.tokenVersion)) {
  return { user: user.toJSON(), token };
}

export async function registerUser({ name, email, password }) {
  if (await User.exists({ email })) {
    throw new ApiError(409, 'An account with this email already exists.', {
      email: 'This email is already registered.',
    });
  }
  const user = new User({ name, email, passwordHash: await hashPassword(password) });
  const token = signAccessToken(user.id, user.tokenVersion);
  await user.save();
  return buildSession(user, token);
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    await verifyPassword(password, await getDummyHash());
    throw ApiError.unauthorized(INVALID_CREDENTIALS);
  }
  if (!(await verifyPassword(password, user.passwordHash))) {
    throw ApiError.unauthorized(INVALID_CREDENTIALS);
  }
  return buildSession(user);
}

async function requirePassword(userId, password, field) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw ApiError.unauthorized('Account not found. Please log in again.');
  if (!(await verifyPassword(password, user.passwordHash))) {
    throw ApiError.badRequest('Password is incorrect.', { [field]: 'This password is incorrect.' });
  }
  return user;
}

export async function updateProfile(user, { name }) {
  user.name = name;
  await user.save();
  return user.toJSON();
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await requirePassword(userId, currentPassword, 'currentPassword');
  user.passwordHash = await hashPassword(newPassword);
  user.tokenVersion += 1;
  await user.save();
  return buildSession(user);
}

export async function revokeToken({ jti, exp }) {
  if (!jti) return;
  await RevokedToken.updateOne({ jti }, { $setOnInsert: { expiresAt: new Date(exp * 1000) } }, { upsert: true });
}

export async function deleteAccount(userId, { password }) {
  const user = await requirePassword(userId, password, 'password');
  await Application.deleteMany({ user: user._id });
  await User.deleteOne({ _id: user._id });
}
