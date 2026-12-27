import { ColorScheme } from "@/types/chat";

const isDark = (colorScheme: ColorScheme) => colorScheme === "dark";

export const getCodeBlockBg = (colorScheme: ColorScheme) =>
  isDark(colorScheme) ? "bg-zinc-800" : "bg-gray-100";
export const getCodeBlockBorder = (colorScheme: ColorScheme) =>
  isDark(colorScheme) ? "border-zinc-700" : "border-gray-200";
export const getInlineCodeBg = (colorScheme: ColorScheme) =>
  isDark(colorScheme) ? "bg-zinc-800" : "bg-gray-100";
export const getBlockquoteBorder = (colorScheme: ColorScheme) =>
  isDark(colorScheme) ? "border-blue-400" : "border-blue-500";
export const getBlockquoteBg = (colorScheme: ColorScheme) =>
  isDark(colorScheme) ? "bg-blue-900/20" : "bg-blue-50";
export const getLinkColor = (colorScheme: ColorScheme) =>
  isDark(colorScheme) ? "text-blue-400" : "text-blue-600";
export const getHrColor = (colorScheme: ColorScheme) =>
  isDark(colorScheme) ? "border-zinc-700" : "border-gray-200";
