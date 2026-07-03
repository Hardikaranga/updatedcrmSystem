// A tiny dummy JWT implementation used purely for demo purposes.
// It produces a real 3-part base64url token (header.payload.signature)
// so jwt-decode and normal JWT plumbing (expiry checks, refresh flow,
// axios interceptors) all work exactly like they would against a real API.
// The "signature" is not cryptographically verified anywhere - swap this
// module out for real backend-issued tokens when wiring up the API.

function base64url(input) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(input))))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function signFakeJwt(payload, expiresInSeconds) {
  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const body = { ...payload, iat: now, exp: now + expiresInSeconds };
  const signature = base64url({ demo: true, salt: Math.random().toString(36).slice(2) });
  return `${base64url(header)}.${base64url(body)}.${signature}`;
}

export function decodeFakeJwt(token) {
  try {
    const [, payload] = token.split(".");
    const json = decodeURIComponent(
      escape(atob(payload.replace(/-/g, "+").replace(/_/g, "/")))
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function isTokenExpired(token) {
  const decoded = decodeFakeJwt(token);
  if (!decoded?.exp) return true;
  return Date.now() / 1000 > decoded.exp;
}
