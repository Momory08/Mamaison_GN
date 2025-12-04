const jwt = require('jsonwebtoken');
const SECRET = "ton_secret_jwt";

module.exports = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token manquant" });
  }
  const token = auth.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: "Token invalide" });
  }
};

// middleware d'authentification
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  const user = verifyToken(token); // JWT.decode + vérification
  if (!user) return res.status(401).json({ message: "Non autorisé" });
  req.user = user; // { id, nom, email }
  next();
}
