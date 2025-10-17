document.addEventListener('DOMContentLoaded', () => {
  const refreshBtn = document.getElementById('refreshAdmin');
  const logout = document.getElementById('adminLogout');
  const allMoodsList = document.getElementById('allMoodsList');
  const totalEntries = document.getElementById('totalEntries');
  const morningNight = document.getElementById('morningNight');
  const reqCount = document.getElementById('reqCount');

  
  
  // Dark / Light Mode for Admin
const themeBtn = document.getElementById('themeToggle');

// Check previous setting
if(localStorage.getItem('trinetraTheme')==='dark') {
    document.body.classList.add('dark-mode');
    themeBtn.innerText = '☀️ Light Mode';
}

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

// get pools
  function loadPools(){
    const pool = JSON.parse(localStorage.getItem('trinetraAdminPool') || '[]');
    const requests = JSON.parse(localStorage.getItem('trinetraCounsellorReq') || '[]');
    return { pool, requests };
  }

  function renderAdmin(){
    const { pool, requests } = loadPools();
    // total
    totalEntries.innerText = pool.length;
    const morning = pool.filter(p=>p.timeOfDay==='Morning').length;
    const night = pool.filter(p=>p.timeOfDay==='Night').length;
    morningNight.innerText = `${morning} Morning • ${night} Night`;
    reqCount.innerText = requests.length;

    // list
    allMoodsList.innerHTML = '';
    pool.slice().reverse().forEach(p=>{
      const div = document.createElement('div');
      div.className = 'mood-item';
      div.innerHTML = `<div class="font-semibold">${escapeHtml(p.name)} • ${p.moodEmoji}</div>
                       <div class="text-sm text-muted">${p.date} • ${p.timeOfDay}</div>
                       <div class="mt-1 italic">${escapeHtml(p.moodText)}</div>`;
      allMoodsList.appendChild(div);
    });

    // charts
    drawCharts(pool);
  }

  function drawCharts(pool){
    // Pie: distribution of moods
    const counts = {};
    pool.forEach(p=> counts[p.moodEmoji] = (counts[p.moodEmoji]||0)+1);
    const labels = Object.keys(counts);
    const data = Object.values(counts);
    // pie
    const pieCtx = document.getElementById('adminPie').getContext('2d');
    if(window.adminPie) window.adminPie.destroy();
    window.adminPie = new Chart(pieCtx, {
      type:'pie',
      data:{ labels, datasets:[{ data, backgroundColor:['#FFD93D','#8FD694','#8FB8FF','#FF9AA2','#C6B6FF'] }] },
      options:{ responsive:true, plugins:{ legend:{ position:'bottom' } } }
    });

    // line: trend (last 12 entries)
    const recent = pool.slice(-12);
    const lineCtx = document.getElementById('adminLine').getContext('2d');
    if(window.adminLine) window.adminLine.destroy();
    window.adminLine = new Chart(lineCtx, {
      type:'line',
      data:{
        labels: recent.map(r=> `${r.name} (${r.date})`),
        datasets:[{
          label:'Mood points (mapped)',
          data: recent.map(r=> mapEmojiToScore(r.moodEmoji)),
          borderColor:'#7C83FD', backgroundColor:'rgba(124,131,253,0.2)', tension:0.4, fill:true
        }]
      },
      options:{ responsive:true, scales:{ y:{ min:0, max:5 } } }
    });
  }

  function mapEmojiToScore(e){
    const map = {'😄':5,'🙂':4,'😐':3,'😔':2,'😢':1};
    return map[e]||3;
  }

  function escapeHtml(s){ return (s+'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]); }

  refreshBtn.addEventListener('click', renderAdmin);
  logout.addEventListener('click', ()=>{ localStorage.removeItem('trinetraUser'); location.href='index.html'; });

  // initial
  renderAdmin();
});
