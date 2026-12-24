import asyncHandler from 'express-async-handler';
import {
  generateJson,
  generateText,
  getGeminiModel,
  isGeminiConfigured,
} from '../utils/geminiClient.js';

// @desc    Check if Gemini AI is configured
// @route   GET /api/ai/status
// @access  Private
export const getAiStatus = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    configured: isGeminiConfigured(),
    model: getGeminiModel(),
  });
});

// @desc    Generate SEO-friendly blog title suggestions
// @route   POST /api/ai/generate-title
// @access  Private (Author / Admin)
export const generateTitles = asyncHandler(async (req, res) => {
  const { topic, tone = 'engaging' } = req.body;

  const titles = await generateJson({
    systemInstruction:
      'You are an expert blog editor. Generate crisp, compelling, click-worthy yet honest SEO-friendly blog titles. Avoid clickbait.',
    input: `Topic: ${topic}\nTone: ${tone}\nReturn exactly 5 distinct blog post titles.`,
    schema: {
      type: 'array',
      description: 'Five distinct SEO-friendly blog titles',
      items: { type: 'string' },
      minItems: 3,
      maxItems: 5,
    },
  });

  res.status(200).json({
    success: true,
    titles: Array.isArray(titles) ? titles : [],
  });
});

// @desc    Generate a full Markdown blog draft
// @route   POST /api/ai/generate-content
// @access  Private (Author / Admin)
export const generateContent = asyncHandler(async (req, res) => {
  const { title, keywords = [], tone = 'informative', length = 'medium' } = req.body;

  const lengthGuide =
    length === 'short'
      ? 'approximately 400-550 words'
      : length === 'long'
      ? 'approximately 1100-1400 words'
      : 'approximately 700-900 words';

  const keywordLine =
    Array.isArray(keywords) && keywords.length > 0
      ? `Target keywords to incorporate naturally: ${keywords.join(', ')}`
      : 'Incorporate relevant natural keywords.';

  const content = await generateText({
    systemInstruction:
      'You are a senior technical and editorial blog writer. Output clean, well-structured Markdown ONLY (no wrapping code fences around the whole article). Do NOT repeat the H1 title at the very top; start directly with an engaging intro paragraph followed by H2/H3 sections, bullet points or code examples when appropriate, and a concise conclusion.',
    input: `Write a blog post titled: "${title}".\nTone: ${tone}.\nLength: ${lengthGuide}.\n${keywordLine}`,
  });

  res.status(200).json({
    success: true,
    content,
  });
});

// @desc    Summarize a blog post into concise bullet points / abstract
// @route   POST /api/ai/summarize
// @access  Private (Any authenticated user)
export const summarizePost = asyncHandler(async (req, res) => {
  const { title = '', content } = req.body;

  const summary = await generateText({
    systemInstruction:
      'You are a concise research editor. Write a clear 2-3 sentence summary followed by 3 key takeaway bullet points in Markdown.',
    input: `${title ? `Title: ${title}\n\n` : ''}Content:\n${content.slice(0, 15000)}`,
  });

  res.status(200).json({
    success: true,
    summary,
  });
});

// @desc    Generate SEO metadata (meta title, meta description, keywords, excerpt)
// @route   POST /api/ai/seo-analyze
// @access  Private (Author / Admin)
export const analyzeSEO = asyncHandler(async (req, res) => {
  const { title, content } = req.body;

  const seo = await generateJson({
    systemInstruction:
      'You are an SEO strategist. Produce practical, search-optimized metadata accurately reflecting the article. Keep metaTitle under 60 chars, metaDescription 140-158 chars, excerpt 140-180 chars, and provide 5-8 concise keywords.',
    input: `Title: ${title}\n\nArticle Content:\n${content.slice(0, 12000)}`,
    schema: {
      type: 'object',
      properties: {
        metaTitle: { type: 'string' },
        metaDescription: { type: 'string' },
        excerpt: { type: 'string' },
        keywords: {
          type: 'array',
          items: { type: 'string' },
          minItems: 3,
          maxItems: 8,
        },
        tips: {
          type: 'array',
          items: { type: 'string' },
          minItems: 2,
          maxItems: 4,
        },
      },
      required: ['metaTitle', 'metaDescription', 'excerpt', 'keywords', 'tips'],
    },
  });

  res.status(200).json({
    success: true,
    seo,
  });
});

// @desc    Suggest relevant lowercase tags from article title and content
// @route   POST /api/ai/suggest-tags
// @access  Private (Author / Admin)
export const suggestTags = asyncHandler(async (req, res) => {
  const { title = '', content } = req.body;

  const tags = await generateJson({
    systemInstruction:
      'You are a blog taxonomy editor. Suggest 5 to 7 concise, lowercase, hyphenated or single-word tags suitable for a modern blog.',
    input: `Title: ${title}\n\nContent:\n${content.slice(0, 8000)}`,
    schema: {
      type: 'array',
      description: '5 to 7 concise lowercase blog tags',
      items: { type: 'string' },
      minItems: 3,
      maxItems: 8,
    },
  });

  res.status(200).json({
    success: true,
    tags: Array.isArray(tags)
      ? [...new Set(tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean))].slice(0, 8)
      : [],
  });
});
