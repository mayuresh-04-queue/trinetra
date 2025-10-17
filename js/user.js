/* User logic: session, moods, chart, affirmations, calm corner, doodle, journaling */
document.addEventListener('DOMContentLoaded', () => {
  const session = JSON.parse(localStorage.getItem('trinetraUser'));
  if (!session || !session.name) return location.href = 'index.html';
  const name = session.name;
  const role = session.role;

  // DOM elements
  const greeting = document.getElementById('greeting');
  const subGreeting = document.getElementById('subGreeting');
  const emojiRow = document.getElementById('emojiRow');
  const saveBtn = document.getElementById('saveMood');
  const saveQuick = document.getElementById('saveMoodQuick');
  const dateInput = document.getElementById('moodDate');
  const timeSelect = document.getElementById('timeOfDay');
  const moodText = document.getElementById('moodText');
  const saveMsg = document.getElementById('saveMsg');
  const moodLogs = document.getElementById('moodLogs');
  const journalText = document.getElementById('journalText');
  const journalList = document.getElementById('journalList');

 const affirmationEl = document.getElementById('affirmation');
const userName = localStorage.getItem('trinetraName') || "Friend";


const affirmations = [
  "You are doing amazing today! 🌟",
  "Keep smiling ! 😄",
  "Every step counts — you are strong 💪",
  "Your feelings are valid ❤️",
  "Breathe, relax, and shine ✨",
  "Happiness is within you 🌈",
  "You deserve positivity and peace 🌸",
  "Believe in yourself 🌞",
  "Small wins matter — celebrate yourself 🎉",
  "You are enough just as you are 🌿"
];

// 🌿 Interactive Calm & Wellness Zone

let affIndex = 0;

function showAffirmation() {
    let text = affirmations[affIndex].replace("{name}", userName);
    affirmationEl.innerText = text;

    // Add temporary animation
    affirmationEl.classList.remove("animate-bounce");
    void affirmationEl.offsetWidth; // trigger reflow
    affirmationEl.classList.add("animate-bounce");

    affIndex = (affIndex + 1) % affirmations.length;
}

// Rotate every 1.5 second
setInterval(showAffirmation, 1500);


// Dark / Light Mode
const themeBtn = document.getElementById('themeToggle');
if(localStorage.getItem('trinetraTheme')==='dark') document.body.classList.add('dark-mode');

themeBtn.addEventListener('click', ()=>{
  document.body.classList.toggle('dark-mode');
  if(document.body.classList.contains('dark-mode')) {
    themeBtn.innerText = '☀️ Light Mode';
    localStorage.setItem('trinetraTheme','dark');
  } else {
    themeBtn.innerText = '🌙 Dark Mode';
    localStorage.setItem('trinetraTheme','light');
  }
});

  // set name and greeting
  greeting.innerText = `Good ${timeOfDayLabel()} , ${name} 😇`;
  subGreeting.innerText = 'You can add morning & night moods. Track and reflect.';

  // emoji definitions (id, emoji)
  const EMOJIS = [
    { id: 'e5', emoji: '😄', label: 'Happy' },
    { id: 'e4', emoji: '🙂', label: 'Good' },
    { id: 'e3', emoji: '😐', label: 'Neutral' },
    { id: 'e2', emoji: '😔', label: 'Sad' },
    { id: 'e1', emoji: '😢', label: 'Low' }
  ];

  // render emoji buttons
  EMOJIS.forEach(e => {
    const btn = document.createElement('button');
    btn.className = 'emoji';
    btn.innerText = e.emoji;
    btn.dataset.emoji = e.emoji;
    btn.dataset.label = e.label;
    emojiRow.appendChild(btn);
  });

  // variables
  let selectedEmoji = null;
  let moods = JSON.parse(localStorage.getItem('trinetraMoods')) || []; // global pool
  let userKey = `trinetra_moods_${name}`;
  let userMoods = JSON.parse(localStorage.getItem(userKey)) || [];

  // Chart setup (pie per morning/night breakdown colors)
  const ctx = document.getElementById('moodChart').getContext('2d');
  let moodChart;

  function drawChart() {
    // compute counts for pie slices (morning/night combined by emoji label)
    const counts = {};
    userMoods.slice(-12).forEach(m=> counts[m.moodEmoji] = (counts[m.moodEmoji]||0)+1);
    const labels = Object.keys(counts);
    const data = Object.values(counts);
    const palette = ['#FFD93D','#8FD694','#8FB8FF','#FF9AA2','#C6B6FF'];

    if (moodChart) moodChart.destroy();
    moodChart = new Chart(ctx, {
      type: 'pie',
      data: { labels, datasets: [{ data, backgroundColor: palette.slice(0, labels.length) }] },
      options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
    });
  }

  // emoji selection
  document.querySelectorAll('.emoji').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.emoji').forEach(b=>b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedEmoji = { emoji: btn.dataset.emoji, label: btn.dataset.label };
      // nice micro animation
      btn.animate([{ transform:'scale(1)' },{ transform:'scale(1.18)' },{ transform:'scale(1)' }], { duration:350 });
    });
  });

  // helpers
  function timeOfDayLabel() {
    const h = new Date().getHours();
    if (h < 12) return 'Morning';
    if (h < 18) return 'Afternoon';
    return 'Evening';
  }

  // save mood (full)
  saveBtn.addEventListener('click', () => {
    const dateVal = dateInput.value;
    const tod = timeSelect.value;
    const text = moodText.value.trim();

    // validation: only require emoji + date + time
    if (!selectedEmoji) { alert('Select an emoji mood first.'); return; }
    if (!dateVal) { alert('Please choose a date.'); return; }
    if (!tod) { alert('Choose Morning or Night.'); return; }

    const entry = {
      id: cryptoRandomId(),
      name,
      date: dateVal,
      timeOfDay: tod,
      moodText: text || `${selectedEmoji.label}`,
      moodEmoji: selectedEmoji.emoji,
      createdAt: new Date().toISOString()
    };

    // push to user and global
    userMoods.push(entry);
    localStorage.setItem(userKey, JSON.stringify(userMoods));

    moods.push(entry);
    localStorage.setItem('trinetraMoods', JSON.stringify(moods));

    // also add to admin-specific pool
    const adminPool = JSON.parse(localStorage.getItem('trinetraAdminPool')||'[]');
    adminPool.push(entry);
    localStorage.setItem('trinetraAdminPool', JSON.stringify(adminPool));

    // confetti + pop msg
    confettiRise();
    showMiniMsg('Mood saved! Keep taking care of yourself 🌼');

    // update UI
    renderMoodLogs();
    drawChart();
    document.getElementById('moodText').value = '';
    document.querySelectorAll('.emoji').forEach(b=>b.classList.remove('selected'));
    selectedEmoji = null;
  });

  // quick save (uses today + morning/night auto)
  saveQuick.addEventListener('click', () => {
    const today = new Date().toISOString().slice(0,10);
    const tod = (new Date().getHours() < 12) ? 'Morning' : 'Night';
    if (!selectedEmoji) { alert('Select an emoji mood first.'); return; }
    const entry = {
      id: cryptoRandomId(),
      name, date: today, timeOfDay: tod,
      moodText: selectedEmoji.label, moodEmoji: selectedEmoji.emoji, createdAt: new Date().toISOString()
    };
    userMoods.push(entry);
    localStorage.setItem(userKey, JSON.stringify(userMoods));
    moods.push(entry);
    localStorage.setItem('trinetraMoods', JSON.stringify(moods));
    const adminPool = JSON.parse(localStorage.getItem('trinetraAdminPool')||'[]'); adminPool.push(entry);
    localStorage.setItem('trinetraAdminPool', JSON.stringify(adminPool));
    confettiRise(); drawChart(); renderMoodLogs(); showMiniMsg('Quick mood saved ✅');
  });

  // render mood logs
  function renderMoodLogs() {
    moodLogs.innerHTML = '';
    const last = userMoods.slice(-12).reverse();
    last.forEach(m => {
      const div = document.createElement('div');
      div.className = 'mood-card flex justify-between items-center';
      div.innerHTML = `<div><div class="text-sm text-gray-500">${m.date} • ${m.timeOfDay}</div>
                       <div class="text-lg font-semibold">${m.moodText} ${m.moodEmoji}</div></div>
                       <div class="text-xs text-gray-400">${new Date(m.createdAt).toLocaleString()}</div>`;
      moodLogs.appendChild(div);
    });
  }

  // journal
  document.getElementById('saveJournal').addEventListener('click', ()=>{
    const t = journalText.value.trim();
    if(!t) { alert('Write something to save.'); return; }
    const k = `trinetraJournal_${name}`;
    const list = JSON.parse(localStorage.getItem(k) || '[]');
    const item = { id: cryptoRandomId(), text: t, createdAt: new Date().toISOString() };
    list.push(item);
    localStorage.setItem(k, JSON.stringify(list));
    journalText.value = '';
    renderJournals();
    showMiniMsg('Reflection saved 🌱');
  });

  document.getElementById('clearJournal').addEventListener('click', ()=>{
    if (!confirm('Clear all your journal entries?')) return;
    localStorage.removeItem(`trinetraJournal_${name}`);
    renderJournals();
  });

  function renderJournals(){
    const list = JSON.parse(localStorage.getItem(`trinetraJournal_${name}`) || '[]');
    journalList.innerHTML = '';
    list.slice().reverse().forEach(j=>{
      const d = document.createElement('div');
      d.className = 'journal-card';
      d.innerHTML = `<div class="text-sm text-gray-500">${new Date(j.createdAt).toLocaleString()}</div><div class="mt-1">${escapeHtml(j.text)}</div>`;
      journalList.appendChild(d);
    });
  }

  // counsellor list
  const counsellors = [
    { name: 'Dr. Aarya Rao', specialty: 'Anxiety', avail: 'Mon-Fri' },
    { name: 'Mr. Vedant Joshi', specialty: 'Performance', avail: 'Tue-Thu' },
    { name: 'Ms. Meera Jain', specialty: 'Student Counselling', avail: 'Mon/Wed/Fri' }
  ];
  const listDiv = document.getElementById('counsellorList');
  counsellors.forEach(c=>{
    const card = document.createElement('div');
    card.className = 'mood-card';
    card.innerHTML = `<div><div class="font-semibold">${c.name}</div><div class="text-sm text-gray-600">${c.specialty}</div><div class="text-sm text-muted">${c.avail}</div></div>
                      <div><button class="btn-primary connect">Connect</button></div>`;
    listDiv.appendChild(card);
    card.querySelector('.connect').addEventListener('click', ()=>{
      // simulate connection
      const pool = JSON.parse(localStorage.getItem('trinetraCounsellorReq')||'[]');
      const obj = { id: cryptoRandomId(), name, counsellor: c.name, date: new Date().toISOString() };
      pool.push(obj); localStorage.setItem('trinetraCounsellorReq', JSON.stringify(pool));
      showMiniMsg(`Request sent to ${c.name} 💬`);
    });
  });

  // calm corner modal
  const calmModal = document.getElementById('calmModal');
  document.getElementById('calmBtn').addEventListener('click', ()=> calmModal.classList.remove('hidden'));
  document.getElementById('closeCalm').addEventListener('click', ()=> calmModal.classList.add('hidden'));

  // breathing logic
  const bubble = document.getElementById('bubble');
  let breathInterval;
  document.getElementById('startBreath').addEventListener('click', startBreathing);
  function startBreathing(){
    clearInterval(breathInterval);
    let stage = 0; // 0 inhale 4s, 1 hold 7s, 2 exhale 8s
    const sequence = [4000,7000,8000];
    const cycles = 3;
    let cycleCount = 0;
    function step(){
      if(stage===0){ bubble.style.transform='scale(1.6)'; bubble.style.boxShadow='0 20px 60px rgba(140,220,200,0.3)'; }
      if(stage===1){ bubble.style.transform='scale(1.8)'; }
      if(stage===2){ bubble.style.transform='scale(0.9)'; bubble.style.boxShadow='0 6px 12px rgba(120,120,120,0.06)'; }
      setTimeout(()=>{
        stage = (stage+1)%3;
        if(stage===0) { cycleCount++; if(cycleCount>=cycles){ showMiniMsg(`Nice — you finished ${cycles} rounds 🌿`); return; } }
        step();
      }, sequence[stage]);
    }
    step();
  }

  // doodle canvas
  const canvas = document.getElementById('doodle');
  const ctx2 = canvas.getContext('2d');
  let drawing=false;
  canvas.addEventListener('pointerdown', e=>{ drawing=true; ctx2.beginPath(); ctx2.moveTo(e.offsetX,e.offsetY); });
  canvas.addEventListener('pointermove', e=>{ if(!drawing) return; ctx2.lineTo(e.offsetX,e.offsetY); ctx2.strokeStyle = randomPastel(); ctx2.lineWidth = 4; ctx2.stroke(); });
  canvas.addEventListener('pointerup', ()=>drawing=false);
  canvas.addEventListener('pointerleave', ()=>drawing=false);

  document.getElementById('clearDoodle').addEventListener('click', ()=>{ ctx2.clearRect(0,0,canvas.width,canvas.height); });
  document.getElementById('saveDoodle').addEventListener('click', ()=>{
    const data = canvas.toDataURL();
    const key = `trinetraDoodle_${name}`;
    const arr = JSON.parse(localStorage.getItem(key) || '[]'); arr.push({ data, at: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(arr));
    showMiniMsg('Doodle saved 🎨');
  });

  // humming
  document.getElementById('startHumming').addEventListener('click', ()=>{
    const wave = document.getElementById('hummingWave');
    wave.innerHTML = `<div class="text-sm text-gray-700">Playing calming sound...</div>`;
    // simple beep or sample audio tag
    const audio = new Audio('https://actions.google.com/sounds/v1/weather/rain_forest_ambience.ogg');
    audio.loop = true; audio.play();
    setTimeout(()=>{ audio.pause(); wave.innerHTML = `<div class="text-sm text-gray-700">Finished humming session</div>`; }, 7000);
  });

  // load initial state
  renderMoodLogs();
  drawChart();
  renderJournals();

  // restore doodle if exists
  const doodles = JSON.parse(localStorage.getItem(`trinetraDoodle_${name}`) || '[]');
  if(doodles.length){
    const img = new Image(); img.src = doodles[doodles.length-1].data;
    img.onload = ()=> ctx2.drawImage(img,0,0,canvas.width,canvas.height);
  }

  // helper functions
  function cryptoRandomId(){ return Math.random().toString(36).slice(2,9); }
  function escapeHtml(s){ return s.replace(/[&<>"']/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function randomPastel(){ return `hsl(${Math.floor(Math.random()*360)}deg 70% 80%)`; }
  function confettiRise(){ confetti({ particleCount: 80, spread: 70, origin:{ y:0.6 } }); }
  function showMiniMsg(text){
    saveMsg.innerText = text;
    setTimeout(()=> saveMsg.innerText = '', 2800);
  }

  function drawChart(){
    // show counts for last 12 user moods
    const counts = {};
    userMoods.slice(-12).forEach(m=> counts[m.moodEmoji] = (counts[m.moodEmoji]||0)+1);
    const labels = Object.keys(counts).length ? Object.keys(counts) : ['No data'];
    const data = Object.keys(counts).length ? Object.values(counts) : [1];
    if(window.userPie) window.userPie.destroy();
    window.userPie = new Chart(ctx, {
      type:'pie',
      data:{ labels, datasets:[{ data, backgroundColor:['#FFD93D','#8FD694','#8FB8FF','#FF9AA2','#C6B6FF'] }] },
      options:{ responsive:true, plugins:{ legend:{ position:'bottom' } } }
    });
  }

  function renderJournals(){ /* already implemented above */ }

  // attach logout
  document.getElementById('logout').addEventListener('click', ()=> { localStorage.removeItem('trinetraUser'); location.href='index.html'; });

  // initial helpers
  function drawChart(){ /* defined above in place to allow access to ctx */ }
  // fix: ensure drawChart defined once - reassign proper function
  // (we already created drawChart earlier; to avoid duplicate, call the simple implementation below)
  (function initChart(){
    // create initial pie with current user data
    const counts = {};
    userMoods.slice(-12).forEach(m=> counts[m.moodEmoji] = (counts[m.moodEmoji]||0)+1);
    const labels = Object.keys(counts).length ? Object.keys(counts) : ['No data'];
    const data = Object.keys(counts).length ? Object.values(counts) : [1];
    window.userPie = new Chart(ctx, {
      type: 'pie',
      data: { labels, datasets:[{ data, backgroundColor:['#FFD93D','#8FD694','#8FB8FF','#FF9AA2','#C6B6FF'] }] },
      options: { responsive:true, plugins:{ legend:{ position:'bottom' } } 
    }});
  })();

  // 🎯 Fun Activities Logic

// 🌸 Gratitude Journal
const gratitudeInput = document.getElementById("gratitudeInput");
const saveGratitude = document.getElementById("saveGratitude");
const gratitudeList = document.getElementById("gratitudeList");

let savedGratitude = JSON.parse(localStorage.getItem("gratitudeEntries")) || [];

function displayGratitude() {
  gratitudeList.innerHTML = "";
  savedGratitude.forEach((entry) => {
    const li = document.createElement("li");
    li.textContent = "💗 " + entry;
    li.className = "hover:text-yellow-200 transition-colors";
    gratitudeList.appendChild(li);
  });
}
displayGratitude();

saveGratitude.addEventListener("click", () => {
  const text = gratitudeInput.value.trim();
  if (text) {
    savedGratitude.push(text);
    localStorage.setItem("gratitudeEntries", JSON.stringify(savedGratitude));
    gratitudeInput.value = "";
    displayGratitude();
    alert("✨ Gratitude saved! Keep being thankful!");
  }
});

// 🌈 Daily Positivity Quotes
const quotes = [
  "You are enough, just as you are. 🌻",
  "Breathe in calm, breathe out stress. 🌬",
  "Every small step counts. 🌱",
  "You’ve survived 100% of your bad days. 💪",
  "Happiness is a choice — choose it today. 🌞",
  "Don’t chase happiness. Create it. 💖",
  "Your mind is powerful — train it to be peaceful. 🧘‍♀️",
  "You deserve rest, peace, and love. ☁️"
];
const dailyQuote = document.getElementById("dailyQuote");
const newQuote = document.getElementById("newQuote");

function showQuote() {
  const random = Math.floor(Math.random() * quotes.length);
  dailyQuote.textContent = quotes[random];
}
newQuote.addEventListener("click", showQuote);
showQuote();

// 💥 Stress Buster Game
const stressButton = document.getElementById("stressButton");
const stressResult = document.getElementById("stressResult");
let popCount = 0;

stressButton.addEventListener("click", () => {
  popCount++;
  stressButton.textContent = "🎉 POPPED! (" + popCount + ")";
  stressButton.style.transform = "scale(0.9)";
  setTimeout(() => {
    stressButton.textContent = "🎈 POP ME!";
    stressButton.style.transform = "scale(1)";
  }, 400);
  stressResult.textContent = `Popped ${popCount} times! 💥 Great stress relief!`;
});

// 🔙 Back to Dashboard Functionality
// const backToDashboard = document.getElementById("backToDashboard");
// const calmZone = document.getElementById("calmZone");
// const dashboard = document.getElementById("dashboard"); // your main section id (adjust if named differently)

// if (backToDashboard && calmZone && dashboard) {
//   backToDashboard.addEventListener("click", () => {
//     calmZone.style.display = "none";
//     dashboard.style.display = "block";
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   });
// }

// 🔙 Back Button Logic — Fix
document.addEventListener("DOMContentLoaded", () => {
  const backButton = document.getElementById("backToDashboard");
  const calmZone = document.getElementById("calmZone");
  const dashboard = document.getElementById("dashboard");

  if (backButton && calmZone && dashboard) {
    backButton.addEventListener("click", () => {
      calmZone.classList.add("hidden");
      dashboard.classList.remove("hidden");

      // smooth scroll up
      window.scrollTo({ top: 0, behavior: "smooth" });

      // optional feedback
      const msg = document.createElement("div");
      msg.textContent = "Back to Dashboard ✅";
      msg.className =
        "fixed bottom-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg animate-bounce";
      document.body.appendChild(msg);
      setTimeout(() => msg.remove(), 1500);
    });
  }
});


// 1️⃣ Anxiety Relief Tips
// const tips = [
//   "Take deep, slow breaths 🌬",
//   "Drink a glass of water 💧",
//   "Stretch your arms & shoulders 🧘",
//   "Write down what’s bothering you ✍️",
//   "Listen to calm music 🎵",
//   "Go for a short walk 🚶",
//   "Remind yourself: 'This feeling will pass.' 💖",
//   "Smile softly — it releases calm hormones 😊"
// ];
// const tipsList = document.getElementById("tipsList");
// tips.forEach(t => {
//   const li = document.createElement("li");
//   li.textContent = "• " + t;
//   li.className = "hover:text-yellow-200 transition-colors";
//   tipsList.appendChild(li);
// });

// 2️⃣ Yoga Section
const yogaPoses = [
  "Cat-Cow Pose 🐈‍⬛ — great for relaxing your spine.",
  "Child’s Pose 🧒 — gently stretches back & hips.",
  "Mountain Pose ⛰ — stand tall and breathe calmly.",
  "Neck Rolls 🔄 — ease tension in neck & shoulders.",
  "Forward Bend 🌾 — releases stress instantly."
];
let yogaIndex = 0;
const yogaTip = document.getElementById("yogaTip");
const nextYoga = document.getElementById("nextYoga");
function showYoga() {
  yogaTip.textContent = yogaPoses[yogaIndex];
  yogaIndex = (yogaIndex + 1) % yogaPoses.length;
}
nextYoga.addEventListener("click", showYoga);
showYoga(); // initial tip

// 3️⃣ 4-7-8 Breathing Animation
const startBreath = document.getElementById("startBreath");
const breatheBubble = document.getElementById("breatheBubble");
startBreath.addEventListener("click", () => {
  let step = 0;
  const phases = ["Inhale 4s 🌬", "Hold 7s ✨", "Exhale 8s 💨"];
  const breathInterval = setInterval(() => {
    breatheBubble.textContent = phases[step];
    if (step === 0) breatheBubble.style.transform = "scale(1.5)";
    if (step === 1) breatheBubble.style.backgroundColor = "#A78BFA";
    if (step === 2) breatheBubble.style.transform = "scale(0.8)";
    step++;
    if (step >= phases.length) {
      clearInterval(breathInterval);
      breatheBubble.style.transform = "scale(1)";
      breatheBubble.textContent = "You did it 🌿";
      setTimeout(() => (breatheBubble.textContent = ""), 3000);
    }
  }, 4000);
});



}); // DOMContentLoaded end
