// services/anthropic.js
// Central service for calling the Anthropic Claude API

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-20250514';

/**
 * Low-level fetch wrapper for the Anthropic Messages API.
 * @param {string} userPrompt
 * @param {object} options
 * @param {string} [options.system]    - Optional system prompt
 * @param {number} [options.maxTokens] - Default 1500
 * @returns {Promise<string>} Raw text response
 */
export async function callClaude(userPrompt, { system = '', maxTokens = 1500 } = {}) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not configured on the server.');

  const body = {
    model: MODEL,
    max_tokens: maxTokens,
    messages: [{ role: 'user', content: userPrompt }],
  };
  if (system) body.system = system;

  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok || data.error) {
    const msg = data.error?.message || `Anthropic API error ${response.status}`;
    throw new Error(msg);
  }

  return data.content.map(block => block.text || '').join('');
}

/**
 * Calls Claude and parses the response as JSON.
 * Uses a system prompt that forces JSON-only output.
 * @param {string} userPrompt
 * @param {number} [maxTokens]
 * @returns {Promise<object>}
 */


// export async function callClaudeJSON(userPrompt, maxTokens = 1500) {
//   const system =
//     'You are a JSON-only API. Respond ONLY with valid JSON. ' +
//     'No markdown code fences, no explanation, no extra text whatsoever.';
//   const raw = await callClaude(userPrompt, { system, maxTokens });
//   // Strip any accidental markdown fences that slip through
//   const clean = raw.replace(/```json|```/g, '').trim();
//   return JSON.parse(clean);
// }


    // adding try catch to handle JSON parsing errors gracefully, which can happen if the model doesn't follow instructions perfectly or if there's an upstream issue
export async function callClaudeJSON(userPrompt, maxTokens = 1500) {
  const system =
    'You are a JSON-only API. Respond ONLY with valid JSON. ' +
    'No markdown code fences, no explanation, no extra text whatsoever.';
  let raw = null; 
  try {
    raw = await callClaude(userPrompt, { system, maxTokens });     // if raw is not valid JSON, it will throw in the next line
    const clean = raw.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch (error) {
    // Catch parsing errors or upstream network errors
    console.error("Failed to parse Claude response as JSON:", error.message);  
    if (error.message.toLowerCase().includes('credit') || error.message.toLowerCase().includes('balance')) {
      throw error; // Pass it up so the backend router's catch block can catch it and send a 402/500
    }
  // Return a structured fallback object so your app doesn't crash
    return {
      error: true,
      message: "Invalid JSON received from AI model.",
      rawResponse: raw || null
    };
  }
}