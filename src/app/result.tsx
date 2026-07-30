import React, { useState } from "react";
import { View, Text, Pressable, ScrollView } from "../tw";
import { Image } from "../tw/image";
import { useOCRStore } from "../store/useOCRStore";
import { useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { Copy, AlertCircle, CheckCircle2, RotateCcw, XCircle } from "lucide-react-native";
import { ActivityIndicator, Modal } from "react-native";

export default function ResultScreen() {
  const { imageUri, isProcessing, result, error, reset } = useOCRStore();
  const [isImageModalVisible, setImageModalVisible] = useState(false);
  const router = useRouter();

  const handleCopy = async (text: string) => {
    await Clipboard.setStringAsync(text);
    alert("Copied to clipboard!");
  };

  const handleRetry = () => {
    reset();
    router.replace("/");
  };

  if (isProcessing) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-zinc-900">
        <ActivityIndicator size="large" color="#2563EB" />
        <Text className="mt-6 text-lg font-semibold text-zinc-800 dark:text-zinc-200">
          Analyzing Image...
        </Text>
        <Text className="text-zinc-500 mt-2 text-center px-8 dark:text-zinc-400">
          Extracting text and identifying structured data using AI
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-white p-6 dark:bg-zinc-900">
        <View className="mb-4">
          <AlertCircle size={48} color="#EF4444" />
        </View>
        <Text className="text-xl font-bold text-zinc-900 mb-2 dark:text-white">Processing Failed</Text>
        <Text className="text-zinc-500 text-center mb-8 dark:text-zinc-400">{error}</Text>
        <Pressable 
          onPress={handleRetry}
          className="bg-blue-600 flex-row items-center justify-center px-6 py-3 rounded-xl w-full max-w-sm"
        >
          <RotateCcw size={20} color="#fff" />
          <Text className="text-white font-semibold ml-2">Try Again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-zinc-50 dark:bg-zinc-900">
      <View className="w-full max-w-3xl mx-auto p-4 gap-6">
        
        {/* Original Image Snippet */}
        {imageUri && (
          <Pressable 
            onPress={() => setImageModalVisible(true)}
            className="bg-white rounded-2xl p-2 shadow-sm border border-zinc-100 dark:bg-zinc-800 dark:border-zinc-700"
          >
            <Image 
              source={{ uri: imageUri }} 
              className="w-full h-64 rounded-xl object-contain bg-zinc-50 dark:bg-zinc-900"
            />
            <View className="absolute top-4 right-4 bg-black/60 px-3 py-1 rounded-full flex-row items-center">
              <CheckCircle2 size={14} color="#4ADE80" />
              <Text className="text-white text-xs font-semibold ml-1">Processed</Text>
            </View>
          </Pressable>
        )}

        {/* Extracted Text */}
        <View className="bg-white rounded-2xl shadow-sm border border-zinc-100 overflow-hidden dark:bg-zinc-800 dark:border-zinc-700">
          <View className="bg-zinc-100 px-4 py-3 border-b border-zinc-200 flex-row justify-between items-center dark:bg-zinc-900 dark:border-zinc-700">
            <Text className="font-semibold text-zinc-800 dark:text-zinc-200">Raw Text</Text>
            <Pressable onPress={() => handleCopy(result?.rawText || "")} className="p-1">
              <Copy size={18} color="#71717A" />
            </Pressable>
          </View>
          <View className="p-4">
            <Text className="text-zinc-700 leading-relaxed dark:text-zinc-300">
              {result?.rawText || "No text could be extracted."}
            </Text>
          </View>
        </View>

        {/* Structured Data */}
        {result?.structuredData && Object.keys(result.structuredData).length > 0 && (
          <View className="bg-white rounded-2xl shadow-sm border border-zinc-100 overflow-hidden dark:bg-zinc-800 dark:border-zinc-700">
            <View className="bg-zinc-100 px-4 py-3 border-b border-zinc-200 flex-row justify-between items-center dark:bg-zinc-900 dark:border-zinc-700">
              <Text className="font-semibold text-zinc-800 dark:text-zinc-200">Structured Data (JSON)</Text>
              <Pressable onPress={() => handleCopy(JSON.stringify(result?.structuredData, null, 2))} className="p-1">
                <Copy size={18} color="#71717A" />
              </Pressable>
            </View>
            <View className="p-4 bg-zinc-50 dark:bg-zinc-900">
              <Text className="text-blue-700 font-mono text-sm dark:text-blue-400">
                {JSON.stringify(result?.structuredData, null, 2)}
              </Text>
            </View>
          </View>
        )}

        {/* Scan Another Button */}
        <Pressable 
          onPress={handleRetry}
          className="bg-blue-600 active:bg-blue-700 flex-row items-center justify-center py-4 rounded-xl shadow-sm mt-4 mb-8"
        >
          <RotateCcw size={20} color="#fff" />
          <Text className="text-white font-semibold text-lg ml-2">Scan Another</Text>
        </Pressable>
        
      </View>
      <Modal visible={isImageModalVisible} transparent={true} animationType="fade">
        <View className="flex-1 bg-black/95 justify-center items-center">
          <Pressable 
            onPress={() => setImageModalVisible(false)} 
            className="absolute top-12 right-6 p-2 z-10 bg-white/10 rounded-full"
          >
            <XCircle size={32} color="#fff" />
          </Pressable>
          <Image 
            source={{ uri: imageUri || "" }} 
            style={{ width: '100%', height: '80%', objectFit: "contain" }} 
          />
        </View>
      </Modal>

    </ScrollView>
  );
}
