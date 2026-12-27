import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { TableData } from "@/utils/table-parser";

interface TableViewProps {
  data: TableData;
  colorScheme: "light" | "dark";
  theme: {
    text: string;
    border: string;
    inputBg: string;
    previewBg: string;
  };
}

const isDark = (colorScheme: "light" | "dark") => colorScheme === "dark";

const getHeaderBg = (colorScheme: "light" | "dark") =>
  isDark(colorScheme) ? "bg-zinc-800" : "bg-gray-100";
const getRowBg = (colorScheme: "light" | "dark", index: number) =>
  index % 2 === 0
    ? isDark(colorScheme)
      ? "bg-zinc-900/50"
      : "bg-gray-50"
    : "transparent";
const getBorderColor = (colorScheme: "light" | "dark") =>
  isDark(colorScheme) ? "border-zinc-700" : "border-gray-200";
const getTextColor = (theme: TableViewProps["theme"]) => theme.text;

/**
 * Calculate column widths - equal distribution by default
 * Can be extended to support proportional widths based on content
 */
function getColumnWidths(columnCount: number): number[] {
  // Equal width for all columns
  const width = 100 / columnCount;
  return Array(columnCount).fill(width);
}

export function TableView({ data, colorScheme, theme }: TableViewProps) {
  const { headers, rows } = data;
  const textColor = getTextColor(theme);
  const borderColor = getBorderColor(colorScheme);
  const columnCount = headers.length;

  if (!columnCount || !rows.length) return null;

  const columnWidths = getColumnWidths(columnCount);

  return (
    <View className="my-3 w-full overflow-hidden rounded-lg" style={{ borderWidth: 1, borderColor }}>
      {/* Table content - fixed width, no horizontal scroll */}
      <View className="w-full">
        {/* Header Row */}
        <View className="flex-row" style={{ borderBottomWidth: 1, borderBottomColor: borderColor }}>
          {headers.map((header, index) => (
            <View
              key={index}
              className={`px-3 py-2 font-semibold ${getHeaderBg(colorScheme)} ${index < columnCount - 1 ? 'border-r' : ''}`}
              style={{
                width: `${columnWidths[index]}%`,
                flexShrink: 1,
                minWidth: 0,
                borderRightWidth: index < columnCount - 1 ? 1 : 0,
                borderRightColor: borderColor,
              }}
            >
              <Text className={`${textColor} break-words`} numberOfLines={0}>{header}</Text>
            </View>
          ))}
        </View>

        {/* Data Rows */}
        {rows.map((row, rowIndex) => (
          <View
            key={rowIndex}
            className="flex-row"
            style={{ borderBottomWidth: rowIndex < rows.length - 1 ? 1 : 0, borderBottomColor: borderColor }}
          >
            {row.map((cell, cellIndex) => (
              <View
                key={cellIndex}
                className={`px-3 py-2 ${getRowBg(colorScheme, rowIndex)} ${cellIndex < columnCount - 1 ? 'border-r' : ''}`}
                style={{
                  width: `${columnWidths[cellIndex]}%`,
                  flexShrink: 1,
                  minWidth: 0,
                  borderRightWidth: cellIndex < columnCount - 1 ? 1 : 0,
                  borderRightColor: borderColor,
                }}
              >
                <Text className={`${textColor} break-words`} numberOfLines={0}>{cell}</Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}