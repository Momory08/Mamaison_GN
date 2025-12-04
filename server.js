require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");
const path = require("path");


const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));
app.use(express.static("public"));

// MongoDB connection
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log("✅ Connecté à MongoDB Atlas"))
  .catch((err) => console.error("Erreur MongoDB:", err));

// Modèle utilisateur
const User = require("./models/User");
// Route d'inscription
app.post("/api/users/register", async (req, res) => {
  const { nom, email, motdepasse } = req.body;

  if (!nom || !email || !motdepasse) {
    return res.status(400).json({ message: "Tous les champs sont requis." });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Cet email est déjà utilisé." });
    }

    const hashedPassword = await bcrypt.hash(motdepasse, 10);

    const newUser = new User({ name:nom, email, password:hashedPassword });
    await newUser.save().then(user => {
      console.log("User saved:", user);
    }).catch(err => {
      console.error("Error saving user:", err);
    });

    // Tu pourrais générer un vrai token ici avec JWT
    res.status(200).json({
      message: "Utilisateur enregistré avec succès.",
      token: "FAKE_TOKEN_TEST"
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur lors de l'inscription." });
  }
});

// Autres routes
const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

const annoncesRoutes = require("./routes/annonces");
app.use("/api/annonces", annoncesRoutes);

// Démarrage serveur
app.listen(PORT, () => {
  console.log(`Serveur lancé sur le port ${PORT}`);
});
