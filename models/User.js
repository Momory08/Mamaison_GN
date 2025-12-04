// const mongoose = require('mongoose');

// const userSchema = new mongoose.Schema({
//   nom: String,
//   email: { type: String, unique: true },
//   motdepasse: String,
//   role: { type: String, enum: ['proprietaire', 'locataire', 'admin'], default: 'locataire' }
// }, { timestamps: true });

// module.exports = mongoose.model('User', userSchema);


const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
