import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function editImage(base64Image: string, prompt: string, mimeType: string = "image/jpeg"): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: `Apply the following transformation or decoration to this image: "${prompt}". Ensure the output is high-resolution, photorealistic, and maintains consistent lighting and textures. Return the edited image as the primary output.`,
          },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    throw new Error("No image was returned from the AI model.");
  } catch (error) {
    console.error("AI Editing Error:", error);
    throw error;
  }
}

export const STYLE_PRESETS = [
  { id: 'cinematic', name: 'Cinematic', prompt: 'Cinematic lighting, high contrast, atmospheric, professional photography', previewUrl: 'https://picsum.photos/seed/cine/300/200' },
  { id: 'cyberpunk', name: 'Cyberpunk', prompt: 'Cyberpunk style, neon lights, futuristic city vibes, synthwave color palette', previewUrl: 'https://picsum.photos/seed/cyber/300/200' },
  { id: 'vintage', name: 'Vintage', prompt: 'Vintage film look, warm tones, subtle grain, 1970s aesthetic', previewUrl: 'https://picsum.photos/seed/vint/300/200' },
  { id: 'fantasy', name: 'Fantasy', prompt: 'Ethereal fantasy lighting, magical atmosphere, glowing particles, dreamy colors', previewUrl: 'https://picsum.photos/seed/fant/300/200' },
  { id: 'modern', name: 'Modern Decor', prompt: 'Clean minimalist modern interior design aesthetic, bright, airy', previewUrl: 'https://picsum.photos/seed/mod/300/200' },
  { id: 'festive', name: 'Festive', prompt: 'Decorate with colorful balloons, confetti, and party streamers, joyful mood', previewUrl: 'https://picsum.photos/seed/fest/300/200' },
];

export const PROMPT_SUGGESTIONS = [
  "Add a sunset background with golden clouds",
  "Turn this into a snowy winter wonderland",
  "Decorate the scene with birthday balloons and confetti",
  "Make it look like a medieval castle interior",
  "Add lush tropical plants and exotic flowers",
  "Transform into a futuristic space station",
  "Change the lighting to a moody noir style",
  "Add a majestic mountain range in the distance"
];
