function errorHandler(err, req, res, next) {
  console.error("API Error:", err.message);

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      success: false,
      message: "File exceeds the 10 MB upload limit.",
    });
  }

  if (err.code === "LIMIT_FILE_COUNT") {
    return res.status(400).json({
      success: false,
      message: "Only one file can be uploaded at a time.",
    });
  }

  if (err.message === "Unsupported file type") {
    return res.status(415).json({
      success: false,
      message: "Only XLSX and CSV files are supported.",
    });
  }

  return res.status(500).json({
    success: false,
    message: "An unexpected server error occurred.",
  });
}

module.exports = errorHandler;
