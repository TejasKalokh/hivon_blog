import { GoogleGenAI } from '@google/genai';

/**
 * AI Summary Generation using Google Gemini Flash model (free tier).
 *
 * Cost optimization strategies:
 * 1. Uses Gemini 2.0 Flash — free tier, fast, low cost
 * 2. Truncates body to ~2000 chars to minimize input tokens
 * 3. Concise prompt to reduce token usage
 * 4. Summary generated ONCE at post creation, stored in DB
 * 5. Never regenerated on post edit
 * 6. Graceful fallback if API fails
 */

const MAX_BODY_LENGTH = 2000;
const FALLBACK_SUMMARY_LENGTH = 200;

/**
 * Generates a ~200-word AI summary of a blog post.
 * @param {string} title - The post title
 * @param {string} body - The post body content
 * @returns {Promise<string>} The generated summary or fallback
 */
export async function generateSummary(title, body) {
  try {
    // Validate API key exists
    if (!process.env.GOOGLE_AI_API_KEY) {
      console.warn('GOOGLE_AI_API_KEY not configured, using fallback summary');
      return createFallbackSummary(body);
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_AI_API_KEY });

    // Truncate body to reduce token usage
    const truncatedBody =
      body.length > MAX_BODY_LENGTH
        ? body.substring(0, MAX_BODY_LENGTH) + '...'
        : body;

    const prompt = `Write a concise summary (approximately 200 words) of the following blog post. The summary should capture the main points and be engaging for readers.

Title: ${title}

Content: ${truncatedBody}

Summary:`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
    });

    const summary = response.text?.trim();

    if (!summary) {
      console.warn('Empty AI response, using fallback summary');
      return createFallbackSummary(body);
    }

    return summary;
  } catch (error) {
    console.error('AI summary generation failed:', error.message);
    return createFallbackSummary(body);
  }
}

/**
 * Creates a fallback summary from the first ~200 words of the post body.
 * Used when the AI API fails or is unavailable.
 */
function createFallbackSummary(body) {
  const words = body.split(/\s+/);
  const summaryWords = words.slice(0, FALLBACK_SUMMARY_LENGTH);
  const summary = summaryWords.join(' ');
  return words.length > FALLBACK_SUMMARY_LENGTH ? summary + '...' : summary;
}
