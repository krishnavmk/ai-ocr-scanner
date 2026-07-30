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
      : "Extract the text from this image and return a JSON object with two fields: 'rawText' (a string of all extracted text) and 'structuredData' (a parsed representation of the data, e.g., key-value pairs if it's a form or receipt). If no text is found, return empty fields. Return strictly valid JSON.";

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
