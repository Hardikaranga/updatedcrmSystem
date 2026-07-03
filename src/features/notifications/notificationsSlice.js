import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import notificationsSeed from "../../data/notifications.json";

const delay = (ms = 400) => new Promise((res) => setTimeout(res, ms));

export const fetchNotifications = createAsyncThunk("notifications/fetch", async () => {
  await delay();
  return notificationsSeed;
});

const notificationsSlice = createSlice({
  name: "notifications",
  initialState: {
    items: [],
    status: "idle",
  },
  reducers: {
    markAsRead: (state, action) => {
      const item = state.items.find((n) => n.id === action.payload);
      if (item) item.read = true;
    },
    markAllAsRead: (state) => {
      state.items.forEach((n) => (n.read = true));
    },
    removeNotification: (state, action) => {
      state.items = state.items.filter((n) => n.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      });
  },
});

export const { markAsRead, markAllAsRead, removeNotification } = notificationsSlice.actions;
export default notificationsSlice.reducer;
