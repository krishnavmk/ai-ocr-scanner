import { create } from "zustand";

export interface OCRResult {
  rawText: string;
  structuredData: Record<string, any> | null;
  confidence: number;
}

interface OCRState {
  imageUri: string | null;
  customPrompt: string;
  isProcessing: boolean;
  result: OCRResult | null;
  error: string | null;
  setImageUri: (uri: string | null) => void;
  setCustomPrompt: (prompt: string) => void;
  setProcessing: (isProcessing: boolean) => void;
  setResult: (result: OCRResult | null) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const DEFAULT_PROMPT = "Extract the text from this image and return a JSON object with two fields: 'rawText' (a string of all extracted text) and 'structuredData' (a parsed representation of the data, e.g., key-value pairs if it's a form or receipt). If no text is found, return empty fields. Return strictly valid JSON.";

export const useOCRStore = create<OCRState>((set) => ({
  imageUri: null,
  customPrompt: DEFAULT_PROMPT,
  isProcessing: false,
  result: null,
  error: null,
  setImageUri: (uri) => set({ imageUri: uri, error: null }),
  setCustomPrompt: (prompt) => set({ customPrompt: prompt }),
  setProcessing: (isProcessing) => set({ isProcessing }),
  setResult: (result) => set({ result, isProcessing: false }),
  setError: (error) => set({ error, isProcessing: false }),
  reset: () =>
    set({
      imageUri: null,
      customPrompt: DEFAULT_PROMPT,
      isProcessing: false,
      result: null,
      error: null,
    }),
}));
