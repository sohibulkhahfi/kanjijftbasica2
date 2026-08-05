    const container = document.getElementById('cardsContainer');
  const toggle = document.getElementById('toggleHiragana');
  const listContainer = document.getElementById('listKanji');
  const cards = [];

  // Muat data dari localStorage
  let selectedKanji = JSON.parse(localStorage.getItem('selectedKanji') || '{}');

  function getUniqueKey(item) {
  return `${item.hiragana}__${item.kanji || '-' }__${item.arti}`;
}

  function renderCards(filteredData = data) {
      if (!Array.isArray(filteredData)) {
    console.error("❌ filteredData is not an array:", filteredData);
    return;
  }
  
  container.innerHTML = '';
  cards.length = 0;
  filteredData.forEach(item => {
      const card = document.createElement('div');
      card.className = 'card';

      const inner = document.createElement('div');
      inner.className = 'card-inner';

      const front = document.createElement('div');
      front.className = 'card-front';
const kanjiDisplay = item.kanji ? item.kanji : item.hiragana;
front.innerHTML = `
  <div class="kanji">${kanjiDisplay}</div>
  ${toggle.checked && item.kanji ? `<div class="hiragana">${item.hiragana}</div>` : ''}
`;

      const back = document.createElement('div');
      back.className = 'card-back';
      back.innerHTML = `
        ${!toggle.checked ? `<div class="hiragana">${item.hiragana}</div>` : ''}
        <div>${item.arti}</div>
      `;

      inner.appendChild(front);
      inner.appendChild(back);
      if (item.kalimat && item.kalimat.length > 0) {
        const infoBtn = document.createElement('button');
        infoBtn.className = 'info-btn';
        infoBtn.textContent = 'i';

        infoBtn.addEventListener('click', (e) => {
          e.stopPropagation(); // agar kartu tidak ikut flip
        showSentences(item);
       });

        inner.appendChild(infoBtn);
      }
      card.appendChild(inner);

      // Tandai jika termasuk kanji terpilih
const key = getUniqueKey(item);
if (selectedKanji[key]) {
  card.classList.add('selected');
  front.style.background = "#b2f2bb";
  back.style.background = "#b2f2bb";
}



      card.addEventListener('click', () => {
        cards.forEach(c => {
          if (c !== card) c.classList.remove('flipped');
        });
        card.classList.toggle('flipped');
        if (!card.classList.contains('flipped')) return;

const textEl = card.querySelector('.hiragana') || card.querySelector('.kanji');
if (textEl) {
  const text = textEl.textContent.trim();
  speakSentence(text);
}
      });

      container.appendChild(card);
      cards.push(card);
    });
}

function renderList(filteredData = data) {
  listContainer.innerHTML = '';
  filteredData.forEach(item => {
      const div = document.createElement('div');
const key = getUniqueKey(item);
div.innerHTML = `
  <label>
    <input type="checkbox" ${selectedKanji[key] ? 'checked' : ''} 
      onchange="toggleKanji('${item.kanji}', this.checked, '${item.hiragana}', '${item.arti}')">
    ${item.kanji || item.hiragana}（${item.hiragana}） - ${item.arti}
  </label>
`;
      listContainer.appendChild(div);
    });
}




window.toggleKanji = function(kanji, isChecked, hiragana, arti) {
  const key = `${hiragana}__${kanji || '-'}__${arti}`;
  selectedKanji[key] = isChecked;
  if (!isChecked) delete selectedKanji[key];
  localStorage.setItem('selectedKanji', JSON.stringify(selectedKanji));
  renderCards();
}


toggle.addEventListener('change', () => renderCards());


  function speakSentence(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ja-JP";
    utterance.rate = 0.8;
    speechSynthesis.speak(utterance);
  }

function showMenu(menu) {

  ['flipkanji', 'listkanji', 'quizkanji']
    .forEach(name => {
      document.querySelector('.' + name).style.display =
        (name === menu) ? 'block' : 'none';
    });

}

