import axios from "axios";

const OPENROUTER_API_KEY = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY || process.env.OPENROUTER_API_KEY;

export async function POST(req: Request) {
  try {
    if (!OPENROUTER_API_KEY) {
      return Response.json(
        { error: "Missing OpenRouter API Key in server environment." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const { base64, customPrompt } = body;

    if (!base64) {
      return Response.json({ error: "Missing base64 image data." }, { status: 400 });
    }

    let instructions = customPrompt && customPrompt.trim().length > 0 
      ? customPrompt 
      : `This is a handwritten milk collection ledger in Kannada. 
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

Return strictly valid JSON without any markdown formatting.`;

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: instructions
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${base64}`
                }
              }
            ]
          }
        ],
        response_format: { type: "json_object" }
      },
      {
        headers: {
          "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://github.com/krishnavmk/ai-ocr-scanner",
          "X-Title": "AI OCR Scanner Demo"
        },
      }
    );

    const messageContent = response.data.choices[0].message.content;
    
    // Strip markdown code blocks if the model wrapped the JSON
    let cleanContent = messageContent.trim();
    if (cleanContent.startsWith("```json")) {
      cleanContent = cleanContent.substring(7);
    } else if (cleanContent.startsWith("```")) {
      cleanContent = cleanContent.substring(3);
    }
    if (cleanContent.endsWith("```")) {
      cleanContent = cleanContent.substring(0, cleanContent.length - 3);
    }
    cleanContent = cleanContent.trim();
    
    const parsed = JSON.parse(cleanContent);

    return Response.json({
      rawText: parsed.rawText || "",
      structuredData: parsed.structuredData || null,
      confidence: 0.95
    });
  } catch (error: any) {
    console.error("Backend AI API Error:", error.response?.data || error.message);
    return Response.json(
      { error: error.response?.data?.error?.message || "Failed to process image with AI" },
      { status: 500 }
    );
  }
}
