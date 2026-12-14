const express = require('express');
const cors = require('cors');
const { OAuth2Client } = require('google-auth-library');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. TEMPEL CLIENT ID DARI GOOGLE CLOUD CONSOLE DI SINI:
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '456287912567-uqm6jmskuk5q3lda3uculdi68hcu07l9.apps.googleusercontent.com';
const oauthClient = new OAuth2Client(GOOGLE_CLIENT_ID);

// 2. HANYA EMAIL DI SINI YANG JADI ADMIN:
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || 'aliyamhmd1207@gmail.com')
  .split(',')
  .map((e) => e.trim());

app.use(cors());
app.use(express.json());

let planets = [
  {
    id: 'sun', name: 'Matahari', type: 'Bintang Pusat (Katai Kuning G2V)',
    radius: 3.2, distance: 0, speed: 0, color: 0xf59e0b, hex: '#f59e0b',
    diameter: '1.392.700 km', distText: '0 km (Pusat)', temp: '5.500 °C (Permukaan)',
    desc: 'Matahari adalah bintang raksasa di pusat Tata Surya yang menyumbang sekitar 99,86% dari total massa seluruh Tata Surya. Tersusun atas 73% gas Hidrogen dan 25% Helium, Matahari menghasilkan energi panas dan cahaya yang sangat besar melalui reaksi fusi nuklir di bagian intinya—di mana atom hidrogen digabungkan menjadi helium pada suhu 15 juta derajat Celsius. Cahaya dari Matahari membutuhkan waktu sekitar 8 menit 20 detik untuk sampai ke permukaan Bumi.',
    quiz: { question: 'Reaksi apa yang terjadi di inti Matahari untuk menghasilkan energi cahaya dan panas?', answer: 'Fusi nuklir' }
  },
  {
    id: 'mercury', name: 'Merkurius', type: 'Planet Terestrial (Batuan)',
    radius: 0.5, distance: 6, speed: 0.025, color: 0x94a3b8, hex: '#94a3b8',
    diameter: '4.879 km', distText: '57,9 Juta km', temp: '167 °C (Rata-rata)',
    desc: 'Merkurius adalah planet terkecil di Tata Surya sekaligus yang paling dekat dengan Matahari. Karena jaraknya yang sangat dekat, Merkurius hanya membutuhkan waktu 88 hari Bumi untuk menyelesaikan satu kali revolusi mengelilingi Matahari. Meski paling dekat dengan Matahari, Merkurius bukanlah planet terpanas karena tidak memiliki atmosfer tebal untuk memerangkap panas—suhunya bisa mencapai 430 °C pada siang hari dan anjlok hingga -180 °C pada malam hari. Permukaannya dipenuhi kawah akibat tumbukan asteroid.',
    quiz: { question: 'Berapa hari waktu yang dibutuhkan Merkurius untuk satu kali revolusi mengelilingi Matahari?', answer: '88' }
  },
  {
    id: 'venus', name: 'Venus', type: 'Planet Terestrial (Batuan)',
    radius: 0.85, distance: 8.5, speed: 0.018, color: 0xfde047, hex: '#fde047',
    diameter: '12.104 km', distText: '108,2 Juta km', temp: '464 °C',
    desc: 'Venus sering dijuluki sebagai "Bintang Kejora" atau kembaran Bumi karena ukuran dan massanya yang hampir serupa dengan Bumi. Namun, Venus merupakan planet terpanas di Tata Surya dengan suhu permukaan mencapai 464 °C. Panas ekstrem ini disebabkan oleh efek rumah kaca tak terkendali akibat atmosfernya yang sangat tebal dan didominasi oleh gas karbon dioksida (sekitar 96%) serta awan asam sulfat pekat. Uniknya, Venus berotasi dari timur ke barat (rotasi retrograde), kebalikan dari sebagian besar planet lainnya.',
    quiz: { question: 'Gas apa yang mendominasi atmosfer Venus sehingga memicu efek rumah kaca ekstrem?', answer: 'Karbon dioksida' }
  },
  {
    id: 'earth', name: 'Bumi', type: 'Planet Terestrial (Batuan)',
    radius: 0.9, distance: 11.5, speed: 0.014, color: 0x3b82f6, hex: '#3b82f6',
    diameter: '12.742 km', distText: '149,6 Juta km (1 SA)', temp: '15 °C',
    desc: 'Bumi adalah planet ketiga dari Matahari dan satu-satunya objek astronomi yang diketahui mendukung kehidupan. Sekitar 71% permukaan Bumi tertutup oleh perairan (lautan), sementara 29% sisanya berupa daratan benua dan pulau. Atmosfer Bumi kaya akan Nitrogen (78%) dan Oksigen (21%) yang melindungi makhluk hidup dari radiasi ultraviolet berbahaya serta meteorid. Bumi memiliki satu satelit alami bernama Bulan yang memengaruhi fenomena pasang surut air laut dan menstabilkan kemiringan sumbu rotasi Bumi.',
    quiz: { question: 'Apa nama satelit alami yang dimiliki oleh planet Bumi?', answer: 'Bulan' }
  },
  {
    id: 'mars', name: 'Mars', type: 'Planet Terestrial (Batuan)',
    radius: 0.65, distance: 14.5, speed: 0.011, color: 0xef4444, hex: '#ef4444',
    diameter: '6.779 km', distText: '227,9 Juta km', temp: '-65 °C',
    desc: 'Mars dikenal luas dengan julukan Planet Merah karena warna permukaannya yang kemerahan akibat tingginya kandungan besi oksida (karat) pada tanah dan bebatuannya. Mars memiliki gunung berapi terbesar di Tata Surya bernama Olympus Mons serta lembah raksasa Valles Marineris. Planet ini juga memiliki lapisan es di kedua kutubnya, atmosfer tipis yang sebagian besar terdiri dari karbon dioksida, serta dua satelit alami kecil berbentuk tidak beraturan bernama Phobos dan Deimos.',
    quiz: { question: 'Apa julukan populer untuk planet Mars yang berasal dari warna tanah besi oksidanya?', answer: 'Planet Merah' }
  },
  {
    id: 'jupiter', name: 'Jupiter', type: 'Raksasa Gas (Gas Giant)',
    radius: 1.9, distance: 19, speed: 0.007, color: 0xd97706, hex: '#d97706',
    diameter: '139.820 km', distText: '778,5 Juta km', temp: '-110 °C',
    desc: 'Jupiter adalah planet terbesar di Tata Surya dengan massa lebih dari dua kali lipat gabungan seluruh planet lainnya. Sebagai planet raksasa gas, Jupiter sebagian besar tersusun atas Hidrogen dan Helium tanpa permukaan padat. Ciri khas paling ikonik dari planet ini adalah Bintik Merah Raksasa, yaitu badai antisiklon abadi yang ukurannya lebih besar dari diameter Bumi dan telah berlangsung selama ratusan tahun. Jupiter juga memiliki lebih dari 90 satelit, termasuk empat satelit terbesar (Ganymede, Callisto, Io, dan Europa).',
    quiz: { question: 'Apa nama badai antisiklon raksasa yang menjadi ciri khas atmosfer Jupiter?', answer: 'Bintik Merah Raksasa' }
  },
  {
    id: 'saturn', name: 'Saturnus', type: 'Raksasa Gas (Gas Giant)',
    radius: 1.6, distance: 24.5, speed: 0.005, color: 0xeab308, hex: '#eab308',
    diameter: '116.460 km', distText: '1,43 Miliar km', temp: '-140 °C',
    desc: 'Saturnus adalah planet terbesar kedua di Tata Surya yang terkenal karena sistem cincinnya yang spektakuler dan paling mudah diamati. Sistem cincin Saturnus membentang hingga ratusan ribu kilometer tetapi sangat tipis, dan sebagian besar tersusun atas miliaran partikel es serta pecahan batuan dan debu kosmik. Saturnus memiliki massa jenis yang sangat rendah—bahkan lebih ringan daripada air—dan memiliki satelit terbesar bernama Titan yang memiliki atmosfer tebal.',
    quiz: { question: 'Material utama apa yang menyusun sistem cincin spektakuler milik Saturnus?', answer: 'Es' },
    hasRing: true
  },
  {
    id: 'uranus', name: 'Uranus', type: 'Raksasa Es (Ice Giant)',
    radius: 1.15, distance: 29.5, speed: 0.0035, color: 0x22d3ee, hex: '#22d3ee',
    diameter: '50.724 km', distText: '2,87 Miliar km', temp: '-195 °C',
    desc: 'Uranus termasuk dalam kategori Raksasa Es karena interiornya mengandung banyak material es seperti air, amonia, dan metana di atas inti berbatu. Warna biru kehijauan pucat pada Uranus berasal dari gas metana di atmosfer atasnya yang menyerap cahaya merah dari Matahari. Keunikan utama Uranus adalah kemiringan sumbu rotasinya yang ekstrem mencapai 98 derajat, sehingga planet ini tampak berputar menyamping seperti bola yang menggelinding di sepanjang orbitnya.',
    quiz: { question: 'Berapa derajat kemiringan sumbu rotasi ekstrem pada planet Uranus?', answer: '98' }
  },
  {
    id: 'neptune', name: 'Neptunus', type: 'Raksasa Es (Ice Giant)',
    radius: 1.1, distance: 34, speed: 0.0025, color: 0x2563eb, hex: '#2563eb',
    diameter: '49.244 km', distText: '4,50 Miliar km', temp: '-200 °C',
    desc: 'Neptunus adalah planet terjauh dari Matahari dalam Tata Surya sehingga membutuhkan waktu sekitar 165 tahun Bumi untuk menyelesaikan satu kali orbit penuh. Seperti Uranus, Neptunus adalah raksasa es yang berwarna biru pekat akibat kandungan gas metana di atmosfernya. Meski menerima sangat sedikit energi panas dari Matahari, Neptunus memiliki cuaca paling ekstrem dengan angin supersonik tercepat di Tata Surya yang kecepatannya dapat menembus 2.100 km/jam.',
    quiz: { question: 'Gas apa yang memberikan warna biru pekat pada atmosfer Neptunus?', answer: 'Metana' }
  }
];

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