const DURATION_PATTERN =
  /^\d+(\.\d+)?\s*(ms|msecs?|milliseconds?|s|secs?|seconds?|m|mins?|minutes?|h|hrs?|hours?|d|days?|w|weeks?|y|yrs?|years?)$/i;

export function parseJwtExpiresIn(raw) {
  const value = String(raw).trim();
  if (/^\d+$/.test(value) && Number(value) > 0) return Number(value);
  if (DURATION_PATTERN.test(value)) return value;
  throw new Error(`Invalid JWT_EXPIRES_IN "${raw}". Use seconds (e.g. 3600) or a duration such as 15m, 12h or 1d.`);
}
