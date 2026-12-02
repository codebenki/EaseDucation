import { Stack } from "expo-router";
import React from "react";

export const unstable_settings = {
  anchor: "chat",
};

export default function TabLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="chat" />
      <Stack.Screen name="thread/[id]" />
      <Stack.Screen name="quiz/[id]" />
      <Stack.Screen name="logout" />
      <Stack.Screen name="index" />
      <Stack.Screen name="explore" />
    </Stack>
  );
}
