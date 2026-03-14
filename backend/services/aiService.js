const OpenAI = require("openai");

const MOCK_WARNING = "[MOCK] No OPENAI_API_KEY set — returning simulated analysis.";

/**
 * Image analysis prompt for OpenAI gpt-4o vision.
 */
const IMAGE_PROMPT = `You are an art originality expert. Analyse this artwork and return ONLY a JSON object:
{
  "originalityScore": number (0-100, where 100 = completely original),
  "verdict": "ORIGINAL" | "DERIVATIVE" | "SUSPICIOUS",
  "reasoning": string (2-3 sentences),
  "styleInfluences": string[] (artists/movements it resembles, max 3),
  "confidence": number (0-100)
}
Be strict. Common stock-photo compositions score low. Unique art scores high.`;

/**
 * Text/document analysis prompt for gpt-4o-mini.
 */
const TEXT_PROMPT = `You are an intellectual property originality expert. Analyse this content and return ONLY a JSON object:
{
  "originalityScore": number (0-100, where 100 = completely original),
  "verdict": "ORIGINAL" | "DERIVATIVE" | "SUSPICIOUS",
  "reasoning": string (2-3 sentences),
  "styleInfluences": string[] (sources/styles it resembles, max 3),
  "confidence": number (0-100)
}
Be strict. Boilerplate or templated content scores low. Unique intellectual property scores high.`;

/**
 * Determine if a MIME type is an image.
 */
function isImageMime(mime) {
    return mime && mime.startsWith("image/");
}

/**
 * Generate a deterministic mock result for demo mode.
 */
function getMockResult(fileName) {
    const seed = fileName.length * 7 + 42;
    const score = Math.min(95, Math.max(30, seed % 100));
    let verdict = "ORIGINAL";
    if (score < 41) verdict = "SUSPICIOUS";
    else if (score < 71) verdict = "DERIVATIVE";

    return {
        originalityScore: score,
        verdict,
        reasoning: `Mock analysis of "${fileName}". This is a simulated result because no OpenAI API key is configured. In production, GPT-4o Vision would perform deep style analysis.`,
        styleInfluences: ["Simulated Style A", "Simulated Style B"],
        confidence: 75,
        mock: true,
        warning: MOCK_WARNING,
    };
}

/**
 * Analyse a file for originality using OpenAI.
 * Falls back to mock result if OPENAI_API_KEY is not configured.
 *
 * @param {Buffer} fileBuffer  - The file contents.
 * @param {string} fileName    - Original file name.
 * @param {string} mimeType    - MIME type of the file.
 * @returns {Promise<object>}  Analysis result.
 */
async function analyseFile(fileBuffer, fileName, mimeType) {
    /* ── Mock mode ── */
    if (!process.env.OPENAI_API_KEY) {
        console.error(MOCK_WARNING);
        return getMockResult(fileName);
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    try {
        if (isImageMime(mimeType)) {
            return await analyseImage(openai, fileBuffer, mimeType);
        }
        return await analyseText(openai, fileBuffer, fileName);
    } catch (err) {
        console.error(`AI analysis failed: ${err.message}`);
        /* Graceful fallback: return mock with error flag */
        return {
            ...getMockResult(fileName),
            error: err.message,
            warning: `AI service error — returning mock result. ${err.message}`,
        };
    }
}

/**
 * Send image to GPT-4o Vision for analysis.
 */
async function analyseImage(openai, buffer, mimeType) {
    const base64 = buffer.toString("base64");
    const dataUrl = `data:${mimeType};base64,${base64}`;

    const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
            {
                role: "user",
                content: [
                    { type: "text", text: IMAGE_PROMPT },
                    { type: "image_url", image_url: { url: dataUrl, detail: "high" } },
                ],
            },
        ],
        max_tokens: 500,
        temperature: 0.3,
    });

    return parseAIResponse(response);
}

/**
 * Send text content to gpt-4o-mini for analysis.
 */
async function analyseText(openai, buffer, fileName) {
    const text = buffer.toString("utf-8").slice(0, 8000); // Limit to 8k chars

    const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
            {
                role: "user",
                content: `${TEXT_PROMPT}\n\nFilename: ${fileName}\n\nContent:\n${text}`,
            },
        ],
        max_tokens: 500,
        temperature: 0.3,
    });

    return parseAIResponse(response);
}

/**
 * Parse the AI response and extract JSON.
 */
function parseAIResponse(response) {
    const raw = response.choices[0]?.message?.content || "";

    /* Try to extract JSON from the response */
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
        throw new Error("AI did not return valid JSON");
    }

    const parsed = JSON.parse(jsonMatch[0]);

    /* Validate required fields */
    if (typeof parsed.originalityScore !== "number") {
        throw new Error("Missing originalityScore in AI response");
    }

    return {
        originalityScore: Math.round(Math.min(100, Math.max(0, parsed.originalityScore))),
        verdict: ["ORIGINAL", "DERIVATIVE", "SUSPICIOUS"].includes(parsed.verdict)
            ? parsed.verdict
            : parsed.originalityScore >= 71
                ? "ORIGINAL"
                : parsed.originalityScore >= 41
                    ? "DERIVATIVE"
                    : "SUSPICIOUS",
        reasoning: parsed.reasoning || "No reasoning provided.",
        styleInfluences: Array.isArray(parsed.styleInfluences) ? parsed.styleInfluences.slice(0, 3) : [],
        confidence: typeof parsed.confidence === "number" ? Math.round(parsed.confidence) : 70,
        mock: false,
    };
}

module.exports = { analyseFile };
