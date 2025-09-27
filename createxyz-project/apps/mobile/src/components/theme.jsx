import React, { createContext, useContext } from 'react';
import { useColorScheme } from 'react-native';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const theme = {
    isDark,
    colors: {
      // Base colors
      background: isDark ? "#0D0D0D" : "#F8F9FA",
      surface: isDark ? "#1A1A1A" : "#FFFFFF",
      surfaceElevated: isDark ? "#262626" : "#FFFFFF",
      
      // Text colors
      primary: isDark ? "#FFFFFF" : "#1A1A1A",
      secondary: isDark ? "#B0B0B0" : "#6B7280",
      tertiary: isDark ? "#808080" : "#9CA3AF",
      placeholder: isDark ? "#666666" : "#D1D5DB",
      
      // Brand colors for RJB TRANZ
      brand: {
        primary: "#2563EB", // Blue
        secondary: "#0EA5E9", // Light blue
        success: "#10B981", // Green
        warning: "#F59E0B", // Orange
        error: "#EF4444", // Red
      },
      
      // Exchange rate colors
      rateUp: "#10B981", // Green for positive changes
      rateDown: "#EF4444", // Red for negative changes
      rateNeutral: isDark ? "#808080" : "#6B7280",
      
      // Background gradients
      backgroundGradient: isDark
        ? ["#0D0D0D", "#1A1A1A"]
        : ["#F8F9FA", "#E5E7EB"],
      
      // Header colors
      headerBg: isDark ? "#1A1A1A" : "#FFFFFF",
      
      // Card colors
      cardBg: isDark ? "#1A1A1A" : "#FFFFFF",
      cardBorder: isDark ? "#333333" : "#E5E7EB",
      
      // Interactive elements
      border: isDark ? "#333333" : "#E5E7EB",
      inputBorder: isDark ? "#404040" : "#D1D5DB",
      searchBorder: isDark ? "#404040" : "#D1D5DB",
      buttonBg: "#2563EB",
      buttonDisabled: isDark ? "#3A3A3A" : "#9CA3AF",
      
      // Specific UI elements
      backButtonBg: isDark ? "#2A2A2A" : "#FFFFFF",
      backButtonBorder: isDark ? "#404040" : "#D1D5DB",
      divider: isDark ? "#333333" : "#E5E7EB",
      emptyStateBg: isDark ? "#2A2A2A" : "#F3F4F6",
      
      // Tab bar colors
      tabBarBg: isDark ? "#1A1A1A" : "#FFFFFF",
      tabBarBorder: isDark ? "#333333" : "#E5E7EB",
      tabBarActive: "#2563EB",
      tabBarInactive: isDark ? "#808080" : "#6B7280",
    }
  };

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};