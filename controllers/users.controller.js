// controllers/users.controller.js
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "jwt_secret_maison";

exports.register = async (req, res) => {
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
};

exports.login = async (req, res) => {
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
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-motdepasse");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};
exports.updateProfile = async (req, res) => {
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
};