const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost:3000'
  : '';

const GOOGLE_CLIENT_ID = '456287912567-uqm6jmskuk5q3lda3uculdi68hcu07l9.apps.googleusercontent.com';

const FALLBACK_PLANETS = [
  { id: 'sun', name: 'Matahari', type: 'Bintang Pusat (Katai Kuning G2V)', radius: 3.2, distance: 0, speed: 0, color: 0xf59e0b, hex: '#f59e0b', diameter: '1.392.700 km', distText: '0 km (Pusat)', temp: '5.500 °C', desc: 'Matahari adalah bintang raksasa di pusat Tata Surya yang menyumbang 99,86% massa Tata Surya. Tersusun atas Hidrogen dan Helium, Matahari menghasilkan energi cahaya dan panas melalui reaksi fusi nuklir di intinya.', quiz: { question: 'Reaksi apa yang terjadi di inti Matahari untuk menghasilkan energi?', answer: 'Fusi nuklir' } },
  { id: 'mercury', name: 'Merkurius', type: 'Planet Terestrial', radius: 0.5, distance: 6, speed: 0.025, color: 0x94a3b8, hex: '#94a3b8', diameter: '4.879 km', distText: '57,9 Juta km', temp: '167 °C', desc: 'Merkurius adalah planet terkecil sekaligus terdekat dengan Matahari. Karena jaraknya yang dekat, Merkurius hanya membutuhkan waktu 88 hari Bumi untuk satu kali revolusi mengelilingi Matahari.', quiz: { question: 'Berapa hari waktu revolusi Merkurius mengelilingi Matahari?', answer: '88' } },
  { id: 'venus', name: 'Venus', type: 'Planet Terestrial', radius: 0.85, distance: 8.5, speed: 0.018, color: 0xfde047, hex: '#fde047', diameter: '12.104 km', distText: '108,2 Juta km', temp: '464 °C', desc: 'Venus merupakan planet terpanas di Tata Surya (464 °C) akibat efek rumah kaca ekstrem dari atmosfernya yang tebal dan didominasi gas karbon dioksida.', quiz: { question: 'Gas apa yang mendominasi atmosfer Venus?', answer: 'Karbon dioksida' } },
  { id: 'earth', name: 'Bumi', type: 'Planet Terestrial', radius: 0.9, distance: 11.5, speed: 0.014, color: 0x3b82f6, hex: '#3b82f6', diameter: '12.742 km', distText: '149,6 Juta km', temp: '15 °C', desc: 'Bumi adalah satu-satunya planet yang diketahui memiliki kehidupan, dengan 71% permukaan tertutup air. Bumi memiliki satu satelit alami bernama Bulan.', quiz: { question: 'Apa nama satelit alami yang dimiliki Bumi?', answer: 'Bulan' } },
  { id: 'mars', name: 'Mars', type: 'Planet Terestrial', radius: 0.65, distance: 14.5, speed: 0.011, color: 0xef4444, hex: '#ef4444', diameter: '6.779 km', distText: '227,9 Juta km', temp: '-65 °C', desc: 'Mars dijuluki Planet Merah karena kandungan besi oksida (karat) pada permukaannya yang memberikan warna kemerahan.', quiz: { question: 'Apa julukan populer untuk planet Mars?', answer: 'Planet Merah' } },
  { id: 'jupiter', name: 'Jupiter', type: 'Raksasa Gas', radius: 1.9, distance: 19, speed: 0.007, color: 0xd97706, hex: '#d97706', diameter: '139.820 km', distText: '778,5 Juta km', temp: '-110 °C', desc: 'Jupiter adalah planet terbesar di Tata Surya dengan ciri khas badai antisiklon abadi bernama Bintik Merah Raksasa.', quiz: { question: 'Apa nama badai raksasa di atmosfer Jupiter?', answer: 'Bintik Merah Raksasa' } },
  { id: 'saturn', name: 'Saturnus', type: 'Raksasa Gas', radius: 1.6, distance: 24.5, speed: 0.005, color: 0xeab308, hex: '#eab308', diameter: '116.460 km', distText: '1,43 Miliar km', temp: '-140 °C', desc: 'Saturnus terkenal dengan sistem cincinnya yang spektakuler yang tersusun atas miliaran partikel es serta pecahan batuan.', quiz: { question: 'Material utama penyusun cincin Saturnus adalah?', answer: 'Es' }, hasRing: true },
  { id: 'uranus', name: 'Uranus', type: 'Raksasa Es', radius: 1.15, distance: 29.5, speed: 0.0035, color: 0x22d3ee, hex: '#22d3ee', diameter: '50.724 km', distText: '2,87 Miliar km', temp: '-195 °C', desc: 'Uranus adalah planet raksasa es yang memiliki kemiringan sumbu rotasi ekstrem mencapai 98 derajat sehingga berputar menyamping.', quiz: { question: 'Berapa derajat kemiringan sumbu rotasi Uranus?', answer: '98' } },
  { id: 'neptune', name: 'Neptunus', type: 'Raksasa Es', radius: 1.1, distance: 34, speed: 0.0025, color: 0x2563eb, hex: '#2563eb', diameter: '49.244 km', distText: '4,50 Miliar km', temp: '-200 °C', desc: 'Neptunus adalah planet terjauh dari Matahari yang berwarna biru pekat akibat kandungan gas metana di atmosfernya.', quiz: { question: 'Gas apa yang memberikan warna biru pada Neptunus?', answer: 'Metana' } }
];

