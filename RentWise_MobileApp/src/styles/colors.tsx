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

    primarySoft: string;
    successSoft: string;
    warningSoft: string;
    errorSoft: string;
    overlay: string;

    dark: boolean;
}

export const lightTheme: ThemeColors = {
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

    primarySoft: "rgba(47, 128, 255, 0.10)",
    successSoft: "rgba(34, 197, 94, 0.12)",
    warningSoft: "rgba(245, 158, 11, 0.14)",
    errorSoft: "rgba(220, 38, 38, 0.10)",
    overlay: "rgba(15, 23, 42, 0.52)",

    dark: false,
};

export const darkTheme: ThemeColors = {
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

    primarySoft: "rgba(59, 130, 246, 0.16)",
    successSoft: "rgba(34, 197, 94, 0.16)",
    warningSoft: "rgba(251, 191, 36, 0.16)",
    errorSoft: "rgba(239, 68, 68, 0.16)",
    overlay: "rgba(2, 6, 23, 0.72)",

    dark: true,
};
