import axios from "axios";
import { OCRResult } from "../store/useOCRStore";



export const processImageWithAI = async (base64: string, customPrompt?: string): Promise<OCRResult> => {
  try {
    const response = await axios.post("/api/ocr", {
      base64,
      customPrompt
    });

    return {
      rawText: response.data.rawText || "",
      structuredData: response.data.structuredData || null,
      confidence: response.data.confidence || 0.95
    };
  } catch (error: any) {
    console.error("AI API Error:", error.response?.data || error.message);
    throw new Error(error.response?.data?.error || "Failed to process image with AI");
  }
};
