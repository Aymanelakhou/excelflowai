const express = require("express");
const { getTemplates } = require("../services/templates.service");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const templates = await getTemplates();

    return res.status(200).json({
      success: true,
      count: templates.length,
      templates,
    });
  } catch (error) {
    console.error("Templates API error:", error.message);

    return res.status(502).json({
      success: false,
      message: "Unable to retrieve templates from GitHub",
      error: error.message,
    });
  }
});

module.exports = router;