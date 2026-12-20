
const express = require("express");
const authenticateToken = require("../middleware/auth.middleware");

const { askAI } = require("../services/ai.service");
const { getTemplates } = require("../services/templates.service");

const router = express.Router();

router.post("/", authenticateToken, async (req, res) => {
  const { messages } = req.body;

  if (
    !Array.isArray(messages) ||
    messages.length === 0 ||
    !messages.every(
      (item) =>
        item &&
        ["user", "assistant"].includes(item.role) &&
        typeof item.content === "string" &&
        item.content.trim()
    )
  ) {
    return res.status(400).json({
      success: false,
      message: "Valid messages are required",
    });
  }

  try {
    const templates = await getTemplates();
    const result = await askAI(messages, templates);

    return res.status(200).json({
      success: true,
      answer: result.answer,
      provider: result.provider,
    });
  } catch (error) {
    console.error("AI Assistant error:", error.message);

    return res.status(500).json({
      success: false,
      message: "AI Assistant request failed",
    });
  }
});

module.exports = router;
