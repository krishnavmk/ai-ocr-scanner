import { useRouter } from "expo-router";
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from "expo-speech-recognition";
import { ArrowRight, Mic, XCircle, Circle, CheckCircle2 } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useOCR } from "../hooks/useOCR";
import { useOCRStore, PREDEFINED_PROMPTS } from "../store/useOCRStore";
import { Pressable, ScrollView, Text, TextInput, View } from "../tw";
import { Image } from "../tw/image";

export default function PromptScreen() {
  const { imageUri, customPrompt, setCustomPrompt, savedPrompts, savePrompt, deletePrompt } = useOCRStore();
  const { processImage } = useOCR();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [localPrompt, setLocalPrompt] = useState(customPrompt);
  const [recognizing, setRecognizing] = useState(false);
  const [isImageModalVisible, setImageModalVisible] = useState(false);

  useSpeechRecognitionEvent("start", () => setRecognizing(true));
  useSpeechRecognitionEvent("end", () => setRecognizing(false));
  useSpeechRecognitionEvent("error", (event) => {
    console.error("Speech recognition error:", event);
    setRecognizing(false);
  });
  useSpeechRecognitionEvent("result", (event) => {
    const transcript = event.results[0]?.transcript;
    if (transcript) {
      setLocalPrompt((prev) => prev ? prev + " " + transcript : transcript);
    }
  });

  const handleMicPress = async () => {
    if (recognizing) {
      ExpoSpeechRecognitionModule.stop();
      return;
    }
    if (Platform.OS !== 'web') {
      const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!result.granted) {
        alert("Microphone and Speech permissions are required to use dictation.");
        return;
      }
    }
    ExpoSpeechRecognitionModule.start({ lang: "en-US", continuous: false });
  };

  if (!imageUri) {
    router.replace("/");
    return null;
  }

  const handleProcess = () => {
    setCustomPrompt(localPrompt);
    processImage(imageUri, localPrompt);
  };

  return (
    <View
      className="flex-1 bg-white dark:bg-zinc-900"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View className="flex-row items-center px-4 py-2 border-b border-zinc-200 dark:border-zinc-800">
          <Text className="text-xl font-bold ml-2 text-zinc-900 dark:text-white">Customize AI Instructions</Text>
        </View>

        <ScrollView className="flex-1" contentContainerClassName="p-4 md:p-8 pb-24 max-w-6xl mx-auto w-full flex-col md:flex-row gap-8">
          
          {/* Left Column: Image Preview (Web) / Top (Mobile) */}
          <View className="items-center md:items-start md:w-1/3">
            <View className="w-full bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 items-center mb-6 md:mb-0">
              <Text className="text-sm font-semibold text-zinc-500 dark:text-zinc-400 mb-4 hidden md:flex">Document Preview</Text>
              <Pressable
                onPress={() => setImageModalVisible(true)}
                className="rounded-xl overflow-hidden shadow-sm w-full items-center"
              >
                <Image
                  source={{ uri: imageUri }}
                  style={{ width: '100%', aspectRatio: 3/4, maxWidth: 300, objectFit: "contain", backgroundColor: '#000' }}
                />
              </Pressable>
            </View>
          </View>

          {/* Right Column: Settings */}
          <View className="flex-1 md:w-2/3">
            <Text className="text-lg font-semibold text-zinc-900 dark:text-white mb-3">Predefined Templates</Text>
            {PREDEFINED_PROMPTS.map((item) => {
              const isSelected = localPrompt.trim() === item.prompt.trim();
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setLocalPrompt(item.prompt)}
                  className={`mb-3 p-4 rounded-xl border flex-row items-start ${
                    isSelected 
                      ? 'bg-blue-50/50 border-blue-500 dark:bg-blue-900/20 dark:border-blue-500' 
                      : 'bg-zinc-50 border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700 active:bg-zinc-100 dark:active:bg-zinc-700'
                  }`}
                >
                  <View className="mr-3 mt-1">
                    {isSelected ? (
                      <CheckCircle2 size={20} color="#3B82F6" />
                    ) : (
                      <Circle size={20} color="#A1A1AA" />
                    )}
                  </View>
                  <View className="flex-1">
                    <Text className={`font-semibold mb-1 ${isSelected ? 'text-blue-900 dark:text-blue-100' : 'text-zinc-900 dark:text-zinc-100'}`}>
                      {item.title}
                    </Text>
                    <Text className={`text-sm ${isSelected ? 'text-blue-700/80 dark:text-blue-200/80' : 'text-zinc-500 dark:text-zinc-400'}`} numberOfLines={2}>
                      {item.prompt}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-lg font-semibold text-zinc-900 dark:text-white">What should the AI look for?</Text>
            <View className="flex-row items-center">
              {localPrompt.trim().length > 0 && !savedPrompts.includes(localPrompt.trim()) && (
                <Pressable
                  onPress={() => savePrompt(localPrompt.trim())}
                  className="flex-row items-center bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded-full mr-2 active:opacity-70 border border-green-200 dark:border-green-800"
                >
                  <Text className="text-sm font-medium text-green-600 dark:text-green-400">Save</Text>
                </Pressable>
              )}
              {localPrompt.trim().length > 0 && (
                <Pressable
                  onPress={() => setLocalPrompt("")}
                  className="flex-row items-center bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 rounded-full mr-2 active:opacity-70"
                >
                  <XCircle size={14} color="#71717A" />
                  <Text className="text-sm font-medium text-zinc-600 dark:text-zinc-400 ml-1">Clear</Text>
                </Pressable>
              )}
              <Pressable
                onPress={handleMicPress}
                className={`flex-row items-center px-3 py-1.5 rounded-full active:opacity-70 ${recognizing ? 'bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800' : 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'}`}
              >
                <Mic size={14} color={recognizing ? "#EF4444" : "#2563EB"} />
                <Text className={`text-sm font-medium ml-1 ${recognizing ? 'text-red-600 dark:text-red-400' : 'text-blue-600 dark:text-blue-400'}`}>
                  {recognizing ? "Listening..." : "Dictate"}
                </Text>
              </Pressable>
            </View>
          </View>
          <Text className="text-sm text-zinc-500 mb-4 dark:text-zinc-400">
            By default, the AI will extract all text. If you want something specific, type it below or use your keyboard's microphone <Mic size={14} color="#71717A" /> to dictate.
          </Text>

          <View className="bg-zinc-50 dark:bg-zinc-800 rounded-xl p-4 border border-zinc-200 dark:border-zinc-700 min-h-[250px]">
            <TextInput
              className="flex-1 text-base text-zinc-900 dark:text-white"
              placeholder="e.g., 'Find all the prices and dates' or 'Extract the address only'"
              placeholderTextColor="#A1A1AA"
              multiline
              textAlignVertical="top"
              value={localPrompt}
              onChangeText={setLocalPrompt}
            />
          </View>

          {savedPrompts.length > 0 && (
            <View className="mt-6">
              <Text className="text-lg font-semibold text-zinc-900 dark:text-white mb-2">Saved Prompts</Text>
              {savedPrompts.map((p, idx) => (
                <View key={idx} className="flex-row items-center mb-2">
                  <Pressable
                    className="flex-1 bg-zinc-100 dark:bg-zinc-800 p-3 rounded-lg border border-zinc-200 dark:border-zinc-700 mr-2 active:bg-zinc-200 dark:active:bg-zinc-700"
                    onPress={() => setLocalPrompt(p)}
                  >
                    <Text className="text-zinc-800 dark:text-zinc-200" numberOfLines={2}>{p}</Text>
                  </Pressable>
                  <Pressable onPress={() => deletePrompt(p)} className="p-2">
                    <XCircle size={20} color="#EF4444" />
                  </Pressable>
                </View>
              ))}
            </View>
          )}

          </View>
        </ScrollView>

        <View className="p-4 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800">
          <Pressable
            onPress={handleProcess}
            className="bg-blue-600 active:bg-blue-700 flex-row items-center justify-center py-4 rounded-xl shadow-sm"
          >
            <Text className="text-white font-semibold text-lg mr-2">Process Image</Text>
            <ArrowRight size={20} color="#fff" />
          </Pressable>
        </View>

      </KeyboardAvoidingView>

      <Modal visible={isImageModalVisible} transparent={true} animationType="fade">
        <View className="flex-1 bg-black/95 justify-center items-center">
          <Pressable
            onPress={() => setImageModalVisible(false)}
            className="absolute top-12 right-6 p-2 z-10 bg-white/10 rounded-full"
          >
            <XCircle size={32} color="#fff" />
          </Pressable>
          <Image
            source={{ uri: imageUri }}
            style={{ width: '100%', height: '80%', objectFit: "contain" }}
          />
        </View>
      </Modal>
    </View>
  );
}
