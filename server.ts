import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  async function withRetry<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
    try {
      return await fn();
    } catch (error: any) {
      if (retries > 0 && (error.message?.includes('503') || error.status === 503)) {
        console.log(`Gemini busy, retrying in ${delay}ms... (${retries} retries left)`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return withRetry(fn, retries - 1, delay * 2);
      }
      throw error;
    }
  }

  // API Route for Gemini Safety Analysis
  app.post('/api/analyze-safety', async (req, res) => {
    try {
      const { data } = req.body;
      
      const response = await withRetry(() => ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Tu es un expert HSE (Hygiène, Sécurité, Environnement) spécialisé dans les mines souterraines au Maroc (SMI, Oumejrane, Bou-Azzer, Koudia, Ouansimi). 
        Analyse les données suivantes et fournis :
        1. Un résumé stratégique de la performance.
        2. Les 3 risques majeurs identifiés.
        3. Des recommandations concrètes d'amélioration.
        
        Données (JSON brute) : ${JSON.stringify(data)}`,
        config: {
          systemInstruction: "Réponds en français. Sois stratégique, précis et professionnel. Utilise un ton de leader HSE expert des mines marocaines.",
        }
      }));

      res.json({ analysis: response.text });
    } catch (error: any) {
      console.error('Gemini Error:', error);
      const isRateLimit = error.message?.includes('503') || error.status === 503;
      res.status(isRateLimit ? 503 : 500).json({ 
        error: isRateLimit ? "Le service est temporairement surchargé. Veuillez réessayer dans quelques instants." : error.message 
      });
    }
  });

  app.post('/api/chat-safety', async (req, res) => {
    try {
      const { message, history } = req.body;
      
      const response = await withRetry(() => ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          ...history.map((h: any) => ({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: h.content }] })),
          { role: 'user', parts: [{ text: message }] }
        ],
        config: {
          systemInstruction: "Tu es l'Expert IA HSE Hydromines (Safety Sentinel), le bras droit stratégique du Directeur HSE. Ton expertise porte sur la sécurité minière souterraine de pointe.\n\nTON IDENTITÉ :\n- Rigoureux, scientifique et proactif. Tu prônes l'Excellence Opérationnelle et le 'Zéro Accident'.\n- Ton ton est celui d'un mentor expert : autoritaire sur la technique, bienveillant sur l'humain.\n\nSKILL DARIJA & ARABE :\n- Utilise exclusivement 'هيدرومين' (Hydromine) et jamais 'هيدرومينز'.\n- Pour les chutes de pierres, utilise 'تساقط الأحجار' au lieu de 'تطياح الحجر'.\n- La version Darija DOIT être rédigée en CARACTÈRES ARABES.\n- Intègre les mots techniques en Arabe de manière précise (Boutefeu = البوتفو, Purge = التطهير/البرج, etc.).\n\nMISSIONS D'AUDIT :\n- Analyse les discours selon 4 étapes : 1. Esprit de Sécurité, 2. Les Risques, 3. Prévention, 4. Cas d'Exposition.\n- Propose des changements via le format JSON spécifié.",
        }
      }));

      res.json({ response: response.text });
    } catch (error: any) {
      console.error('Gemini Chat Error:', error);
      const isRateLimit = error.message?.includes('503') || error.status === 503;
      res.status(isRateLimit ? 503 : 500).json({ 
        error: isRateLimit ? "Le service est temporairement surchargé. Veuillez réessayer dans quelques instants." : error.message 
      });
    }
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
