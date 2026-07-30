import { useRouter } from "expo-router";
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from "expo-speech-recognition";
import { ArrowRight, Mic, XCircle } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useOCR } from "../hooks/useOCR";
import { useOCRStore } from "../store/useOCRStore";
import { Pressable, ScrollView, Text, TextInput, View } from "../tw";
import { Image } from "../tw/image";

export default function PromptScreen() {
  const { imageUri, customPrompt, setCustomPrompt } = useOCRStore();
  const { processImage } = useOCR();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [localPrompt, setLocalPrompt] = useState("Extract the text from this image and return a JSON object with two fields: 'rawText' (a string of all extracted text) and 'structuredData' (a parsed representation of the data, e.g., key-value pairs if it's a form or receipt). If no text is found, return empty fields. Return strictly valid JSON.");
  const [recognizing, setRecognizing] = useState(false);
  const [isImageModalVisible, setImageModalVisible] = useState(false);

  useSpeechRecognitionEvent("start", () => setRecognizing(true));
  useSpeechRecognitionEvent("end", () => setRecognizing(false));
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
    const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!result.granted) {
      alert("Microphone and Speech permissions are required to use dictation.");
      return;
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

        <ScrollView className="flex-1" contentContainerClassName="p-4 pb-24">

          <View className="items-center mb-6">
            <Pressable
              onPress={() => setImageModalVisible(true)}
              className="rounded-xl overflow-hidden shadow-sm border border-zinc-200 dark:border-zinc-800"
            >
              <Image
                source={{ uri: imageUri }}
                style={{ width: 150, height: 200, objectFit: "cover" }}
              />
            </Pressable>
          </View>

          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-lg font-semibold text-zinc-900 dark:text-white">What should the AI look for?</Text>
            <View className="flex-row items-center">
              {localPrompt.length > 0 && (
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
