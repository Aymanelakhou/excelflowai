const express = require("express");
const router = express.Router();
const { forgotPassword } = require("../controllers/auth.controller");


const {
  register,
  login,
  getMe
} = require("../controllers/auth.controller");

const authenticateToken = require("../middleware/auth.middleware");
router.post("/forgot-password", forgotPassword);
router.post("/register", register);
router.post("/login", login);
router.get("/me", authenticateToken, getMe);

module.exports = router;