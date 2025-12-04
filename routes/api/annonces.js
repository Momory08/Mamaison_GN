// routes/api/annonces.js
router.get('/:id', async (req, res) => {
  try {
    const annonce = await Annonce.findById(req.params.id);
    res.json(annonce);
  } catch (err) {
    res.status(404).json({ error: 'Annonce non trouvée' });
  }
});
// Mettre à jour une annonce
router.put('/:id', async (req, res) => {
  try {
    const annonce = await Annonce.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!annonce) {
      return res.status(404).json({ error: 'Annonce non trouvée' });
    }
    res.json(annonce);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur lors de la mise à jour' });
  }
});


app.post("/api/annonces", authMiddleware, upload.array("photos", 5), async (req, res) => {
  const { titre, description, prix, localisation, categorie, coordonnees } = req.body;
  const images = req.files.map(file => `/uploads/${file.filename}`);

  const nouvelleAnnonce = {
    titre,
    description,
    prix,
    localisation,
    categorie,
    coordonnees,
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
});

app.get("/api/annonces/:id", async (req, res) => {
  const id = req.params.id;
  const annonce = await db.collection("annonces").findOne({ _id: new ObjectId(id) });
  if (!annonce) return res.status(404).json({ message: "Annonce introuvable" });
  res.json(annonce);
});

