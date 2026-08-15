import { useState } from "react";
import { useOCRStore } from "../store/useOCRStore";
import { compressImage } from "../services/image";
import { processImageWithAI } from "../services/api";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";

export const useOCR = () => {
  const router = useRouter();
  const { setImageUri, setCustomPrompt, setProcessing, setResult, setError, reset, addToHistory } = useOCRStore();

  const prepareImage = (uri: string) => {
    reset();
    setImageUri(uri);
    setCustomPrompt("");
    router.push("/prompt");
  };

  const processImage = async (uri: string, customPrompt?: string) => {
    try {
      setProcessing(true);
      router.push("/result");

      const compressed = await compressImage(uri);
      const result = await processImageWithAI(compressed.base64, customPrompt);
      
      const historyResult = {
        ...result,
        id: Date.now().toString(),
        timestamp: Date.now(),
        imageUri: uri
      };
      
      setResult(historyResult);
      addToHistory(historyResult);
    } catch (err: any) {
      setError(err.message || "An unknown error occurred.");
    }
  };

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      alert("Permission to access gallery is required!");
      return;
    }

    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1,
    });

    if (!pickerResult.canceled && pickerResult.assets && pickerResult.assets.length > 0) {
      prepareImage(pickerResult.assets[0].uri);
    }
  };

  return {
    prepareImage,
    processImage,
    pickImage,
  };
};
