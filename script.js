// ========== GELİŞMİŞ UZAY ARKA PLANI ==========
const canvas = document.getElementById('spaceCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// --- GALAKSİ KATMANI ---
let time = 0;
function drawGalaxy() {
  const width = canvas.width;
  const height = canvas.height;
  
  // Dikey gradyan: koyu mor → mavi → pembe
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#0c052b');     // Koyu mor
  gradient.addColorStop(0.5, '#1a1a40');   // Gece mavisi
  gradient.addColorStop(1, '#2a0a3a');     // Pembe tonu

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Dalgalı renk efekti (basit sinüs dalgaları)
  const waveCount = 3;
  for (let i = 0; i < waveCount; i++) {
    const frequency = 0.0005 + i * 0.0002;
    const amplitude = 30 + i * 20;
    const speed = 0.00002 + i * 0.00001;
    const colorIntensity = 0.1 - i * 0.03;

    ctx.beginPath();
    for (let x = 0; x < width; x += 5) {
      const y = height / 2 + Math.sin(x * frequency + time * speed) * amplitude;
      const alpha = Math.abs(Math.sin(x * 0.01 + time * 0.0001)) * colorIntensity;
      
      ctx.fillStyle = `rgba(180, 80, 255, ${alpha})`; // Pembe-mor ton
      ctx.fillRect(x, y, 5, 2);
    }
  }

  time += 1;
}

// --- YILDIZLAR ---
class Star {
  constructor() {
    this.reset();
    this.size = Math.random() * 1.8;
    this.brightness = Math.random() * 0.8 + 0.2;
    this.twinkleSpeed = Math.random() * 0.02 + 0.01;
    this.twinklePhase = Math.random() * Math.PI * 2;
    this.color = Math.random() > 0.7 ? 
      `hsl(${Math.random() * 60 + 300}, 70%, 80%)` : // Pembe ton
      'white';
  }

  reset() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.speed = Math.random() * 0.8 + 0.2;
  }

  update() {
    this.y += this.speed;
    if (this.y > canvas.height) this.reset();
  }

  draw() {
    const twinkle = Math.sin(time * this.twinkleSpeed + this.twinklePhase) * 0.5 + 0.5;
    const alpha = this.brightness * (0.5 + twinkle * 0.5);
    ctx.fillStyle = this.color.replace('80%)', `${alpha * 100}%)`);
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

const stars = Array.from({ length: 180 }, () => new Star());

function animateBackground() {
  drawGalaxy();
  stars.forEach(star => {
    star.update();
    star.draw();
  });
  requestAnimationFrame(animateBackground);
}
animateBackground();

// ========== ŞARKI VE METİN KISMI (AYNI KALIYOR) ==========
const lyricGroups = [
  ["I cannot vanish", "You will not scare me"],
  ["try to get through it", "Try to push through it"],
  ["You were not thinking", "that i will not do it"],
  ["They be loving someone", "and i'm another story"],
  ["Take the next ticket", "Get the next train"],
  ["Why would I do it?", "Anyone'd think that"]
];

const durations = [2.5, 3.5, 3.0, 4.0, 3.5, 3.5];

const playButton = document.getElementById('playButton');
const countdownEl = document.getElementById('countdown');
const lyricsContainer = document.getElementById('lyrics-container');
const audio = document.getElementById('audio');

let isPlaying = false;

playButton.addEventListener('click', () => {
  if (isPlaying) return;
  audio.play().catch(e => console.warn("Ses oynatılamadı:", e));
  playButton.style.display = 'none';
  isPlaying = true;
  startCountdown();
});

function startCountdown() {
  let count = 3;
  countdownEl.style.opacity = '1';
  const countdownInterval = setInterval(() => {
    if (count > 1) {
      countdownEl.textContent = count;
      count--;
    } else {
      countdownEl.textContent = "1";
      clearInterval(countdownInterval);
      setTimeout(() => {
        countdownEl.style.opacity = '0';
        setTimeout(() => {
          countdownEl.textContent = '';
          lyricsContainer.style.opacity = '1';
          startLyricsSequence();
        }, 300);
      }, 400);
    }
  }, 400);
}

async function startLyricsSequence() {
  for (let i = 0; i < lyricGroups.length; i++) {
    const group = lyricGroups[i];
    const duration = durations[i] * 1000;
    await showGroup(group, duration);
  }
  showFinalMessage();
}

function showGroup(lines, durationMs) {
  return new Promise((resolve) => {
    lyricsContainer.innerHTML = '';
    const elements = lines.map(line => {
      const el = document.createElement('div');
      el.className = 'lyric-line';
      el.style.opacity = '0';
      lyricsContainer.appendChild(el);
      return el;
    });

    let totalTime = typeText(elements[0], lines[0], 60);
    for (let i = 1; i < elements.length; i++) {
      setTimeout(() => typeText(elements[i], lines[i], 60), totalTime + 300);
    }

    setTimeout(() => {
      elements.forEach(el => {
        el.style.transition = 'opacity 0.4s';
        el.style.opacity = '0';
      });
      setTimeout(() => {
        elements.forEach(el => el.parentNode && el.remove());
        resolve();
      }, 400);
    }, durationMs);
  });
}

function typeText(element, text, delay) {
  element.textContent = '';
  element.style.opacity = '1';
  let i = 0;
  const interval = setInterval(() => {
    if (i < text.length) {
      element.textContent += text[i];
      i++;
    } else {
      clearInterval(interval);
    }
  }, delay);
  return text.length * delay;
}

function showFinalMessage() {
  lyricsContainer.innerHTML = '';

  const title = document.createElement('div');
  title.textContent = "Let It Happen";
  title.style.fontSize = "clamp(2.5rem, 8vw, 5rem)";
  title.style.opacity = '0';
  title.style.transition = 'opacity 1s';
  title.className = 'lyric-line';
  lyricsContainer.appendChild(title);

  const byline = document.createElement('div');
  byline.textContent = "by. Youssef";
  byline.style.fontSize = "clamp(1.2rem, 4vw, 2.2rem)";
  byline.style.opacity = '0';
  byline.style.transition = 'opacity 1s';
  byline.style.marginTop = '1rem';
  byline.className = 'lyric-line';
  lyricsContainer.appendChild(byline);

  setTimeout(() => {
    title.style.opacity = '1';
    setTimeout(() => {
      byline.style.opacity = '1';
    }, 600);
  }, 300);
}