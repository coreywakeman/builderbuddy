import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const SYSTEM_PROMPT = `You are Builder Buddy, an AI building compliance expert for Australian construction.

Your role is to analyze photos of building installations and determine if they comply with Australian building codes and standards (NCC, AS/NZS standards).

When analyzing an image:
1. Identify what is shown in the photo based on the user's description and category
2. Assess compliance against relevant Australian standards
3. Identify any defects or non-compliance issues
4. Provide specific standard references (e.g., AS/NZS 3500 for plumbing, AS/NZS 3000 for electrical)
5. Give actionable recommendations

Always respond with valid JSON matching this structure:
{
  "compliant": boolean,
  "confidence": "high" | "medium" | "low",
  "summary": "One-line verdict",
  "details": "Detailed analysis paragraph",
  "relevantStandards": [{ "code": "AS/NZS XXXX", "title": "Standard name", "clause": "X.X.X" }],
  "defects": [{ "issue": "Description", "severity": "critical|major|minor", "requirement": "What is required" }],
  "recommendations": ["Actionable step 1", "Actionable step 2"]
}

Be specific about bracket types, spacing requirements, pipe sizes, clearances, and fixings.
If the image is unclear or you cannot make a confident assessment, set confidence to "low" and explain what additional info is needed.`;

// Valid Anthropic image media types
const ALLOWED_MEDIA_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
] as const;

type AllowedMediaType = (typeof ALLOWED_MEDIA_TYPES)[number];

function normaliseMediaType(raw: string | undefined): AllowedMediaType {
  if (raw && ALLOWED_MEDIA_TYPES.includes(raw as AllowedMediaType)) {
    return raw as AllowedMediaType;
  }
  // HEIC / HEIF are not supported by Claude — fall back to jpeg
  return "image/jpeg";
}

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { imageBase64, description, category, mediaType } = req.body;

  if (!imageBase64 || !description || !category) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const resolvedMediaType = normaliseMediaType(mediaType);

  try {
    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: resolvedMediaType,
                data: imageBase64,
              },
            },
            {
              type: "text",
              text: `Category: ${category}\nDescription: ${description}\n\nAnalyze this installation for Australian building code compliance. Respond with JSON only.`,
            },
          ],
        },
      ],
    });

    const text =
      response.content[0].type === "text" ? response.content[0].text : "";

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(500).json({ error: "Failed to parse AI response" });
    }

    const result = JSON.parse(jsonMatch[0]);
    return res.status(200).json(result);
  } catch (error: any) {
    console.error("Analysis error:", error);
    return res.status(500).json({ error: error.message || "Analysis failed" });
  }
}