function getAllTypes(data) {
  const typesSet = new Set();
  data.forEach(item => {
    if (item.type) {
      item.type.split(',').forEach(type => {
        const t = type.trim();
        if (t) typesSet.add(t);
      });
    }
  });
  return Array.from(typesSet).sort();
}
function populateTypeFilter() {
  const select = document.getElementById('typeFilter');
  select.innerHTML = ''; // bersihkan sebelum isi ulang

  // Tambahkan opsi "Semua"
  const allOption = document.createElement('option');
  allOption.value = 'all';
  allOption.textContent = 'Semua';
  select.appendChild(allOption);

  // Tambahkan opsi "Disimpan / Favorit"
  const selectedOption = document.createElement('option');
  selectedOption.value = 'selected';
  selectedOption.textContent = 'Yang Disimpan';
  select.appendChild(selectedOption);

  // Tambahkan semua type dari data
  const types = getAllTypes(data);
  types.forEach(typeCode => {
    const option = document.createElement('option');
    option.value = typeCode;
    option.textContent = typeMap[typeCode] || typeCode;
    select.appendChild(option);
  });
}

function filterByType() {
  const selectedType = document.getElementById('typeFilter').value;

  let filteredData;
  if (selectedType === 'all') {
    filteredData = data;
  } else if (selectedType === 'selected') {
    // Gunakan getUniqueKey() untuk memastikan key cocok dengan yang disimpan
    filteredData = data.filter(item => {
      const key = getUniqueKey(item);
      return selectedKanji[key];
    });
  } else {
    filteredData = data.filter(item =>
      item.type &&
      item.type.split(',').map(t => t.trim()).includes(selectedType)
    );
  }

  renderCards(filteredData);
  renderList(filteredData);
}

function showSentences(item) {
  document.getElementById('modalTitle').textContent =
    `${item.kanji || item.hiragana}（${item.hiragana}）`;

  const modalBody = document.getElementById('modalBody');

  modalBody.innerHTML = item.kalimat.map((k, index) => `
    <div style="margin-bottom:20px">
      <strong>${index + 1}.</strong>
      <div style="font-size:18px;margin-top:5px">
        ${k.jepang}
      </div>
      <div style="color:#666;margin-top:5px">
        ${k.indonesia}
      </div>
    </div>
  `).join('');

  document.getElementById('sentenceModal').style.display = 'block';
}

function closeModal() {
  document.getElementById('sentenceModal').style.display = 'none';
}

window.addEventListener('click', function(e) {
  const modal = document.getElementById('sentenceModal');

  if (e.target === modal) {
    closeModal();
  }
});

let quizQuestions = [];
let currentQuestion = 0;
let userAnswers = [];

