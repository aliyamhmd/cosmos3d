const express = require('express');
const cors = require('cors');
const { OAuth2Client } = require('google-auth-library');

const app = express();
const PORT = process.env.PORT || 3000;

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '456287912567-uqm6jmskuk5q3lda3uculdi68hcu07l9.apps.googleusercontent.com';
const oauthClient = new OAuth2Client(GOOGLE_CLIENT_ID);

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || 'aliyamhmd1207@gmail.com')
  .split(',')
  .map((e) => e.trim());

app.use(cors());
app.use(express.json());

const fs = require('fs');
const path = require('path');

const PLANETS_FILE = path.join(__dirname, 'planets.json');
let planets = JSON.parse(fs.readFileSync(PLANETS_FILE, 'utf8'));

let quizScores = [];

function authorizeRole(...allowedRoles) {
  return (req, res, next) => {
    const userRole = req.headers['x-user-role'] || 'guest';
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Akses ditolak! Role '${userRole}' tidak diizinkan mengakses fitur ini.`
      });
    }
    next();
  };
}

app.get('/', (req, res) => {
  res.json({ status: 'COSMOS3D Backend API Running on Ubuntu' });
});

app.post('/api/auth/google', async (req, res) => {
  const { credential } = req.body;
  if (!credential) {
    return res.status(400).json({ success: false, message: 'Token Google tidak ditemukan.' });
  }

  try {
    const ticket = await oauthClient.verifyIdToken({
      idToken: credential,
      audience: GOOGLE_CLIENT_ID
    });
    const payload = ticket.getPayload();
    const normalizedEmail = payload.email.toLowerCase();
    const isAdmin = ADMIN_EMAILS.map((e) => e.toLowerCase()).includes(normalizedEmail);
    const role = isAdmin ? 'admin' : 'student';

    res.json({
      success: true,
      user: {
        name: payload.name,
        email: payload.email,
        picture: payload.picture,
        role
      }
    });
  } catch (error) {
    res.status(401).json({ success: false, message: 'Token Google tidak valid atau kedaluwarsa.' });
  }
});

app.get('/api/planets', (req, res) => {
  res.json({ success: true, data: planets });
});

app.post('/api/quiz/submit', authorizeRole('student', 'admin'), (req, res) => {
  const { planetId, answer, userName } = req.body;
  const planet = planets.find((p) => p.id === planetId);
  if (!planet) return res.status(404).json({ success: false, message: 'Planet tidak ditemukan.' });

  const isCorrect = answer.trim().toLowerCase().includes(planet.quiz.answer.toLowerCase());
  const points = isCorrect ? 100 : 0;
  if (isCorrect) quizScores.push({ user: userName || 'Student', planet: planet.name, points, date: new Date() });

  res.json({ success: true, isCorrect, correctAnswer: planet.quiz.answer, points });
});

app.put('/api/planets/:id', authorizeRole('admin'), (req, res) => {
  const { id } = req.params;
  const { desc, question, answer } = req.body;
  const idx = planets.findIndex((p) => p.id === id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Planet tidak ditemukan.' });

  planets[idx].desc = desc;
  planets[idx].quiz = { question, answer };
  res.json({ success: true, message: `Materi & Kuis ${planets[idx].name} berhasil diupdate!`, data: planets[idx] });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 COSMOS3D Backend berjalan di http://localhost:${PORT}`);
  });
}

module.exports = app;