// ================================
// Animate Gradient Background on Scroll & Click
// ================================
const body = document.body;
window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY;
    const colors = [
        '#ff9a9e', '#fad0c4', '#a1c4fd', '#c2e9fb', '#fbc2eb', '#ffdde1'
    ];
    const colorIndex = scrollPos % colors.length;
    body.style.background = `linear-gradient(270deg, ${colors[colorIndex]}, ${colors[(colorIndex+1)%colors.length]})`;
});

// Click to boost positivity
body.addEventListener('click', () => {
    confetti({ particleCount: 150, spread: 100, origin: { y: 0.6 } });
});

// ================================
// Glow + Pulse on Hover Elements
// ================================
const hoverGlowElements = document.querySelectorAll('.hover-glow');
hoverGlowElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
        el.style.boxShadow = '0 0 25px 5px rgba(255,255,255,0.8)';
        el.style.transform = 'scale(1.08)';
    });
    el.addEventListener('mouseleave', () => {
        el.style.boxShadow = '';
        el.style.transform = '';
    });
});

// ================================
// Mini Motivational Pop-ups
// ================================
function popMiniMessage(text) {
    const msg = document.createElement('div');
    msg.innerText = text;
    msg.className = 'fixed top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-yellow-300 text-black font-bold p-4 rounded-xl shadow-lg animate-fadeSlide';
    document.body.appendChild(msg);
    setTimeout(() => msg.remove(), 2500);
}

document.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
        popMiniMessage('Keep going! 💪🌟');
    });
});

// ================================
// Emoji Reaction Animation
// ================================
function emojiClickAnimation(emojiEl){
    emojiEl.classList.add('animate-bounce');
    setTimeout(()=>emojiEl.classList.remove('animate-bounce'), 800);
    confetti({ particleCount: 70, spread: 80, origin:{y:0.6} });
}

// Attach to all emoji buttons dynamically
document.querySelectorAll('.emoji-button').forEach(btn=>{
    btn.addEventListener('click', ()=>emojiClickAnimation(btn));
});

// ================================
// Smooth Fade Slide Animation for New Cards
// ================================
function animateCard(card){
    card.style.opacity = 0;
    card.style.transform = 'translateY(20px)';
    setTimeout(()=>{
        card.style.transition = 'all 0.6s ease';
        card.style.opacity = 1;
        card.style.transform = 'translateY(0)';
    },100);
}

// ================================
// Auto Cycle Background Colors (Extreme Positivity Mode)
// ================================
const vibrantColors = ['#ff9a9e','#fad0c4','#a1c4fd','#c2e9fb','#fbc2eb','#ffdde1','#f9f586','#c6ffdd','#a8edea'];
let currentColorIndex = 0;
setInterval(()=>{
    body.style.background = `linear-gradient(270deg, ${vibrantColors[currentColorIndex]}, ${vibrantColors[(currentColorIndex+1)%vibrantColors.length]})`;
    currentColorIndex = (currentColorIndex + 1) % vibrantColors.length;
}, 10000); // change every 10 sec