function renderQuizSetup() {
  // 1. Render Tombol Mulai (Default)
  let html = `
    <h2>Mulai Quiz</h2>
    <div style="margin-bottom: 20px;">
      <button onclick="generateQuiz(5)" style="padding: 10px; margin-right: 5px;">5 Soal</button>
      <button onclick="generateQuiz(10)" style="padding: 10px; margin-right: 5px;">10 Soal</button>
      <button onclick="generateQuiz(20)" style="padding: 10px;">20 Soal</button>
    </div>
  `;

  // 2. Ambil data dari Local Storage
  const history = JSON.parse(localStorage.getItem("quizHistory") || "[]");
  const stats = JSON.parse(localStorage.getItem("kanjiStats") || "{}");

  // 3. Tampilkan Riwayat Kuis jika ada data
  if (history.length > 0) {
    html += `
      <hr>
      <h3>Riwayat Quiz Terakhir</h3>
      <div style="max-height: 250px; overflow-y: auto; margin-bottom: 20px;">
    `;
    
    // Membalik urutan agar yang terbaru muncul paling atas
    [...history].reverse().forEach((entry) => {
      const dateObj = new Date(entry.date);
      const formattedDate = dateObj.toLocaleDateString("id-ID") + " " + dateObj.toLocaleTimeString("id-ID");
      
      // Menangani fallback jika data lama belum punya properti kanjiBenar/kanjiSalah
      const benar = entry.kanjiBenar && entry.kanjiBenar.length > 0 ? entry.kanjiBenar.join(", ") : "-";
      const salah = entry.kanjiSalah && entry.kanjiSalah.length > 0 ? entry.kanjiSalah.join(", ") : "-";

      html += `
        <div style="border: 1px solid #ccc; padding: 10px; margin-bottom: 10px; border-radius: 5px; background-color: #f9f9f9;">
          <strong>Tanggal:</strong> ${formattedDate} <br>
          <strong>Nilai:</strong> ${entry.score} (Benar: ${entry.correct}/${entry.total}) <br>
          <strong style="color: green;">Kanji Benar:</strong> ${benar} <br>
          <strong style="color: red;">Kanji Salah:</strong> ${salah}
        </div>
      `;
    });
    
    html += `</div>`;

    // TAMBAHKAN INI: Tombol untuk menghapus history
    html += `
      <div style="text-align: right; margin-bottom: 20px;">
        <button onclick="clearQuizHistory()" style="background-color: #ff4d4d; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer; font-size: 0.85rem;">
          Hapus Semua Riwayat
        </button>
      </div>
    `;
  }

  // 4. Tampilkan Statistik Kanji jika ada data
  const statKeys = Object.keys(stats);
  if (statKeys.length > 0) {
    html += `
      <hr>
      <h3>Statistik Pemahaman Kanji</h3>
      <table style="width: 100%; border-collapse: collapse; text-align: left;">
        <thead>
          <tr style="background: #eee;">
            <th style="padding: 8px; border: 1px solid #ccc;">Kanji</th>
            <th style="padding: 8px; border: 1px solid #ccc; text-align: center;">Benar</th>
            <th style="padding: 8px; border: 1px solid #ccc; text-align: center;">Salah</th>
          </tr>
        </thead>
        <tbody>
    `;

    statKeys.forEach(kanji => {
      html += `
        <tr>
          <td style="padding: 8px; border: 1px solid #ccc;"><strong>${kanji}</strong></td>
          <td style="padding: 8px; border: 1px solid #ccc; text-align: center; color: green; font-weight: bold;">
            ${stats[kanji].correct}
          </td>
          <td style="padding: 8px; border: 1px solid #ccc; text-align: center; color: red; font-weight: bold;">
            ${stats[kanji].wrong}
          </td>
        </tr>
      `;
    });

    html += `
        </tbody>
      </table>
    `;
  }

  // Masukkan semua HTML yang sudah digabungkan ke elemen quizSetup
  document.getElementById("quizSetup").innerHTML = html;
}

