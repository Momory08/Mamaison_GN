const express = require('express');
const router = express.Router();
const User = require('../models/User');
const authMiddleware = require("../middleware/authMiddleware");


router.get("/profile", authMiddleware, (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

// Ajouter un utilisateur
const bcrypt = require('bcrypt');

router.post('/register', async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.motdepasse, 10);
    const user = new User({ ...req.body, motdepasse: hashedPassword });
    await user.save();
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
  console.log(`Serveur démarré sur http://localhost:${PORT}`);

// Connexion simple (exemple à améliorer avec JWT)
router.post('/login', async (req, res) => {
  const { email, motdepasse } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: 'Identifiants invalides' });

  const isPasswordValid = await bcrypt.compare(motdepasse, user.motdepasse);
  if (!isPasswordValid) return res.status(401).json({ message: 'Mot de passe incorrect' });

  res.json(user);
});


module.exports = router;
