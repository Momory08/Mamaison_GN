const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const { verifyToken } = require('../middlewares/auth');

// POST : envoyer un message
router.post('/', verifyToken, async (req, res) => {
  try {
    const { destinataire, texte, annonceId } = req.body;

    const nouveauMessage = new Message({
      expediteur: req.user.id, // récupéré via le token
      destinataire,
      texte,
      annonceId,
      date: new Date()
    });

    await nouveauMessage.save();
    res.status(201).json({ message: "Message envoyé avec succès" });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

module.exports = router;
// GET : récupérer les messages de l'utilisateur connecté
router.get('/', verifyToken, async (req, res) => {
  try {
    const messages = await Message.find({ destinataire: req.user.id })
      .populate('expediteur', 'nom email')
      .sort({ date: -1 });

    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur lors de la récupération des messages" });
  }
});