function generateQuiz(total = 10) {
  // Ambil data kalimat yang sudah dijawab benar sebelumnya
  const mastered = JSON.parse(localStorage.getItem("masteredSentences") || "[]");

  // 1. Saring data agar hanya menyisakan kalimat yang BELUM ADA di "mastered"
  const availableSource = data.map(item => {
    // Ambil kalimat yang belum pernah dijawab benar
    const unmasteredKalimat = (item.kalimat || []).filter(k => !mastered.includes(k.jepang));
    // Kembalikan item kanji, tapi dengan array kalimat yang sudah disaring
    return { ...item, kalimat: unmasteredKalimat };
  }).filter(item => item.kanji && item.kalimat.length > 0); // Buang kanji yang semua kalimatnya sudah dijawab benar

  // 2. Cek apakah user sudah menguasai SEMUA soal
  if (availableSource.length === 0) {
    alert("🎉 Luar biasa! Anda sudah menjawab dengan benar SEMUA soal yang tersedia.");
    return;
  }

  // 3. Sesuaikan total jika sisa soal lebih sedikit dari yang diminta (misal: sisa 3 soal, tapi milih 5)
  const finalTotal = Math.min(total, availableSource.length);
  if (finalTotal < total) {
    alert(`Hanya tersisa ${finalTotal} soal yang belum Anda kuasai. Menampilkan ${finalTotal} soal.`);
  }

  document.getElementById("quizSetup").style.display = "none";
  document.getElementById("quizResult").style.display = "none";

  const shuffled = [...availableSource]
    .sort(() => Math.random() - 0.5)
    .slice(0, finalTotal);

  // Ambil semua data kanji valid HANYA untuk bahan pilihan jawaban salah
  const allValidKanjiData = data.filter(item => item.kanji);

  quizQuestions = shuffled.map(item => {
    // Pilih satu kalimat acak dari sisa kalimat yang belum dikuasai
    const sentence = item.kalimat[Math.floor(Math.random() * item.kalimat.length)];
    const questionText = sentence.jepang.replaceAll(item.kanji, "．．．．");

    // Ambil pilihan salah (tetap menggunakan data utuh agar pilihan salahnya beragam)
    const wrongChoices = allValidKanjiData
      .filter(x => x.kanji !== item.kanji)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map(x => ({ kanji: x.kanji, arti: x.arti, hiragana: x.hiragana }));

    const correctChoice = { kanji: item.kanji, arti: item.arti, hiragana: item.hiragana };
    const choices = [...wrongChoices, correctChoice].sort(() => Math.random() - 0.5);

    return {
      originalSentence: sentence.jepang, // PENTING: Kita simpan kalimat asli untuk dicatat jika jawabannya benar
      question: questionText,
      translation: sentence.indonesia,
      choices,
      correct: item.kanji
    };
  });

  currentQuestion = 0;
  userAnswers = [];

  showQuestion();
}

function showQuestion() {
  const q = quizQuestions[currentQuestion];

  document.getElementById("quizArea").style.display = "block";

  document.getElementById("quizArea").innerHTML = `
    <h3>
      Soal ${currentQuestion + 1} / ${quizQuestions.length}
    </h3>

    <p>${q.question}</p>
    <small>${q.translation}</small>

    <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 10px;">
      ${q.choices.map(choice => `
        <button onclick="answerQuestion('${choice.kanji}')">
          <!-- Hanya menampilkan Kanji saat memilih jawaban -->
          ${choice.kanji}
        </button>
      `).join("")}
    </div>
  `;
}

function answerQuestion(answer) {
  // 1. Tambahkan jawaban ke history
  userAnswers.push({
    question: quizQuestions[currentQuestion],
    answer
  });

  // 2. Berikan jeda waktu (misal 600ms = 0.6 detik) sebelum pindah
  setTimeout(() => {
    currentQuestion++;

    if (currentQuestion >= quizQuestions.length) {
      showResult();
    } else {
      showQuestion();
    }
  }, 600); // Sesuaikan angka ini sesuai keinginan (dalam milidetik)
}

function saveQuizHistory(correctCount, score) {
  const history = JSON.parse(localStorage.getItem("quizHistory") || "[]");
  
  // Ambil array memori kalimat yang sudah dikuasai
  const mastered = JSON.parse(localStorage.getItem("masteredSentences") || "[]");

  const kanjiBenar = [];
  const kanjiSalah = [];

  userAnswers.forEach(item => {
    if (item.answer === item.question.correct) {
      kanjiBenar.push(item.question.correct);
      
      // JIKA BENAR: Masukkan kalimat ke daftar "mastered" jika belum ada
      if (!mastered.includes(item.question.originalSentence)) {
        mastered.push(item.question.originalSentence);
      }
    } else {
      kanjiSalah.push(item.question.correct);
      // JIKA SALAH: Kalimat tidak dimasukkan ke "mastered", otomatis akan muncul lagi nanti!
    }
  });

  history.push({
    date: new Date().toISOString(),
    score,
    correct: correctCount,
    total: userAnswers.length,
    kanjiBenar,
    kanjiSalah
  });

  localStorage.setItem("quizHistory", JSON.stringify(history));
  
  // Simpan kembali daftar kalimat yang sudah dikuasai
  localStorage.setItem("masteredSentences", JSON.stringify(mastered));
}

