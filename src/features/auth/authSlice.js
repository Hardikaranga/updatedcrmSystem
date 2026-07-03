import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authApi } from "../../api/authApi";
import { tokenStorage } from "../../lib/tokenStorage";
import { decodeFakeJwt, isTokenExpired } from "../../lib/fakeJwt";

function userFromAccessToken(accessToken) {
  const decoded = decodeFakeJwt(accessToken);
  if (!decoded) return null;
  return { id: decoded.sub, email: decoded.email, role: decoded.role, name: decoded.name };
}

const existingAccessToken = tokenStorage.getAccessToken();
const bootstrappedUser =
  existingAccessToken && !isTokenExpired(existingAccessToken)
    ? userFromAccessToken(existingAccessToken)
    : null;

const initialState = {
  user: bootstrappedUser, // { id, name, email, role, avatar, ... }
  status: "idle", // idle | loading | succeeded | failed
  error: null,
  forgotPasswordStatus: "idle",
  forgotPasswordMessage: null,
  resetPasswordStatus: "idle",
  resetPasswordMessage: null,
  isBootstrapping: !!existingAccessToken, // true while we validate/hydrate the session on app load
};

export const login = createAsyncThunk("auth/login", async ({ email, password }, { rejectWithValue }) => {
  try {
    const data = await authApi.login({ email, password });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Login failed");
  }
});

export const bootstrapSession = createAsyncThunk(
  "auth/bootstrapSession",
  async (_, { rejectWithValue }) => {
    const accessToken = tokenStorage.getAccessToken();
    const refreshToken = tokenStorage.getRefreshToken();
    if (!accessToken || !refreshToken) {
      return rejectWithValue("No session");
    }
    try {
      let accessTok = accessToken;
      let refreshTok = refreshToken;
      if (isTokenExpired(accessTok)) {
        const refreshed = await authApi.refresh(refreshTok);
        accessTok = refreshed.accessToken;
        refreshTok = refreshed.refreshToken;
      }
      const basicUser = userFromAccessToken(accessTok);
      const fullUser = await authApi.me(basicUser.id);
      return { accessToken: accessTok, refreshToken: refreshTok, user: fullUser };
    } catch {
      return rejectWithValue("Session expired");
    }
  }
);

export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async (email, { rejectWithValue }) => {
    try {
      return await authApi.forgotPassword(email);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Something went wrong");
    }
  }
);

export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async ({ token, newPassword }, { rejectWithValue }) => {
    try {
      return await authApi.resetPassword(token, newPassword);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Could not reset password");
    }
  }
);

export const logout = createAsyncThunk("auth/logout", async () => {
  const refreshToken = tokenStorage.getRefreshToken();
  try {
    await authApi.logout(refreshToken);
  } finally {
    tokenStorage.clear();
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    resetForgotPasswordState: (state) => {
      state.forgotPasswordStatus = "idle";
      state.forgotPasswordMessage = null;
    },
    resetResetPasswordState: (state) => {
      state.resetPasswordStatus = "idle";
      state.resetPasswordMessage = null;
    },
    forceLogout: (state) => {
      state.user = null;
      state.status = "idle";
      tokenStorage.clear();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload.user;
        tokenStorage.setTokens(action.payload.accessToken, action.payload.refreshToken);
      })
      .addCase(login.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Login failed";
      })
      .addCase(bootstrapSession.pending, (state) => {
        state.isBootstrapping = true;
      })
      .addCase(bootstrapSession.fulfilled, (state, action) => {
        state.isBootstrapping = false;
        state.user = action.payload.user;
        tokenStorage.setTokens(action.payload.accessToken, action.payload.refreshToken);
      })
      .addCase(bootstrapSession.rejected, (state) => {
        state.isBootstrapping = false;
        state.user = null;
        tokenStorage.clear();
      })
      .addCase(forgotPassword.pending, (state) => {
        state.forgotPasswordStatus = "loading";
      })
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.forgotPasswordStatus = "succeeded";
        state.forgotPasswordMessage = action.payload.message;
        state.forgotPasswordDemoToken = action.payload.demoResetToken || null;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.forgotPasswordStatus = "failed";
        state.forgotPasswordMessage = action.payload;
      })
      .addCase(resetPassword.pending, (state) => {
        state.resetPasswordStatus = "loading";
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.resetPasswordStatus = "succeeded";
        state.resetPasswordMessage = action.payload.message;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.resetPasswordStatus = "failed";
        state.resetPasswordMessage = action.payload;
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.status = "idle";
      });
  },
});

export const { resetForgotPasswordState, resetResetPasswordState, forceLogout } = authSlice.actions;
export default authSlice.reducer;
