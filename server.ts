import express from 'express';
import http from 'http';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, Modality, Type, FunctionDeclaration } from '@google/genai';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const PORT = 3000;
const app = express();
app.use(express.json());

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY is not set in environment.');
  }
  return new GoogleGenAI({
    apiKey: apiKey || '',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// Tool definitions for Coffee Shop Copilot
const coffeeTools: FunctionDeclaration[] = [
  {
    name: 'create_order',
    description: 'Add a new coffee or pastry order into the live barista queue',
    parameters: {
      type: Type.OBJECT,
      properties: {
        customerName: { type: Type.STRING, description: 'Name of the customer' },
        items: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'List of drinks or food items ordered (e.g. ["Oat Flat White", "Almond Croissant"])',
        },
        notes: { type: Type.STRING, description: 'Customizations like extra shot, oat milk, sugar-free syrup' },
      },
      required: ['customerName', 'items'],
    },
  },
  {
    name: 'check_inventory',
    description: 'Check current stock levels for coffee beans, milks, and syrups',
    parameters: {
      type: Type.OBJECT,
      properties: {
        category: { type: Type.STRING, description: 'Category to check: "beans", "milk", "syrup", or "all"' },
      },
    },
  },
  {
    name: 'get_dial_in_recipe',
    description: 'Get barista extraction parameters and recipe for specific coffee beans or drinks',
    parameters: {
      type: Type.OBJECT,
      properties: {
        coffeeType: { type: Type.STRING, description: 'Bean or drink type, e.g. "Ethiopia Yirgacheffe", "Espresso", "Pour-over"' },
      },
      required: ['coffeeType'],
    },
  },
  {
    name: 'get_sales_insight',
    description: 'Retrieve current daily sales total, top selling drinks, and average ticket size',
    parameters: {
      type: Type.OBJECT,
      properties: {
        period: { type: Type.STRING, description: '"today", "morning_rush", or "week"' },
      },
    },
  },
];

// Health endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// REST API for intelligent chat & operational recommendations using gemini-3.7-flash
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history, context } = req.body;
    const ai = getGeminiClient();

    const systemPrompt = `You are "Barista Copilot", the expert voice and operational AI advisor for a specialty coffee shop owner and head barista.
You have deep knowledge of espresso extraction sciences, roast profiles (light, medium, dark), green and roasted bean origins (Ethiopia, Colombia, Guatemala, Kenya, Panama Geisha), dairy/plant milk steaming microfoam textures, brewing ratios (1:2 espresso, 1:16 pour over), inventory management, coffee shop unit economics, margins, COGS, barista workflows, and customer service.

Context about the coffee shop:
${context ? JSON.stringify(context, null, 2) : 'A bustling specialty craft coffee shop named "Aroma & Roast Craft Coffee"'}

Be friendly, concise, knowledgeable, and proactive. When asked for recipes or calculations, provide precise numbers (grams, seconds, temperature, ratios, costs).`;

    const contents = [];
    if (history && Array.isArray(history)) {
      for (const msg of history) {
        contents.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }],
        });
      }
    }
    contents.push({
      role: 'user',
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: contents as any,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
    });

    res.json({
      text: response.text || "I'm ready to help you with your coffee shop operations.",
    });
  } catch (error: any) {
    console.error('Error in /api/chat:', error);
    res.status(500).json({ error: error.message || 'Failed to process AI request' });
  }
});

// REST API for seasonal drink / recipe generation
app.post('/api/generate-special', async (req, res) => {
  try {
    const { theme, ingredients, season } = req.body;
    const ai = getGeminiClient();

    const prompt = `Create an inventive signature specialty coffee beverage for a craft coffee shop menu.
Theme/Concept: ${theme || 'Signature Seasonal Latte'}
Preferred ingredients/flavor notes: ${ingredients || 'Botanical, subtle floral or spiced'}
Season: ${season || 'Spring/Summer'}

Return a JSON object matching this schema:
{
  "name": "Creative Drink Name",
  "tagline": "Short compelling 1-line description",
  "base": "Espresso / Cold Brew / Matcha / Tonic",
  "ingredients": ["Item 1 with quantity", "Item 2 with quantity"],
  "instructions": ["Step 1", "Step 2", "Step 3"],
  "tastingNotes": ["Note 1", "Note 2", "Note 3"],
  "recommendedPrice": "$6.75",
  "estimatedCost": "$1.45",
  "profitMargin": "78%",
  "baristaTip": "Expert tip for speed and consistency"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/generate-special:', error);
    res.status(500).json({ error: error.message || 'Failed to generate recipe' });
  }
});

// REST API for Text-to-Speech using gemini-3.1-flash-tts-preview
app.post('/api/tts', async (req, res) => {
  try {
    const { text, voice = 'Kore' } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'text is required' });
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-tts-preview',
      contents: [{ parts: [{ text: text.slice(0, 350) }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      res.json({ audio: base64Audio });
    } else {
      res.status(500).json({ error: 'No audio generated' });
    }
  } catch (error: any) {
    console.error('Error in /api/tts:', error);
    res.status(500).json({ error: error.message || 'TTS generation failed' });
  }
});

// Create HTTP server
const server = http.createServer(app);

// Create WebSocket server for real-time Live API voice conversation
const wss = new WebSocketServer({ noServer: true });

server.on('upgrade', (request, socket, head) => {
  const { pathname } = new URL(request.url || '', `http://${request.headers.host}`);
  if (pathname === '/live' || pathname === '/api/live') {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request);
    });
  } else {
    socket.destroy();
  }
});

