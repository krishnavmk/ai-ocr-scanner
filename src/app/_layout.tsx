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
          headerTintColor: "#000",
          headerTitleStyle: {
            fontWeight: "bold",
          },
        }}
      >
        <Stack.Screen name="index" options={{ title: "AI OCR Scanner" }} />
        <Stack.Screen name="camera" options={{ title: "Scan Document", presentation: "modal" }} />
        <Stack.Screen name="result" options={{ title: "Scan Result" }} />
      </Stack>
    </SafeAreaProvider>
  );
}
