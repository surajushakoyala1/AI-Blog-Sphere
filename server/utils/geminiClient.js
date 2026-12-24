import { GoogleGenAI } from '@google/genai';

const DEFAULT_MODEL = 'gemini-helium';

export const isGeminiConfigured = () => {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key.startsWith('your_')) return false;
  return true;
};

export const getGeminiModel = () => process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;

const getClient = () => {
  if (!isGeminiConfigured()) {
    const err = new Error(
      'Gemini API is not configured. Set GEMINI_API_KEY in server/.env to enable AI features.'
    );
    err.statusCode = 503;
    throw err;
  }

  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY.trim(),
  });
};

export const generateText = async ({ input, systemInstruction }) => {
  const ai = getClient();
  const interaction = await ai.interactions.create({
    model: getGeminiModel(),
    input,
    ...(systemInstruction && { system_instruction: systemInstruction }),
    store: false,
  });

  const text = interaction.output_text?.trim();
  if (!text) {
    const err = new Error('Gemini returned an empty response. Please try again.');
    err.statusCode = 502;
    throw err;
  }
  return text;
};

export const generateJson = async ({ input, systemInstruction, schema }) => {
  const ai = getClient();
  const interaction = await ai.interactions.create({
    model: getGeminiModel(),
    input,
    ...(systemInstruction && { system_instruction: systemInstruction }),
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema,
    },
  });

  const raw = interaction.output_text?.trim();
  if (!raw) {
    const err = new Error('Gemini returned an empty structured response.');
    err.statusCode = 502;
    throw err;
  }

  try {
    return JSON.parse(raw);
  } catch {
    const err = new Error('Failed to parse structured JSON response from Gemini.');
    err.statusCode = 502;
    throw err;
  }
};
