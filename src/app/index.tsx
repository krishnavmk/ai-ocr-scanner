import React from "react";
import { View, Text, Pressable } from "../tw";
import { useOCR } from "../hooks/useOCR";
import { useRouter } from "expo-router";
import { Camera, Image as ImageIcon } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function IndexScreen() {
  const { pickImage } = useOCR();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View 
      className="flex-1 bg-white items-center justify-center p-6 dark:bg-zinc-900" 
      style={{ paddingBottom: insets.bottom, paddingTop: insets.top }}
    >
      <View className="items-center mb-12">
        <View className="bg-blue-100 p-4 rounded-full mb-4 dark:bg-blue-900">
          <Camera size={48} color="#3B82F6" />
        </View>
        <Text className="text-3xl font-bold text-zinc-900 dark:text-white text-center">
          AI OCR Scanner
        </Text>
        <Text className="text-zinc-500 text-center mt-2 px-4 dark:text-zinc-400">
          Extract text and structured data from images instantly using advanced AI models.
        </Text>
      </View>

      <View className="w-full gap-4 max-w-sm">
        <Pressable
          onPress={() => router.push("/camera")}
          className="bg-blue-600 active:bg-blue-700 flex-row items-center justify-center py-4 rounded-xl shadow-sm"
        >
          <Camera size={24} color="#fff" />
          <Text className="text-white font-semibold text-lg ml-2">Take a Photo</Text>
        </Pressable>

        <Pressable
          onPress={pickImage}
          className="bg-zinc-100 active:bg-zinc-200 dark:bg-zinc-800 dark:active:bg-zinc-700 flex-row items-center justify-center py-4 rounded-xl border border-zinc-200 dark:border-zinc-700"
        >
          <ImageIcon size={24} color="#71717A" />
          <Text className="text-zinc-700 font-semibold text-lg ml-2 dark:text-zinc-300">
            Choose from Gallery
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
