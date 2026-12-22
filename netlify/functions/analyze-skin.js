// Netlify Function: asks Claude to SUGGEST answers about skin from one photo.
// The API key is kept here on the server (environment variable), never in the website code.
//
// Needs these environment variables in Netlify (Site configuration > Environment variables):
//   ANTHROPIC_API_KEY  (required)  your key from console.anthropic.com
//   ALLOWED_ORIGIN     (recommended) e.g. https://your-site.netlify.app  – blocks other websites
//   ANTHROPIC_MODEL    (optional)  defaults to claude-sonnet-5-5
//
// The photo is not saved or logged by this function.

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";
const MAX_BASE64_LENGTH = 1500000; // about 1.1 MB, the website sends a 768px photo (much smaller)

// The only values the AI may return (same as questions.js)
const ALLOWED = {
  skinType: ["normal", "dry", "oily", "combination", "unsure"],
  problems: ["acne", "pores", "sebum", "dehydrated", "dry-peeling", "redness", "pigment-spots", "fine-lines", "dull", "acne-marks"],
  blackheads: ["very-often", "sometimes", "t-zone", "no"],
  acne: ["red", "white", "none"]
};

const SYSTEM_PROMPT = [
  "You help the questionnaire of a natural skincare shop.",
  "You receive one photo that should show a person's face. Estimate ONLY what is visibly apparent.",
  "Reply with ONLY a JSON object and no other text, in exactly this shape:",
  '{"skinType": one of ' + JSON.stringify(ALLOWED.skinType) + ",",
  ' "problems": an array of at most 4 items from ' + JSON.stringify(ALLOWED.problems) + ",",
  ' "blackheads": one of ' + JSON.stringify(ALLOWED.blackheads) + ",",
  ' "acne": one of ' + JSON.stringify(ALLOWED.acne) + "}",
  'If the image does not clearly show human facial skin, or is too dark or blurry, reply exactly {"error":"no_skin"}.',
  'Use "unsure" for skinType when it is not clear, "none" for acne when no acne is visible, and [] for problems when none are visible.',
  "Do not identify the person. Do not guess age, gender, ethnicity or health conditions. Do not give medical advice."
].join("\n");

function reply(statusCode, body) {
  return { statusCode, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

// Keeps only allowed values, whatever the AI wrote
function sanitize(raw) {
  const clean = {};
  if (!raw || typeof raw !== "object") return clean;
  if (ALLOWED.skinType.includes(raw.skinType)) clean.skinType = raw.skinType;
  if (Array.isArray(raw.problems)) {
    const list = Array.from(new Set(raw.problems.filter((p) => ALLOWED.problems.includes(p)))).slice(0, 4);
    if (list.length > 0) clean.problems = list;
  }
  if (ALLOWED.blackheads.includes(raw.blackheads)) clean.blackheads = raw.blackheads;
  if (ALLOWED.acne.includes(raw.acne)) clean.acne = raw.acne;
  return clean;
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return reply(405, { error: "method_not_allowed" });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return reply(503, { error: "not_configured" });

  const allowedOrigin = process.env.ALLOWED_ORIGIN;
  const origin = event.headers && event.headers.origin;
  if (allowedOrigin && origin !== allowedOrigin) return reply(403, { error: "forbidden" });

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch (error) {
    return reply(400, { error: "bad_request" });
  }
  const image = body.image;
  if (typeof image !== "string" || image.length === 0 || image.length > MAX_BASE64_LENGTH || !/^[A-Za-z0-9+/=]+$/.test(image)) {
    return reply(400, { error: "bad_image" });
  }

  let apiResponse;
  try {
    apiResponse = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 300,
        system: SYSTEM_PROMPT,
        messages: [{
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: "image/jpeg", data: image } },
            { type: "text", text: "Fill in the JSON for this photo." }
          ]
        }]
      }),
      signal: AbortSignal.timeout(9000)
    });
  } catch (error) {
    return reply(502, { error: "upstream_unreachable" });
  }

  if (apiResponse.status === 429) return reply(429, { error: "busy" });
  if (!apiResponse.ok) {
    console.error("Anthropic API status:", apiResponse.status); // status only, never the photo
    return reply(502, { error: "upstream_error" });
  }

  try {
    const data = await apiResponse.json();
    const text = (data.content || []).filter((block) => block.type === "text").map((block) => block.text).join("");
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return reply(200, { error: "no_skin" });
    const parsed = JSON.parse(match[0]);
    if (parsed.error) return reply(200, { error: "no_skin" });
    const answers = sanitize(parsed);
    if (Object.keys(answers).length === 0) return reply(200, { error: "no_skin" });
    return reply(200, { answers });
  } catch (error) {
    return reply(502, { error: "bad_ai_reply" });
  }
};

exports.sanitize = sanitize;
