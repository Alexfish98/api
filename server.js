const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenAI, Type } = require('@google/genai');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Question Generation Endpoint
app.post('/api/generate-questions', async (req, res) => {
  try {
    const { subject, grade, difficulty, type, count } = req.body;
    
    const prompt = `You are an expert high school educator specializing in ${subject}. 
    Generate ${count} ${type} for a ${grade} student at a ${difficulty} difficulty level. 
    IMPORTANT: Return exactly 4 options for MCQ. Format strictly as JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              text: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              answer: { type: Type.STRING },
              explanation: { type: Type.STRING }
            },
            required: ['id', 'text', 'answer', 'explanation']
          }
        }
      }
    });

    res.json(JSON.parse(response.text));
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Chatbot Endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: message,
      config: {
        systemInstruction: "You are the AWRORA Study Bot, a friendly academic mentor for high school students. Foster independent learning. Do not give direct answers.",
      }
    });

    res.json({ text: response.text });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`AwroraIQ Server running at http://localhost:${PORT}`);
});
