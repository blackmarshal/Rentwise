export interface ThemeColors {
    primary: string;
    secondary: string;
    accent: string;

    background: string;
    surface: string;

    textPrimary: string;
    textSecondary: string;

    success: string;
    warning: string;
    error: string;

    border: string;
    disabled: string;

    white: string;
    transparent: string;

    dark: boolean;
}

export const lightTheme = {
    primary: "#2F80FF",
    secondary: "#37D6FF",
    accent: "#7CFF6B",

    background: "#F8FAFC",
    surface: "#FFFFFF",

    textPrimary: "#0F172A",
    textSecondary: "#64748B",

    success: "#22C55E",
    warning: "#F59E0B",
    error: "#DC2626",

    border: "#E2E8F0",
    disabled: "#CBD5E1",
    white: "#fff",
    transparent: "transparent",
    dark: false
};

export const darkTheme = {
    primary: "#3B82F6",
    secondary: "#22D3EE",
    accent: "#86EFAC",

    background: "#020617",
    surface: "#0F172A",

    textPrimary: "#F8FAFC",
    textSecondary: "#94A3B8",

    success: "#22C55E",
    warning: "#FBBF24",
    error: "#EF4444",

    border: "#1E293B",
    disabled: "#334155",
    white: "#fff",
    transparent: "transparent",
    dark: true
};