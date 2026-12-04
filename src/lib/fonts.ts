export const FONT_FAMILIES = [
  "Vazirmatn",
  "Mikhak",
  "Messiri",
  "Ario",
  "Alan",
] as const;

export type FontFamily = (typeof FONT_FAMILIES)[number];

export const DEFAULT_FONT_FAMILY: FontFamily = "Vazirmatn";
