import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface OCRResult {
  id?: string;
  timestamp?: number;
  imageUri?: string;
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
  
  history: OCRResult[];
  savedPrompts: string[];
  
  setImageUri: (uri: string | null) => void;
  setCustomPrompt: (prompt: string) => void;
  setProcessing: (isProcessing: boolean) => void;
  setResult: (result: OCRResult | null) => void;
  setError: (error: string | null) => void;
  
  addToHistory: (result: OCRResult) => void;
  clearHistory: () => void;
  savePrompt: (prompt: string) => void;
  deletePrompt: (prompt: string) => void;
  
  reset: () => void;
}

export const PREDEFINED_PROMPTS = [
  {
    id: "default",
    title: "General Text & JSON",
    prompt: "Extract the text from this image and return a JSON object with two fields: 'rawText' (a string of all extracted text) and 'structuredData' (a parsed representation of the data, e.g., key-value pairs if it's a form or receipt). If no text is found, return empty fields. Return strictly valid JSON."
  },
  {
    id: "milk_ledger_any_language",
    title: "Milk Ledger (Any Language)",
    prompt: `This is a handwritten milk collection ledger in Kannada. 
The page contains TWO identical vertical sections side-by-side. You must read the data from BOTH sections.
For each section, the columns from left to right are:
1. Temp (Small leftmost column, often empty or scribbled, ignore unless clear)
2. Member Number (ಸದಸ್ಯರ ಸಂಖ್ಯೆ) - Integer (e.g. 23, 9, 22, 21)
3. Milk Quantity in Liters (ಹಾಲು ಲೀಟರ್ ಗಳಲ್ಲಿ) - Decimal (e.g. 4.5, 3.0, 1.5)
4. Fat % - Decimal (e.g. 3.8, 3.9, 4.5)
5. Amount Rupees (ಮೊತ್ತ ರೂ.) - Integer (e.g. 155, 159)
6. Amount Paise (ಪೈ) - Integer or hyphen (e.g. 52, -, 12). Treat hyphen as 0.

Carefully extract the data row by row, first from the left section, then the right section. Pay close attention to the decimal points in Quantity and Fat%. Do not invent columns that are not there (e.g. no SNF column).

Return a JSON object with 'rawText' (a string of all extracted text) and 'structuredData'.
'structuredData' must be an object with an 'entries' array. Each entry should be an object with keys:
- "member_number" (number)
- "quantity" (number)
- "fat_percentage" (number)
- "amount_rupees" (number)
- "amount_paise" (number)
- "total_amount" (number, which is rupees + paise/100)

Return strictly valid JSON without any markdown formatting.`
  }
];

const DEFAULT_PROMPT = PREDEFINED_PROMPTS[0].prompt;

export const useOCRStore = create<OCRState>()(
  persist(
    (set) => ({
      imageUri: null,
      customPrompt: DEFAULT_PROMPT,
      isProcessing: false,
      result: null,
      error: null,
      
      history: [],
      savedPrompts: [],
      
      setImageUri: (uri) => set({ imageUri: uri, error: null }),
      setCustomPrompt: (prompt) => set({ customPrompt: prompt }),
      setProcessing: (isProcessing) => set({ isProcessing }),
      setResult: (result) => set({ result, isProcessing: false }),
      setError: (error) => set({ error, isProcessing: false }),
      
      addToHistory: (result) => set((state) => ({ history: [result, ...state.history] })),
      clearHistory: () => set({ history: [] }),
      savePrompt: (prompt) => set((state) => ({
        savedPrompts: state.savedPrompts.includes(prompt) ? state.savedPrompts : [...state.savedPrompts, prompt]
      })),
      deletePrompt: (prompt) => set((state) => ({
        savedPrompts: state.savedPrompts.filter((p) => p !== prompt)
      })),
      
      reset: () =>
        set({
          imageUri: null,
          customPrompt: DEFAULT_PROMPT,
          isProcessing: false,
          result: null,
          error: null,
        }),
    }),
    {
      name: 'ocr-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ history: state.history, savedPrompts: state.savedPrompts }),
    }
  )
);
