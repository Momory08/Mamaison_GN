// routes/userData.js
const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/auth');

router.get('/profil', verifyToken, (req, res) => {
  res.json({ message: `Bienvenue ${req.user.nom}`, utilisateur: req.user });
});

module.exports = router;