async function initCosmos() {
  let currentUser = null;
  let currentRole = 'guest';
  let selectedPlanet = null;
  let orbitSpeedMultiplier = 1;
  let solarData = FALLBACK_PLANETS;
  const planetMeshes = [];

  function applyUserRole(role) {
    currentRole = role;
    const badge = document.getElementById('role-status-badge');
    const adminBtn = document.getElementById('admin-panel-btn');

    if (role === 'admin') {
      badge.className = 'px-2.5 py-0.5 rounded-md font-bold bg-amber-500/20 text-amber-300 border border-amber-500/50';
      badge.innerText = 'TEACHER / ADMIN';
      adminBtn.classList.remove('hidden');
    } else if (role === 'student') {
      badge.className = 'px-2.5 py-0.5 rounded-md font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/50';
      badge.innerText = 'STUDENT';
      adminBtn.classList.add('hidden');
    } else {
      badge.className = 'px-2.5 py-0.5 rounded-md font-bold bg-slate-700 text-slate-200';
      badge.innerText = 'GUEST (Belum Login)';
      adminBtn.classList.add('hidden');
    }

    if (selectedPlanet) window.renderQuizSection();
  }

  window.openPlanetModal = function (planetData) {
    selectedPlanet = planetData;
    document.getElementById('modal-planet-icon').style.backgroundColor = planetData.hex;
    document.getElementById('modal-planet-name').innerText = planetData.name;
    document.getElementById('modal-planet-type').innerText = planetData.type;
    document.getElementById('modal-diameter').innerText = planetData.diameter;
    document.getElementById('modal-distance').innerText = planetData.distText;
    document.getElementById('modal-temp').innerText = planetData.temp;
    document.getElementById('modal-desc').innerText = planetData.desc;
    window.renderQuizSection();
    document.getElementById('planet-modal').classList.remove('hidden');
  };

  window.renderQuizSection = function () {
    const container = document.getElementById('quiz-container');
    document.getElementById('quiz-rbac-badge').innerText = `Role: ${currentRole.toUpperCase()}`;
    if (currentRole === 'guest') {
      container.innerHTML = `<p class="text-xs text-amber-400">🔒 Fitur kuis evaluasi terkunci untuk <b>Guest</b>. Silakan klik <b>Sign in with Google</b> di kanan atas menggunakan akun Student atau Admin untuk mengerjakan kuis.</p>`;
      return;
    }

    const quizList = selectedPlanet.quizzes || (selectedPlanet.quiz ? [selectedPlanet.quiz] : []);
    if (quizList.length === 0) {
      container.innerHTML = `<p class="text-xs text-slate-400">Belum ada soal kuis untuk objek ini.</p>`;
      return;
    }

    container.innerHTML = quizList.map((q, idx) => `
      <div class="mb-3 pb-3 border-b border-slate-700/50 last:border-0 last:mb-0 last:pb-0">
        <p class="text-xs text-slate-200 font-medium mb-1.5">${idx + 1}. ${q.question}</p>
        <form onsubmit="window.checkQuizAnswer(event, ${idx})" class="flex gap-2">
          <input type="text" id="quiz-user-answer-${idx}" required placeholder="Ketik jawaban..." class="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white">
          <button type="submit" class="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold">Jawab</button>
        </form>
        <p id="quiz-feedback-${idx}" class="text-xs mt-1.5 font-medium"></p>
      </div>
    `).join('');
  };

  window.checkQuizAnswer = async function (e, idx) {
    e.preventDefault();
    const quizList = selectedPlanet.quizzes || (selectedPlanet.quiz ? [selectedPlanet.quiz] : []);
    const currentQuiz = quizList[idx];
    const userAns = document.getElementById(`quiz-user-answer-${idx}`).value.trim();
    const feedback = document.getElementById(`quiz-feedback-${idx}`);
    try {
      const response = await fetch(`${API_BASE_URL}/api/quiz/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-role': currentRole },
        body: JSON.stringify({
          planetId: selectedPlanet.id,
          quizIndex: idx,
          answer: userAns,
          userName: currentUser ? currentUser.name : 'Student'
        })
      });
      const result = await response.json();
      if (!response.ok) {
        feedback.className = 'text-xs mt-1.5 font-semibold text-rose-400';
        feedback.innerText = `⛔ ${result.message}`;
        return;
      }
      feedback.className = result.isCorrect ? 'text-xs mt-1.5 font-semibold text-emerald-400' : 'text-xs mt-1.5 font-semibold text-rose-400';
      feedback.innerText = result.isCorrect
        ? `✅ Benar! Jawaban: "${result.correctAnswer}". (+${result.points} Poin)`
        : `❌ Kurang tepat. Coba baca kembali materi di atas (Kata kunci: "${result.correctAnswer}").`;
    } catch {
      const isCorrect = userAns.toLowerCase().includes(currentQuiz.answer.toLowerCase());
      feedback.className = isCorrect ? 'text-xs mt-1.5 font-semibold text-emerald-400' : 'text-xs mt-1.5 font-semibold text-rose-400';
      feedback.innerText = isCorrect ? `✅ Benar! (+100 Poin)` : `❌ Kurang tepat. Jawaban: "${currentQuiz.answer}"`;
    }
  };

  window.openAdminModal = function () {
    if (currentRole !== 'admin') {
      alert('⛔ Akses Ditolak! Halaman ini hanya untuk email Admin terdaftar.');
      return;
    }
    const select = document.getElementById('admin-planet-select');
    const currentPlanet = solarData.find((p) => p.id === select.value) || solarData[0];
    const firstQuiz = (currentPlanet.quizzes && currentPlanet.quizzes[0]) || currentPlanet.quiz || { question: '', answer: '' };
    document.getElementById('admin-desc-input').value = currentPlanet.desc;
    document.getElementById('admin-quiz-q').value = firstQuiz.question;
    document.getElementById('admin-quiz-a').value = firstQuiz.answer;
    document.getElementById('admin-modal').classList.remove('hidden');
  };

  document.getElementById('admin-planet-select').addEventListener('change', (e) => {
    const p = solarData.find((item) => item.id === e.target.value);
    if (p) {
      const firstQuiz = (p.quizzes && p.quizzes[0]) || p.quiz || { question: '', answer: '' };
      document.getElementById('admin-desc-input').value = p.desc;
      document.getElementById('admin-quiz-q').value = firstQuiz.question;
      document.getElementById('admin-quiz-a').value = firstQuiz.answer;
    }
  });

  window.handleAdminUpdate = async function (e) {
    e.preventDefault();
    if (currentRole !== 'admin') return alert('⛔ Akses ditolak!');

    const targetId = document.getElementById('admin-planet-select').value;
    const desc = document.getElementById('admin-desc-input').value;
    const question = document.getElementById('admin-quiz-q').value;
    const answer = document.getElementById('admin-quiz-a').value;

    try {
      const response = await fetch(`${API_BASE_URL}/api/planets/${targetId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-user-role': currentRole },
        body: JSON.stringify({ desc, question, answer })
      });
      const result = await response.json();
      if (!response.ok) return alert(`⛔ Gagal: ${result.message}`);
    } catch {
      return alert('Gagal terhubung ke server backend.');
    }

    const targetData = solarData.find((p) => p.id === targetId);
    if (targetData) {
      targetData.desc = desc;
      if (targetData.quizzes && targetData.quizzes.length > 0) {
        targetData.quizzes[0] = { question, answer };
      } else {
        targetData.quiz = { question, answer };
      }
    }
    const targetMesh = planetMeshes.find((m) => m.userData.id === targetId);
    if (targetMesh) {
      targetMesh.userData.desc = desc;
      if (targetMesh.userData.quizzes && targetMesh.userData.quizzes.length > 0) {
        targetMesh.userData.quizzes[0] = { question, answer };
      } else {
        targetMesh.userData.quiz = { question, answer };
      }
    }
    alert(`✅ Materi & Kuis berhasil diperbarui!`);
    window.closeModal('admin-modal');
  };

  window.closeModal = (id) => document.getElementById(id).classList.add('hidden');

  function initGoogleOAuth() {
    if (typeof google === 'undefined' || !google.accounts) {
      setTimeout(initGoogleOAuth, 300);
      return;
    }
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleGoogleCredentialResponse
    });
    google.accounts.id.renderButton(
      document.getElementById('google-signin-wrapper'),
      { theme: 'filled_black', size: 'medium', shape: 'pill', text: 'signin_with' }
    );
  }
  initGoogleOAuth();

  async function handleGoogleCredentialResponse(response) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: response.credential })
      });
      const data = await res.json();
      if (!data.success) return alert(`Login gagal: ${data.message}`);

      currentUser = data.user;
      document.getElementById('google-signin-wrapper').classList.add('hidden');
      document.getElementById('logout-btn').classList.remove('hidden');
      document.getElementById('user-avatar').src = currentUser.picture || '';
      document.getElementById('auth-btn-text').innerText = `Logout (${currentUser.name})`;

      applyUserRole(currentUser.role);
    } catch {
      alert('Gagal memverifikasi login Google ke backend. Pastikan node server.js menyala!');
    }
  }

  window.logoutGoogle = function () {
    currentUser = null;
    if (typeof google !== 'undefined' && google.accounts) google.accounts.id.disableAutoSelect();
    document.getElementById('logout-btn').classList.add('hidden');
    document.getElementById('google-signin-wrapper').classList.remove('hidden');
    applyUserRole('guest');
  };

  try {
    const response = await fetch(`${API_BASE_URL}/api/planets`);
    const result = await response.json();
    if (result.success && result.data.length > 0) solarData = result.data;
  } catch {
    console.warn('Backend offline, menggunakan data cadangan lokal.');
  }

  const shortcutsContainer = document.getElementById('planet-shortcuts');
  const adminSelect = document.getElementById('admin-planet-select');
  shortcutsContainer.innerHTML = '';
  adminSelect.innerHTML = '';

  solarData.forEach((data) => {
    const btn = document.createElement('button');
    btn.className = 'px-2 py-1 rounded bg-slate-800 hover:bg-indigo-600 text-slate-200 transition text-[11px]';
    btn.innerText = data.name;
    btn.onclick = () => window.openPlanetModal(data);
    shortcutsContainer.appendChild(btn);

    const opt = document.createElement('option');
    opt.value = data.id;
    opt.innerText = data.name;
    adminSelect.appendChild(opt);
  });

  try {
    const container = document.getElementById('canvas-container');
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: false });
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);

    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 22, 42);
    camera.lookAt(0, 0, 0);

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const controls = typeof THREE.OrbitControls !== 'undefined' ? new THREE.OrbitControls(camera, renderer.domElement) : null;
    if (controls) controls.enableDamping = true;

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    scene.add(new THREE.PointLight(0xffffff, 2.2, 150));

    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(1200 * 3);
    for (let i = 0; i < starPos.length; i++) starPos[i] = (Math.random() - 0.5) * 250;
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.25 })));

    solarData.forEach((data, idx) => {
      if (data.distance > 0) {
        const orbitGeo = new THREE.RingGeometry(data.distance - 0.06, data.distance + 0.06, 128);
        const orbitRing = new THREE.Mesh(orbitGeo, new THREE.MeshBasicMaterial({ color: 0x334155, side: THREE.DoubleSide }));
        orbitRing.rotation.x = Math.PI / 2;
        scene.add(orbitRing);
      }

      const geo = new THREE.SphereGeometry(data.radius, 32, 32);
      const mat = data.id === 'sun'
        ? new THREE.MeshBasicMaterial({ color: data.color })
        : new THREE.MeshStandardMaterial({ color: data.color, roughness: 0.5 });

      const mesh = new THREE.Mesh(geo, mat);
      const initialAngle = idx * 0.8;
      mesh.position.set(Math.cos(initialAngle) * data.distance, 0, Math.sin(initialAngle) * data.distance);

      if (data.hasRing) {
        const ringGeo = new THREE.RingGeometry(data.radius * 1.35, data.radius * 2.1, 64);
        const ringMesh = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, transparent: true, opacity: 0.65 }));
        ringMesh.rotation.x = Math.PI / 2.4;
        mesh.add(ringMesh);
      }

      mesh.userData = { ...data, angle: initialAngle };
      scene.add(mesh);
      planetMeshes.push(mesh);
    });

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    window.addEventListener('click', (e) => {
      if (e.target.tagName !== 'CANVAS') return;
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(planetMeshes, false);
      if (intersects.length > 0) window.openPlanetModal(intersects[0].object.userData);
    });

    document.getElementById('orbit-speed').addEventListener('input', (e) => {
      orbitSpeedMultiplier = parseFloat(e.target.value);
      document.getElementById('speed-label').innerText = `${orbitSpeedMultiplier}x`;
    });

    function animate() {
      requestAnimationFrame(animate);
      planetMeshes.forEach((mesh) => {
        const d = mesh.userData;
        mesh.rotation.y += 0.01;
        if (d.distance > 0) {
          d.angle += d.speed * orbitSpeedMultiplier;
          mesh.position.x = Math.cos(d.angle) * d.distance;
          mesh.position.z = Math.sin(d.angle) * d.distance;
        }
      });
      if (controls) controls.update();
      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  } catch (webglErr) {
    console.error('WebGL tidak aktif di browser:', webglErr);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCosmos);
} else {
  initCosmos();
}