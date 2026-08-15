import "../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: "#fff",
          },
          headerShadowVisible: false, // Removes the bottom border on web/iOS
          headerTintColor: "#0f172a", // zinc-900
          headerTitleStyle: {
            fontWeight: "700",
          },
          contentStyle: { backgroundColor: "#fff" }
        }}
      >
        <Stack.Screen name="index" options={{ title: "AI Scanner", headerShown: false }} />
        <Stack.Screen name="camera" options={{ title: "Scan Document", presentation: "modal" }} />
        <Stack.Screen name="result" options={{ title: "Scan Results", headerBackTitle: "Back" }} />
      </Stack>
    </SafeAreaProvider>
  );
}
