// routes/auth.routes.js
const express = require("express");
const router = express.Router();
const { register, login, getProfile } = require("../controllers/users.controller");
const verifierToken = require("../middlewares/verifierToken");

// Route pour inscription
router.post("/register", register);

// Route pour connexion
router.post("/login", login);

// Route pour récupérer le profil connecté
router.get("/me", verifierToken, getProfile);

module.exports = router;
