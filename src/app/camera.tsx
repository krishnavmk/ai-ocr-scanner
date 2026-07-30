import React, { useRef, useState, useEffect } from "react";
import { View, Text, Pressable } from "../tw";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { useOCR } from "../hooks/useOCR";
import { X, RefreshCcw } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const router = useRouter();
  const { prepareImage } = useOCR();
  const insets = useSafeAreaInsets();
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission]);

  if (!permission) {
    return <View className="flex-1 bg-black" />;
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 items-center justify-center bg-black p-6">
        <Text className="text-white text-center mb-6 text-lg">We need your permission to show the camera</Text>
        <Pressable onPress={requestPermission} className="bg-blue-600 px-6 py-3 rounded-xl">
          <Text className="text-white font-semibold">Grant Permission</Text>
        </Pressable>
      </View>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current && !isProcessing) {
      setIsProcessing(true);
      try {
        const photo = await cameraRef.current.takePictureAsync({ base64: false });
        if (photo) {
          // Send to prompt screen
          prepareImage(photo.uri);
        }
      } catch (err) {
        console.error("Camera Error", err);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  return (
    <View className="flex-1 bg-black">
      <CameraView ref={cameraRef} style={{ flex: 1 }} facing="back">
        <View 
          className="flex-1 justify-between p-6"
          style={{ paddingTop: insets.top || 20, paddingBottom: insets.bottom || 20 }}
        >
          {/* Header Controls */}
          <View className="flex-row justify-end">
            <Pressable 
              onPress={() => router.back()}
              className="bg-black/50 p-3 rounded-full"
            >
              <X color="#fff" size={24} />
            </Pressable>
          </View>

          {/* Footer Controls */}
          <View className="items-center justify-center mb-10">
            <Pressable
              onPress={takePicture}
              disabled={isProcessing}
              className={`w-20 h-20 rounded-full border-4 border-white items-center justify-center ${isProcessing ? 'opacity-50' : 'opacity-100'}`}
            >
              <View className="w-16 h-16 bg-white rounded-full" />
            </Pressable>
            {isProcessing && (
              <Text className="text-white mt-4 font-semibold">Processing...</Text>
            )}
          </View>
        </View>
      </CameraView>
    </View>
  );
}
