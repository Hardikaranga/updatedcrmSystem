import { createSlice } from "@reduxjs/toolkit";
import { getStoredTheme, setStoredTheme, applyTheme } from "../../lib/theme";

const initialTheme = getStoredTheme();

const uiSlice = createSlice({
  name: "ui",
  initialState: {
    sidebarCollapsed: false,
    mobileSidebarOpen: false,
    theme: initialTheme, // "light" | "dark" | "system"
    resolvedTheme: applyTheme(initialTheme), // "light" | "dark" — applied to <html> on load
  },
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setMobileSidebarOpen: (state, action) => {
      state.mobileSidebarOpen = action.payload;
    },
    setTheme: (state, action) => {
      state.theme = action.payload;
      state.resolvedTheme = applyTheme(action.payload);
      setStoredTheme(action.payload);
    },
    syncResolvedTheme: (state, action) => {
      state.resolvedTheme = action.payload;
    },
  },
});

export const { toggleSidebar, setMobileSidebarOpen, setTheme, syncResolvedTheme } = uiSlice.actions;
export default uiSlice.reducer;
