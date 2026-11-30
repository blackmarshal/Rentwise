export const FontFamily = {
    thin: "Inter-Thin",
    thinItalic: "Inter-ThinItalic",

    extraLight: "Inter-ExtraLight",
    extraLightItalic: "Inter-ExtraLightItalic",

    light: "Inter-Light",
    lightItalic: "Inter-LightItalic",

    regular: "Inter-Regular",
    italic: "Inter-Italic",

    medium: "Inter-Medium",
    mediumItalic: "Inter-MediumItalic",

    semiBold: "Inter-SemiBold",
    semiBoldItalic: "Inter-SemiBoldItalic",

    bold: "Inter-Bold",
    boldItalic: "Inter-BoldItalic",

    extraBold: "Inter-ExtraBold",
    extraBoldItalic: "Inter-ExtraBoldItalic",

    black: "Inter-Black",
    blackItalic: "Inter-BlackItalic",

    displayThin: "InterDisplay-Thin",
    displayThinItalic: "InterDisplay-ThinItalic",

    displayExtraLight: "InterDisplay-ExtraLight",
    displayExtraLightItalic: "InterDisplay-ExtraLightItalic",

    displayLight: "InterDisplay-Light",
    displayLightItalic: "InterDisplay-LightItalic",

    displayRegular: "InterDisplay-Regular",
    displayItalic: "InterDisplay-Italic",

    displayMedium: "InterDisplay-Medium",
    displayMediumItalic: "InterDisplay-MediumItalic",

    displaySemiBold: "InterDisplay-SemiBold",
    displaySemiBoldItalic: "InterDisplay-SemiBoldItalic",

    displayBold: "InterDisplay-Bold",
    displayBoldItalic: "InterDisplay-BoldItalic",

    displayExtraBold: "InterDisplay-ExtraBold",
    displayExtraBoldItalic: "InterDisplay-ExtraBoldItalic",

    displayBlack: "InterDisplay-Black",
    displayBlackItalic: "InterDisplay-BlackItalic",
};

export const FontSize = {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 20,

    title: 24,
    heading: 28,
    display: 32,
    hero: 40,
};

export const FontWeight = {
    thin: "100" as const,
    extraLight: "200" as const,
    light: "300" as const,
    regular: "400" as const,
    medium: "500" as const,
    semiBold: "600" as const,
    bold: "700" as const,
    extraBold: "800" as const,
    black: "900" as const,
};

export const Typography = {
    hero: {
        fontFamily: FontFamily.displayBlack,
        fontSize: FontSize.hero,
        fontWeight: FontWeight.black,
        lineHeight: 50,
    },

    h1: {
        fontFamily: FontFamily.displayBold,
        fontSize: FontSize.display,
        fontWeight: FontWeight.bold,
        lineHeight: 40,
    },

    h2: {
        fontFamily: FontFamily.displaySemiBold,
        fontSize: FontSize.heading,
        fontWeight: FontWeight.semiBold,
        lineHeight: 34,
    },

    title: {
        fontFamily: FontFamily.semiBold,
        fontSize: FontSize.title,
        fontWeight: FontWeight.semiBold,
        lineHeight: 30,
    },

    subtitle: {
        fontFamily: FontFamily.medium,
        fontSize: FontSize.xl,
        fontWeight: FontWeight.medium,
        lineHeight: 26,
    },

    bodyLarge: {
        fontFamily: FontFamily.regular,
        fontSize: FontSize.lg,
        fontWeight: FontWeight.regular,
        lineHeight: 24,
    },

    body: {
        fontFamily: FontFamily.regular,
        fontSize: FontSize.md,
        fontWeight: FontWeight.regular,
        lineHeight: 22,
    },

    bodySmall: {
        fontFamily: FontFamily.regular,
        fontSize: FontSize.sm,
        fontWeight: FontWeight.regular,
        lineHeight: 18,
    },

    caption: {
        fontFamily: FontFamily.medium,
        fontSize: FontSize.xs,
        fontWeight: FontWeight.medium,
        lineHeight: 16,
    },

    button: {
        fontFamily: FontFamily.semiBold,
        fontSize: FontSize.lg,
        fontWeight: FontWeight.semiBold,
        lineHeight: 22,
    },

    buttonSmall: {
        fontFamily: FontFamily.medium,
        fontSize: FontSize.md,
        fontWeight: FontWeight.medium,
        lineHeight: 20,
    },

    input: {
        fontFamily: FontFamily.regular,
        fontSize: FontSize.md,
        fontWeight: FontWeight.regular,
        lineHeight: 20,
    },
};

export type FontFamilyType = typeof FontFamily;
export type FontSizeType = typeof FontSize;
export type FontWeightType = typeof FontWeight;
export type TypographyType = typeof Typography;