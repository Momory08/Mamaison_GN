const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  expediteur: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  destinataire: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  texte: String,
  annonceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Annonce' },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Message', messageSchema);
