
import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const model = 'gemini-2.5-flash-image';

const getPromptForThickness = (thickness: string): string => {
  switch (thickness) {
    case 'subtle-shadow':
      return "Using the provided 2D book cover, place it on a pure white background. Do not add any 3D thickness or cast a shadow. Instead, create a very faint, subtle reflection of the bottom edge of the cover onto the white surface, as if it's standing on a glossy plane. The reflection should be subtle and only visible at the base of the cover.";
    case 'none':
      return "Using the provided 2D book cover, add a very light and faint shadow, as if the book is lying flat on a pure white background. The shadow should be delicate. Do not add any 3D thickness to the book itself. The output should be just the cover with the shadow on a white background.";
    case 'thin':
      return "Transform this 2D flat book cover image into a photorealistic 3D book. The book should be standing, angled slightly to show its spine and page thickness, representing a thin student textbook or a magazine. It must cast a very light and faint shadow on a clean, pure white background. The shadow should be delicate.";
    case 'standard':
    default:
      return "Transform this 2D flat book cover image into a photorealistic 3D book. The book should be standing, angled slightly to show its spine and page thickness, representing a standard novel with noticeable thickness. It must cast a very light and faint shadow on a clean, pure white background. The shadow should be delicate.";
  }
};


export async function transformTo3DBook(base64ImageData: string, mimeType: string, thickness: string): Promise<string> {
  const prompt = getPromptForThickness(thickness);
  
  const response = await ai.models.generateContent({
    model: model,
    contents: {
      parts: [
        {
          inlineData: {
            data: base64ImageData,
            mimeType: mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  const firstPart = response.candidates?.[0]?.content?.parts?.[0];

  if (firstPart && 'inlineData' in firstPart && firstPart.inlineData) {
    return firstPart.inlineData.data;
  }

  throw new Error("Could not find generated image data in the API response.");
}