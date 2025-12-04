// const mongoose = require('mongoose');

// const annonceSchema = new mongoose.Schema({
//   titre: String,
//   description: String,
//   prix: Number,
//   localisation: String,
//   surface: Number,
//   photos: [String],
//   utilisateur: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
// }, { timestamps: true });

// module.exports = mongoose.model('Annonce', annonceSchema);


const mongoose = require("mongoose");

const annonceSchema = new mongoose.Schema({
  utilisateurId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  titre: String,
  type: String, // location, vente, colocation
  localisation: String,
  prix: Number,
  description: String,
  photos: [String],
}, { timestamps: true });

module.exports = mongoose.model("Annonce", annonceSchema);
