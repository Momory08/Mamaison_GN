const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();

const userRoutes = require('./routes/users');
const annonceRoutes = require('./routes/annonces');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connexion à MongoDB réussie'))
  .catch(err => console.error('Erreur MongoDB:', err));

app.use('/api/users', userRoutes);
app.use('/api/annonces', annonceRoutes);

app.listen(process.env.PORT, () => {
  console.log(`🚀 Serveur en cours sur http://localhost:${process.env.PORT}`);
});
