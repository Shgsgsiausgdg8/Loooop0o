
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY || '';

class AIService {
  private ai: GoogleGenAI;
  
  // Mapping UI model names to API models
  private models = {
    'flash': 'gemini-2.5-flash',
    'pro': 'gemini-3-pro-preview',
    'image': 'gemini-2.5-flash-image',
  };

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: API_KEY });
  }

  /**
   * Creates a new chat session.
   * Returns 'any' to avoid explicit type dependency on 'Chat' which causes runtime import errors in some envs.
   */
  createChatSession(modelId: 'flash' | 'pro' = 'flash', history: { role: 'user' | 'model', text: string }[] = []): any {
    const model = this.models[modelId];
    
    // Convert simplified history to SDK Content format
    const formattedHistory = history.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }],
    }));

    return this.ai.chats.create({
      model: model,
      history: formattedHistory,
      config: {
        systemInstruction: "شما «هوشی» (Hoshi) هستید. یک دستیار هوشمند، مودب، دقیق و بسیار خلاق که به زبان فارسی صحبت می‌کند. شما توسط تیم هوشا توسعه یافته‌اید. در پاسخ‌های خود از ایموجی استفاده کنید تا صمیمی باشید اما زیاده‌روی نکنید. اگر کاربر درخواست کد کرد، کد را در قالب استاندارد markdown ارائه دهید. همیشه پاسخ‌های ساختاریافته و زیبا بدهید.",
      },
    });
  }

  async *sendMessageStream(chat: any, message: string) {
    try {
      const result = await chat.sendMessageStream({ message });
      for await (const chunk of result) {
        // Safe access to chunk.text
        const text = chunk.text;
        if (text) {
          yield text;
        }
      }
    } catch (error) {
      console.error("Error in chat stream:", error);
      throw error;
    }
  }

  async generateImage(prompt: string, aspectRatio: string = "1:1"): Promise<string> {
    try {
      // For gemini-2.5-flash-image, we rely on the prompt mainly, but can try config.
      // Aspect ratios: 1:1 is square. 16:9 landscape, 9:16 portrait.
      
      const response = await this.ai.models.generateContent({
        model: this.models['image'],
        contents: {
          parts: [
            { text: `Generate a high-quality, realistic image based on this description: ${prompt}` }
          ]
        },
        config: {
            imageConfig: {
                aspectRatio: aspectRatio as any 
            }
        }
      });

      const parts = response.candidates?.[0]?.content?.parts;
      if (parts) {
        for (const part of parts) {
          if (part.inlineData && part.inlineData.data) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          }
        }
      }
      
      throw new Error("No image data found in response");
    } catch (error) {
      console.error("Image generation error:", error);
      throw error;
    }
  }
}

export const aiService = new AIService();
