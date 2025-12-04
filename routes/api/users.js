// routes/api/users.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Annonce = require('../models/Annonce');
const { register } = require('../../controllers/users.controller');


// post pour l'inscription
router.post('/register', registerUser, async (req, res) => {
  const { nom, email, motdepasse } = req.body;

  try {
    const userExist = await User.findOne({ email });
    if (userExist) return res.status(400).json({ message: "Cet e-mail est déjà utilisé." });

    const hash = await bcrypt.hash(motdepasse, 10);

    const newUser = new User({ nom, email, motdepasse: hash });
    await newUser.save();

    const token = jwt.sign({ id: newUser._id }, JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({ token });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
});

// POST pour la connexion
router.post('/login', async (req, res) => {
  const { email, motdepasse } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "E-mail invalide." });

    const isMatch = await bcrypt.compare(motdepasse, user.motdepasse);
    if (!isMatch) return res.status(400).json({ message: "Mot de passe incorrect." });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
});

// GET pour récupérer le profil de l'utilisateur connecté
router.get('/me', verifierToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-motdepasse");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
});


// put pour mettre à jour le profil de l'utilisateur connecté
router.put('/me', verifierToken, async (req, res) => {
  const { nom, email } = req.body;

  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "Utilisateur non trouvé." });

    user.nom = nom || user.nom;
    user.email = email || user.email;

    await user.save();
    res.json({ message: "Profil mis à jour.", user });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
});


// GET annonces de l'utilisateur connecté
router.get('/mes-annonces', verifierToken, async (req, res) => {
  try {
    const annonces = await Annonce.find({ userId: req.userId });
    res.json(annonces);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
});

// GET favoris de l'utilisateur connecté
router.get('/favoris', async (req, res) => {
  try {
    const userId = req.user.id; // Nécessite un middleware auth
    const user = await User.findById(userId).populate('favoris');
    res.json(user.favoris);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur favoris' });
  }
});

// GET messages de l'utilisateur connecté
router.get('/messages', async (req, res) => {
  try {
    const userId = req.user.id; // Nécessite auth
    const user = await User.findById(userId);
    res.json(user.messages); // suppose un champ messages dans User
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur messages' });
  }
});

module.exports = router;
