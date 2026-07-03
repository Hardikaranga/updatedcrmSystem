import usersSeed from "../data/users.json";
import candidatesSeed from "../data/candidates.json";
import jobsSeed from "../data/applications.json";
import { signFakeJwt } from "../lib/fakeJwt";

// Simulated server-side state (resets on page reload, like an in-memory demo DB)



const db = {
  users: usersSeed.map((u) => ({ ...u })),
  candidates: candidatesSeed.map((c) => ({ ...c })),
  jobs: jobsSeed.map((j) => ({ ...j })),
  resetTokens: new Map(),
  refreshTokens: new Map(),
};


const ACCESS_TOKEN_TTL = 15 * 60; // 15 minutes
const REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60; // 7 days

const delay = (ms = 500) => new Promise((res) => setTimeout(res, ms));

function sanitizeUser(user) {
  const { password, ...safe } = user;
  return safe;
}

function issueTokens(user) {
  const accessToken = signFakeJwt(
    { sub: user.id, email: user.email, role: user.role, name: user.name },
    ACCESS_TOKEN_TTL
  );
  const refreshToken = signFakeJwt({ sub: user.id, type: "refresh" }, REFRESH_TOKEN_TTL);
  db.refreshTokens.set(refreshToken, user.id);
  return { accessToken, refreshToken };
}

export const mockBackend = {
  async login({ email, password }) {
    await delay();
    const user = db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
    if (!user || user.password !== password) {
      const err = new Error("Invalid email or password");
      err.status = 401;
      throw err;
    }
    const tokens = issueTokens(user);
    return { user: sanitizeUser(user), ...tokens };
  },

  async refreshToken({ refreshToken }) {
    await delay(300);
    const userId = db.refreshTokens.get(refreshToken);
    if (!userId) {
      const err = new Error("Refresh token invalid or expired");
      err.status = 401;
      throw err;
    }
    const user = db.users.find((u) => u.id === userId);
    if (!user) {
      const err = new Error("User not found");
      err.status = 401;
      throw err;
    }
    db.refreshTokens.delete(refreshToken);
    const tokens = issueTokens(user);
    return { user: sanitizeUser(user), ...tokens };
  },

  async forgotPassword({ email }) {
    await delay(600);
    const user = db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
    // Always resolve success (don't leak whether an email exists)
    if (user) {
      const resetToken = Math.random().toString(36).slice(2) + Date.now().toString(36);
      db.resetTokens.set(resetToken, { email: user.email, expiresAt: Date.now() + 15 * 60 * 1000 });
      // In a real app this token would be emailed. For this demo we return it directly
      // so the Reset Password screen can be exercised end-to-end.
      return { message: "Reset instructions sent to your email.", demoResetToken: resetToken };
    }
    return { message: "If that email exists, reset instructions have been sent." };
  },

  async resetPassword({ token, newPassword }) {
    await delay(600);
    const entry = db.resetTokens.get(token);
    if (!entry || entry.expiresAt < Date.now()) {
      const err = new Error("This reset link is invalid or has expired.");
      err.status = 400;
      throw err;
    }
    const user = db.users.find((u) => u.email === entry.email);
    if (!user) {
      const err = new Error("User not found");
      err.status = 404;
      throw err;
    }
    user.password = newPassword;
    db.resetTokens.delete(token);
    return { message: "Password has been reset successfully." };
  },

  async logout({ refreshToken }) {
    await delay(200);
    if (refreshToken) db.refreshTokens.delete(refreshToken);
    return { message: "Logged out" };
  },

  async getMe({ userId }) {
    await delay(200);
    const user = db.users.find((u) => u.id === userId);
    if (!user) {
      const err = new Error("User not found");
      err.status = 404;
      throw err;
    }
    return sanitizeUser(user);
  },
  async getCandidates() {
  await delay(300);
  return db.candidates;
},
async getJobs() {
  await delay(300);
  return db.jobs;
},
};
