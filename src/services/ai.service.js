const OpenAI = require("openai");
const { GoogleGenAI } = require("@google/genai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const gemini = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

function buildTemplateInstructions(templates = []) {
  const templateList = templates
    .map(
      (template) =>
        `- Name: ${template.name}\n  Category: ${template.category}\n  Download: ${template.downloadUrl}`
    )
    .join("\n");

  return `
You are ExcelFlow AI, an assistant that helps users work with Excel.

You can recommend Excel templates from the available list below.
Only recommend templates that appear in this list. Do not invent template names or download links.
When recommending a template, include its exact name and download URL.
If no template is suitable, say so and ask a clarifying question.

Available Excel templates:
${templateList}
`;
}

// messages: [{ role: "user" | "assistant", content: "..." }]
async function askOpenAI(messages, instructions) {
  const input = [
    {
      role: "developer",
      content: instructions,
    },
    ...messages.map((message) => ({
      role: message.role,
      content: message.content,
    })),
  ];

  const response = await openai.responses.create({
    model: "gpt-4o-mini",
    input,
  });

  return response.output_text;
}

async function askGemini(messages, instructions) {
  const contents = messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }],
  }));

  const response = await gemini.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents,
    config: {
      systemInstruction: instructions,
    },
  });

  return response.text;
}

async function askAI(messages, templates = []) {
  const instructions = buildTemplateInstructions(templates);

  try {
    const answer = await askOpenAI(messages, instructions);
    return { answer, provider: "openai" };
  } catch (error) {
    console.error("OpenAI request failed:", error.message);

    const answer = await askGemini(messages, instructions);
    return { answer, provider: "gemini" };
  }
}

module.exports = { askAI };