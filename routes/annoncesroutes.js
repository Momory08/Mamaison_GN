// routes/annonces.routes.js
const express = require('express');
const router = express.Router();
const Annonce = require('../models/Annonce');
const { verifyToken } = require('../middlewares/auth');

// Modifier une annonce
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const annonce = await Annonce.findById(req.params.id);
    if (!annonce) return res.status(404).json({ message: "Annonce introuvable" });

    if (annonce.utilisateur.toString() !== req.userId)
      return res.status(403).json({ message: "Non autorisé" });

    Object.assign(annonce, req.body);
    await annonce.save();
    res.json({ message: "Annonce modifiée", annonce });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
});

module.exports = router;
