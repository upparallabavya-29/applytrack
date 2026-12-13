import { parseJwtExpiresIn } from '../utils/jwtExpiresIn.js';

const REQUIRED_VARIABLES = ['MONGODB_URI', 'JWT_SECRET'];

const PASSWORD_PLACEHOLDER = /<[^<>]*password[^<>]*>/i;

export function describePasswordProblem(uri) {
  const afterScheme = uri.replace(/^mongodb(?:\+srv)?:\/\//, '');
  const beforeQuery = afterScheme.split('?')[0];
  const at = beforeQuery.lastIndexOf('@');
  if (at === -1) return null;
  const credentials = beforeQuery.slice(0, at);
  const colon = credentials.indexOf(':');
  if (colon === -1) return null;
  const password = credentials.slice(colon + 1);

  if (password.startsWith('<') && password.endsWith('>')) {
    return 'the password is still wrapped in the < and > of the Atlas placeholder; remove those two characters';
  }
  if (/[@:/?#[\]<>\s]/.test(password) || /%(?![0-9A-Fa-f]{2})/.test(password)) {
    return (
      'the password has characters that must be URL-encoded: ' +
      '@ as %40, : as %3A, / as %2F, ? as %3F, # as %23, % as %25, a space as %20, < as %3C, > as %3E'
    );
  }
  return null;
}

function toPositiveInteger(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function loadConfig(env) {
  const missing = REQUIRED_VARIABLES.filter((name) => !env[name]);
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}. ` +
        'Copy server/.env.example to server/.env and fill them in.',
    );
  }

  if (PASSWORD_PLACEHOLDER.test(env.MONGODB_URI)) {
    throw new Error(
      'MONGODB_URI still contains the password placeholder from MongoDB Atlas (such as <db_password>). ' +
        "Replace it in server/.env with the database user's password.",
    );
  }

  const passwordProblem = describePasswordProblem(env.MONGODB_URI);
  if (passwordProblem) {
    throw new Error(`MONGODB_URI cannot be used: ${passwordProblem}. Fix it in server/.env.`);
  }

  if (Buffer.byteLength(env.JWT_SECRET) < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long. Generate one as described in server/.env.example.');
  }

  const nodeEnv = env.NODE_ENV || 'development';

  return Object.freeze({
    nodeEnv,
    isProduction: nodeEnv === 'production',
    port: toPositiveInteger(env.PORT, 5000),
    mongoUri: env.MONGODB_URI,
    mongoDbName: env.MONGODB_DB_NAME || 'applytrack',
    jwtSecret: env.JWT_SECRET,
    jwtExpiresIn: parseJwtExpiresIn(env.JWT_EXPIRES_IN || '1d'),
    authRateLimitMax: toPositiveInteger(env.AUTH_RATE_LIMIT_MAX, 20),
  });
}
