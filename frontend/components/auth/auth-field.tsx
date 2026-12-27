import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/constants/utils";
import { useColorScheme } from "@/hooks/use-color-scheme";
import React from "react";
import { View } from "react-native";

interface AuthFieldProps extends React.ComponentProps<typeof Input> {
  id: string;
  label: string;
  /** Rendered to the right of the input, e.g. a show-password button */
  trailing?: React.ReactNode;
}

export function AuthField({ id, label, trailing, ...inputProps }: AuthFieldProps) {
  const isDark = useColorScheme() === "dark";

  const input = (
    <Input
      id={id}
      placeholderTextColor={isDark ? "#71717a" : "#a1a1aa"}
      className={cn(
        trailing ? "flex-1 rounded-xl" : "rounded-xl",
        isDark
          ? "bg-zinc-800/80 text-white border-zinc-700"
          : "bg-zinc-100 text-zinc-900 border-zinc-200"
      )}
      {...inputProps}
    />
  );

  return (
    <View className="gap-1.5">
      <Label htmlFor={id} className={isDark ? "text-zinc-200" : "text-zinc-700"}>
        {label}
      </Label>
      {trailing ? (
        <View className="flex-row gap-2">
          {input}
          {trailing}
        </View>
      ) : (
        input
      )}
    </View>
  );
}
