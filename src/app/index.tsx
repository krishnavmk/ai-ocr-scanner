import React from "react";
import { View, Text, Pressable, ScrollView } from "../tw";
import { useOCR } from "../hooks/useOCR";
import { useRouter } from "expo-router";
import { Camera, Image as ImageIcon, History, FileText, ChevronRight } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useOCRStore } from "../store/useOCRStore";

export default function IndexScreen() {
  const { pickImage } = useOCR();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { history, setResult } = useOCRStore();

  const recentHistory = history.slice(0, 2);

  return (
    <ScrollView 
      className="flex-1 bg-zinc-50 dark:bg-zinc-950" 
      contentContainerStyle={{ paddingBottom: insets.bottom + 24, paddingTop: insets.top }}
    >
      <View className="px-6 pt-12 pb-8">
        <View className="w-16 h-16 bg-blue-600/10 rounded-2xl items-center justify-center mb-6">
          <Camera size={32} color="#2563EB" />
        </View>
        <Text className="text-4xl font-extrabold text-zinc-900 dark:text-white tracking-tight mb-3">
          Intelligent Document Scanner
        </Text>
        <Text className="text-lg text-zinc-500 dark:text-zinc-400 font-medium">
          Extract text and structured data from images instantly using advanced AI.
        </Text>
      </View>

      <View className="px-6 mb-8 w-full max-w-lg">
        <View className="flex-row gap-4 mb-4">
          <Pressable
            onPress={() => router.push("/camera")}
            className="flex-1 bg-blue-600 active:bg-blue-700 py-6 rounded-3xl shadow-sm items-center justify-center"
          >
            <Camera size={32} color="#fff" />
            <Text className="text-white font-bold text-lg mt-3">Scan Camera</Text>
          </Pressable>

          <Pressable
            onPress={pickImage}
            className="flex-1 bg-white dark:bg-zinc-900 active:bg-zinc-50 dark:active:bg-zinc-800 py-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm items-center justify-center"
          >
            <ImageIcon size={32} color="#3F3F46" className="dark:text-zinc-400" />
            <Text className="text-zinc-700 dark:text-zinc-300 font-bold text-lg mt-3">Upload File</Text>
          </Pressable>
        </View>
        
        <Pressable
          onPress={() => router.push("/history" as any)}
          className="bg-white dark:bg-zinc-900 active:bg-zinc-50 dark:active:bg-zinc-800 flex-row items-center justify-between py-4 px-5 rounded-2xl border border-zinc-200 dark:border-zinc-800"
        >
          <View className="flex-row items-center">
            <History size={20} color="#71717A" />
            <Text className="text-zinc-700 dark:text-zinc-300 font-semibold text-base ml-3">
              View full scan history
            </Text>
          </View>
          <ChevronRight size={20} color="#D4D4D8" />
        </Pressable>
      </View>

      {recentHistory.length > 0 && (
        <View className="px-6 w-full max-w-lg">
          <Text className="text-lg font-bold text-zinc-900 dark:text-white mb-4">Recent Scans</Text>
          {recentHistory.map((item, index) => (
            <Pressable 
              key={item.id || index} 
              onPress={() => { setResult(item); router.push('/result'); }}
              className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 mb-3 shadow-sm flex-row items-center"
            >
              <View className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-xl mr-4">
                <FileText size={24} color="#3B82F6" />
              </View>
              <View className="flex-1">
                <Text className="text-zinc-900 dark:text-zinc-100 font-bold text-base mb-1">
                  {item.structuredData?.entries ? 'Milk Ledger' : (item.structuredData ? 'Structured Doc' : 'Text Scan')}
                </Text>
                <Text className="text-zinc-500 dark:text-zinc-400 text-sm" numberOfLines={1}>
                  {item.structuredData?.header?.date ? `Date: ${item.structuredData.header.date}` : (item.rawText ? item.rawText.trim() : 'No text content')}
                </Text>
              </View>
              <ChevronRight size={18} color="#D4D4D8" />
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