wss.on('connection', async (clientWs: WebSocket) => {
  console.log('Client connected to Live Voice WebSocket');
  let liveSession: any = null;

  try {
    const ai = getGeminiClient();
    liveSession = await ai.live.connect({
      model: 'gemini-3.1-flash-live-preview',
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
        },
        systemInstruction: `You are "Barista Copilot", a real-time hands-free voice assistant inside a busy craft coffee shop. 
You speak naturally, concisely, and supportively with the coffee shop owner and baristas while they work behind the bar.
You can help take spoken orders, confirm dial-in recipes (grind size, brew ratios, extraction time), answer bean provenance and tasting notes questions, check stock levels, and provide business advice. Keep responses friendly, energetic, and concise so the barista can quickly hear the answer while pulling shots.`,
        tools: [{ functionDeclarations: coffeeTools }],
      },
      callbacks: {
        onmessage: (message: any) => {
          try {
            // Check for audio chunks
            const parts = message.serverContent?.modelTurn?.parts;
            if (parts && parts.length > 0) {
              for (const part of parts) {
                if (part.inlineData?.data) {
                  clientWs.send(
                    JSON.stringify({
                      type: 'audio',
                      audio: part.inlineData.data,
                    })
                  );
                }
                if (part.text) {
                  clientWs.send(
                    JSON.stringify({
                      type: 'text',
                      text: part.text,
                    })
                  );
                }
              }
            }

            // Check if model was interrupted by user speech
            if (message.serverContent?.interrupted) {
              clientWs.send(JSON.stringify({ type: 'interrupted', interrupted: true }));
            }

            // Check for function calls from Live API
            if (message.toolCall?.functionCalls) {
              for (const fc of message.toolCall.functionCalls) {
                clientWs.send(
                  JSON.stringify({
                    type: 'function_call',
                    name: fc.name,
                    args: fc.args,
                    id: fc.id,
                  })
                );

                // Send tool response confirmation back to live session
                let toolResult = { status: 'success', message: `Executed ${fc.name}` };
                if (fc.name === 'create_order') {
                  toolResult = {
                    status: 'success',
                    message: `Order for ${fc.args?.customerName || 'Customer'} added to queue.`,
                  };
                }

                liveSession.sendToolResponse({
                  functionResponses: [
                    {
                      id: fc.id,
                      name: fc.name,
                      response: toolResult,
                    },
                  ],
                });
              }
            }
          } catch (err) {
            console.error('Error forwarding Live API message to client:', err);
          }
        },
        onclose: () => {
          console.log('Live session closed from Gemini side');
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ type: 'status', status: 'session_closed' }));
          }
        },
        onerror: (err: any) => {
          console.error('Live session error:', err);
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ type: 'error', error: err?.message || 'Live session error' }));
          }
        },
      },
    });

    clientWs.send(JSON.stringify({ type: 'status', status: 'connected', model: 'gemini-3.1-flash-live-preview' }));

    clientWs.on('message', (raw) => {
      try {
        const payload = JSON.parse(raw.toString());
        if (payload.audio && liveSession) {
          liveSession.sendRealtimeInput({
            audio: {
              data: payload.audio,
              mimeType: 'audio/pcm;rate=16000',
            },
          });
        } else if (payload.text && liveSession) {
          liveSession.sendRealtimeInput({
            text: payload.text,
          });
        }
      } catch (err) {
        console.error('Error parsing client message:', err);
      }
    });

    clientWs.on('close', () => {
      console.log('Client WebSocket closed');
      if (liveSession && typeof liveSession.close === 'function') {
        try {
          liveSession.close();
        } catch (e) {
          // ignore
        }
      }
    });
  } catch (error: any) {
    console.error('Error establishing Live API session:', error);
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(
        JSON.stringify({
          type: 'error',
          error: error.message || 'Failed to start Live Voice session',
        })
      );
    }
  }
});

// Setup Vite or Static File Serving
async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Coffee Shop Owner Copilot server running at http://0.0.0.0:${PORT}`);
  });
}

setupServer();
