
import { GoogleGenAI } from "@google/genai";
import { Sale, Expense, Material } from '../types';

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key is missing for Gemini Service");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const GeminiService = {
  analyzeBusiness: async (
    sales: Sale[],
    expenses: Expense[],
    materials: Material[],
    userQuery: string
  ): Promise<string> => {
    const ai = getClient();
    if (!ai) return "Erro: Chave de API não configurada. Por favor, configure a variável de ambiente API_KEY.";

    const contextData = {
      summary: "Dados atuais da fábrica de calçados femininos",
      sales_recent: sales.slice(0, 20), // Limit context size
      expenses_recent: expenses.slice(0, 20),
      low_stock_materials: materials.filter(m => m.quantity <= m.minStock),
      total_materials_count: materials.length
    };

    const prompt = `
      Você é uma consultora de negócios especializada em gestão de fábricas de calçados.
      Aqui estão os dados atuais da empresa em formato JSON:
      ${JSON.stringify(contextData, null, 2)}

      O usuário perguntou: "${userQuery}"

      Analise os dados e forneça uma resposta útil, estratégica e encorajadora em Português.
      Se houver materiais com estoque baixo, alerte o usuário.
      Se as vendas estiverem boas, parabenize.
      Mantenha a resposta concisa (máximo 3 parágrafos) e profissional.
      Use formatação Markdown simples.
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          temperature: 0.7,
        }
      });
      return response.text || "Não foi possível gerar uma análise no momento.";
    } catch (error) {
      console.error("Gemini API Error:", error);
      return "Desculpe, ocorreu um erro ao consultar a inteligência artificial. Verifique sua conexão ou chave de API.";
    }
  },

  generateProductDescription: async (modelName: string, features: string): Promise<string> => {
    const ai = getClient();
    if (!ai) return "Erro de configuração de API.";

    const prompt = `
      Crie uma descrição de produto atraente e vendedora para um sapato feminino.
      Modelo: ${modelName}
      Características principais: ${features}
      
      A descrição deve despertar desejo, focar no conforto e elegância.
      Máximo de 100 palavras.
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      return response.text || "Sem descrição gerada.";
    } catch (error) {
      return "Erro ao gerar descrição.";
    }
  },

  editImage: async (imageBase64: string, promptText: string): Promise<string | null> => {
    const ai = getClient();
    if (!ai) return null;

    // Detect mime type and extract base64 data
    const match = imageBase64.match(/^data:(.+);base64,(.+)$/);
    const mimeType = match ? match[1] : 'image/jpeg';
    const base64Data = match ? match[2] : imageBase64.replace(/^data:image\/\w+;base64,/, "");

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image', // Using image model
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType,
                data: base64Data
              }
            },
            {
              text: `Você é um editor de fotos profissional de calçados. 
              Sua tarefa é editar a imagem fornecida seguindo estritamente estas instruções: "${promptText}".
              
              IMPORTANTE:
              1. Mantenha a geometria, a posição e a iluminação original do sapato o máximo possível.
              2. Se o pedido for mudar a cor ou material, altere APENAS a cor/material, mantendo o fundo e sombras.
              3. Se o pedido for remover o fundo, deixe o fundo branco puro.
              4. A saída deve ser uma imagem de alta qualidade.
              `
            }
          ]
        }
      });

      // Extract image from response
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      return null;
    } catch (error) {
      console.error("Gemini Image Edit Error:", error);
      return null;
    }
  },

  generateLogo: async (brandName: string, slogan: string, style: string): Promise<string | null> => {
    const ai = getClient();
    if (!ai) return null;

    const fullPrompt = `
      Create a high-quality vector graphic logo for a women's footwear brand.
      Brand Name: "${brandName}"
      ${slogan ? `Slogan: "${slogan}"` : ''}
      Style: ${style}.
      
      Requirements:
      1. Single central image.
      2. Solid WHITE background.
      3. Professional typography.
      4. Vector art style (flat, high contrast, clean lines). No photorealism.
      5. The output MUST be an image.
    `;

    try {
      // Using gemini-2.5-flash-image for generation as it is widely available
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [{ text: fullPrompt }]
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      return null;
    } catch (error) {
      console.error("Gemini Logo Gen Error:", error);
      return null;
    }
  },

  detectInsolePosition: async (imageBase64: string): Promise<{x: number, y: number, rotation: number, scale: number} | null> => {
    const ai = getClient();
    if (!ai) return null;

    const match = imageBase64.match(/^data:(.+);base64,(.+)$/);
    const mimeType = match ? match[1] : 'image/jpeg';
    const base64Data = match ? match[2] : imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const prompt = `
      Act as an expert shoe designer. I need to stamp a logo on the insole of this footwear.
      
      YOUR TASK:
      Analyze the image and return the optimal X, Y coordinates, Rotation, and Scale to place the brand logo.
      
      PLACEMENT RULES (STRICT):
      1. **Target Area:** Detect the insole and identify the standard area where sandal brands are printed. This is strictly the **center-lower region** of the insole (Heel Seat / Calcanheira).
      2. **Constraint:** The logo must be **BELOW** any front strap or upper band. It must NOT be covered by the strap.
      3. **Subject:** If there are two sandals/shoes, choose the one **closest to the camera** (foreground).
      4. **Alignment:** Adjust the logo rotation to match the angle and perspective of the insole (heel-to-toe axis).
      5. **Integration:** Calculate a scale that fits the logo naturally within the heel width (typically 0.15 to 0.35 of image size), making it look printed, not pasted.
      
      OUTPUT FORMAT (JSON ONLY):
      {
        "x": number (0-100 percentage from left),
        "y": number (0-100 percentage from top),
        "rotation": number (degrees 0-360),
        "scale": number (float 0.1-0.4)
      }
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          parts: [
            { inlineData: { mimeType, data: base64Data } },
            { text: prompt }
          ]
        },
        config: {
            responseMimeType: "application/json"
        }
      });
      
      const text = response.text;
      if (!text) return null;
      
      // Sanitization: Remove markdown code blocks if present
      const cleanText = text.replace(/```json|```/g, '').trim();
      
      return JSON.parse(cleanText);
    } catch (error) {
      console.error("Gemini Insole Detection Error:", error);
      return null;
    }
  }
};
