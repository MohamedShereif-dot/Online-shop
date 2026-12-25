export function parseJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
}

export function isTokenValid(token, nowMs = Date.now()) {
  const decoded = parseJwtPayload(token);
  if (!decoded) return false;
  if (typeof decoded.exp === 'number' && decoded.exp * 1000 <= nowMs) {
    return false;
  }
  return true;
}

export function getUserIdFromToken(token) {
  const decoded = parseJwtPayload(token);
  return decoded?.id || decoded?._id || null;
}