function saveKanjiStats() {

  const stats =
    JSON.parse(
      localStorage.getItem("kanjiStats") || "{}"
    );

  userAnswers.forEach(item => {

    const kanji =
      item.question.correct;

    if (!stats[kanji]) {
      stats[kanji] = {
        correct: 0,
        wrong: 0
      };
    }

    if (item.answer === kanji) {
      stats[kanji].correct++;
    } else {
      stats[kanji].wrong++;
    }

  });

  localStorage.setItem(
    "kanjiStats",
    JSON.stringify(stats)
  );
}

function showResult() {
  document.getElementById("quizArea").style.display = "none";

  const resultDiv = document.getElementById("quizResult");
  resultDiv.style.display = "block";

  const correctCount = userAnswers.filter(
    item => item.answer === item.question.correct
  ).length;

  const score = userAnswers.length
    ? Math.round((correctCount / userAnswers.length) * 100)
    : 0;

  let html = `
    <h2>Hasil Quiz</h2>
    <p>Benar: ${correctCount} / ${userAnswers.length}</p>
    <p>Nilai: ${score}</p>
    <hr>
  `;

  saveQuizHistory(correctCount, score);
  saveKanjiStats();

  userAnswers.forEach((item, index) => {
    html += `
      <div class="result-card" style="border: 1px solid #ccc; padding: 10px; margin-bottom: 10px;">
        <h4>Soal ${index + 1}</h4>
        <p>${item.question.question}</p>
        <small style="color: #666; display: block; margin-bottom: 10px;">Artinya: ${item.question.translation}</small>

        ${item.question.choices.map(choice => {
          let color = "";

          // Cek kecocokan menggunakan properti .kanji
          if (choice.kanji === item.question.correct) {
            color = "rgb(10, 218, 10)"; // Hijau jika benar
          }

          if (
            choice.kanji === item.answer &&
            item.answer !== item.question.correct
          ) {
            color = "red"; // Merah jika jawaban user salah
          }

          return `
            <div
              style="
                background: ${color};
                color: black;
                padding: 8px;
                margin: 5px 0;
                border-radius: 4px;
              "
            >
              <!-- Arti Kanji baru dimunculkan di sini -->
              <strong>${choice.kanji}</strong> <span style="font-size: 0.5rem; color: #444;">(${choice.hiragana})</span><span style="font-size: 0.9rem; color: #444;">(${choice.arti})</span>
            </div>
          `;
        }).join("")}
      </div>
    `;
  });

  html += `
    <div style="margin-top:20px;text-align:center;">
      <button onclick="finishQuiz()">Selesai</button>
    </div>
  `;

  resultDiv.innerHTML = html;
}

function finishQuiz() {

  quizQuestions = [];
  userAnswers = [];
  currentQuestion = 0;

  document.getElementById("quizArea").style.display = "none";

  document.getElementById("quizResult").style.display = "none";
  document.getElementById("quizResult").innerHTML = "";

  document.getElementById("quizSetup").style.display = "block";

}

function clearQuizHistory() {
  if (confirm("Apakah Anda yakin ingin menghapus riwayat kuis dan mengulang semua soal dari awal?")) {
    localStorage.removeItem("quizHistory");
    localStorage.removeItem("kanjiStats");
    localStorage.removeItem("masteredSentences"); // Hapus ingatan soal yang benar
    
    renderQuizSetup(); // Segarkan tampilan
  }
}

renderQuizSetup();
renderCards();
renderList();
populateTypeFilter();