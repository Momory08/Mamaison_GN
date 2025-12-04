const express = require("express");
const router = express.Router();
const { ObjectId } = require("mongodb");
const auth = require("../middlewares/auth");
const db = require("../db");
const multer = require("multer");
const path = require("path");

// Configuration Multer avec limite taille et filtre types de fichiers
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname))
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 Mo max
  fileFilter: (req, file, cb) => {
    const allowedExt = [".jpg", ".jpeg", ".png", ".webp"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowedExt.includes(ext)) {
      return cb(new Error("Seuls les fichiers JPG, PNG et WEBP sont autorisés"));
    }
    cb(null, true);
  }
});

/**
 * Récupérer toutes les annonces
 */
router.get("/", async (req, res) => {
  try {
    const annonces = await db.collection("annonces").find().sort({ date: -1 }).toArray();
    res.json(annonces);
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de la récupération des annonces" });
  }
});

/**
 * Récupérer une annonce par ID
 */
router.get("/:id", async (req, res) => {
  try {
    const annonce = await db.collection("annonces").findOne({ _id: new ObjectId(req.params.id) });
    if (!annonce) return res.status(404).json({ message: "Annonce introuvable" });
    res.json(annonce);
  } catch (err) {
    res.status(400).json({ message: "ID invalide" });
  }
});

/**
 * Créer une nouvelle annonce (authentification requise)
 */
router.post("/", auth, upload.array("photos", 5), async (req, res) => {
  try {
    const { titre, description, prix, localisation, categorie, coordonnees } = req.body;

    const images = req.files.map(file => `/uploads/${file.filename}`);
    const prixNum = parseInt(prix);
    const coordParsed = typeof coordonnees === "string" ? JSON.parse(coordonnees) : coordonnees;

    const nouvelleAnnonce = {
      titre,
      description,
      prix: isNaN(prixNum) ? 0 : prixNum,
      localisation,
      categorie,
      coordonnees: coordParsed,
      images,
      auteur: {
        id: req.user.id,
        nom: req.user.nom,
        email: req.user.email
      },
      date: new Date()
    };

    const result = await db.collection("annonces").insertOne(nouvelleAnnonce);
    res.status(201).json({ message: "Annonce créée", id: result.insertedId });
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la création de l'annonce", error: err.message });
  }
});

/**
 * Modifier une annonce (authentification requise)
 */
router.put("/:id", auth, upload.array("photos", 5), async (req, res) => {
  try {
    const { titre, description, prix, localisation, categorie, coordonnees } = req.body;
    const id = req.params.id;

    const annonce = await db.collection("annonces").findOne({ _id: new ObjectId(id) });
    if (!annonce) return res.status(404).json({ message: "Annonce introuvable" });

    if (annonce.auteur.id !== req.user.id) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const newImages = req.files.length > 0
      ? req.files.map(file => `/uploads/${file.filename}`)
      : annonce.images;

    const prixNum = parseInt(prix);
    const coordParsed = typeof coordonnees === "string" ? JSON.parse(coordonnees) : coordonnees;

    await db.collection("annonces").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          titre,
          description,
          prix: isNaN(prixNum) ? 0 : prixNum,
          localisation,
          categorie,
          coordonnees: coordParsed,
          images: newImages,
          date: new Date()
        }
      }
    );

    res.json({ message: "Annonce mise à jour" });
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la mise à jour", error: err.message });
  }
});

/**
 * Supprimer une annonce (authentification requise)
 */
router.delete("/:id", auth, async (req, res) => {
  try {
    const id = req.params.id;

    const annonce = await db.collection("annonces").findOne({ _id: new ObjectId(id) });
    if (!annonce) return res.status(404).json({ message: "Annonce introuvable" });

    if (annonce.auteur.id !== req.user.id) {
      return res.status(403).json({ message: "Suppression refusée" });
    }

    await db.collection("annonces").deleteOne({ _id: new ObjectId(id) });
    res.json({ message: "Annonce supprimée" });
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la suppression", error: err.message });
  }
});

module.exports = router;
