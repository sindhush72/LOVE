/* ============================================
   MAGICAL SCROLL GIFT - Romantic Version
   Classic scroll + gold stardust trails
   ============================================ */

(function () {
  'use strict';

  const giftTitle = document.getElementById('giftTitle');
  const scrollContainer = document.getElementById('scrollContainer');
  const scrollPaper = document.getElementById('scrollPaper');
  const bottomRoll = document.querySelector('#scrollContainer .bottom-roll');
  const messageArea = document.getElementById('messageArea');

  const poemScrollContainer = document.getElementById('poemScrollContainer');
  const poemPaper = document.getElementById('poemPaper');
  const poemBottomRoll = document.querySelector('#poemScrollContainer .bottom-roll');
  const poemArea = document.getElementById('poemArea');
  const poemLabel = document.getElementById('poemLabel');

  const peacock = document.getElementById('peacock');
  const feather = document.getElementById('feather');
  const quill = document.getElementById('quill');
  const hint = document.getElementById('hint');
  const particlesCanvas = document.getElementById('particles');
  const stardustCanvas = document.getElementById('stardust');

  const cfg = window.CONFIG || {};
  const timings = Object.assign({
    scrollUnroll: 3200,
    peacockFly: 2500,
    featherDrop: 1100,
    stardustPick: 1700,
    writingStartDelay: 450,
    letterDelay: 36,
    betweenScrolls: 1600
  }, cfg.timings || {});

  let ambientParticles = [];
  let stardustParticles = [];
  let writing = false;
  let quillPos = { x: 0, y: 0 };
  let stardustLoopId = null;
  let trailActive = false;

  function initAmbientParticles() {
    const ctx = particlesCanvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    function resize() {
      particlesCanvas.width = window.innerWidth * dpr;
      particlesCanvas.height = window.innerHeight * dpr;
      particlesCanvas.style.width = window.innerWidth + 'px';
      particlesCanvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    const count = Math.min(80, Math.floor(window.innerWidth / 16));
    ambientParticles = [];
    for (let i = 0; i < count; i++) {
      const isGold = Math.random() > 0.4;
      ambientParticles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * 2.6 + 0.5,
        speedY: -(Math.random() * 0.4 + 0.06),
        speedX: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.5 + 0.12,
        color: isGold ? '212,175,55' : (Math.random() > 0.5 ? '196,69,105' : '240,215,123')
      });
    }

    function drawAmbient() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ambientParticles.forEach(p => {
        p.x += p.speedX;
        p.y += p.speedY;
        if (p.y < -12) {
          p.y = window.innerHeight + 12;
          p.x = Math.random() * window.innerWidth;
        }
        if (p.x < -12) p.x = window.innerWidth + 12;
        if (p.x > window.innerWidth + 12) p.x = -12;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + p.color + ', ' + p.opacity + ')';
        ctx.fill();
      });
      requestAnimationFrame(drawAmbient);
    }
    drawAmbient();
  }

  function initStardust() {
    const ctx = stardustCanvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    function resize() {
      stardustCanvas.width = window.innerWidth * dpr;
      stardustCanvas.height = window.innerHeight * dpr;
      stardustCanvas.style.width = window.innerWidth + 'px';
      stardustCanvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);
    return { ctx: ctx, resize: resize };
  }
  const stardust = initStardust();

  function spawnGoldBurst(cx, cy, count, speed) {
    count = count || 55;
    speed = speed || 3.5;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const sp = Math.random() * speed + 1.0;
      stardustParticles.push({
        x: cx + (Math.random() - 0.5) * 16,
        y: cy + (Math.random() - 0.5) * 16,
        vx: Math.cos(angle) * sp,
        vy: Math.sin(angle) * sp,
        life: 1,
        decay: Math.random() * 0.013 + 0.006,
        size: Math.random() * 3.4 + 1.3,
        color: Math.random() > 0.25 ? '212,175,55' : '240,215,123',
        trail: []
      });
    }
  }

  function spawnQuillTrail(x, y) {
    for (let k = 0; k < 3; k++) {
      stardustParticles.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2 - 0.4,
        life: 0.75,
        decay: 0.035 + Math.random() * 0.02,
        size: Math.random() * 2.4 + 0.9,
        color: Math.random() > 0.3 ? '212,175,55' : '240,215,123',
        trail: []
      });
    }
  }

  function spawnTinySpark(x, y) {
    for (let k = 0; k < 6; k++) {
      stardustParticles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 3.0,
        vy: (Math.random() - 0.5) * 3.0 - 0.9,
        life: 0.9,
        decay: 0.04,
        size: Math.random() * 2.6 + 1.0,
        color: '212,175,55',
        trail: []
      });
    }
  }

  function updateStardust(targetX, targetY, attract) {
    const ctx = stardust.ctx;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    stardustParticles = stardustParticles.filter(function(p) {
      if (attract) {
        const dx = targetX - p.x;
        const dy = targetY - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        p.vx += (dx / dist) * 0.4;
        p.vy += (dy / dist) * 0.4;
        p.vx *= 0.90;
        p.vy *= 0.90;
      }

      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;

      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 8) p.trail.shift();

      if (p.life <= 0) return false;

      p.trail.forEach(function(t, i) {
        const alpha = (i / p.trail.length) * p.life * 0.5;
        ctx.beginPath();
        ctx.arc(t.x, t.y, p.size * 0.4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + p.color + ', ' + alpha + ')';
        ctx.fill();
      });

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + p.color + ', ' + p.life + ')';
      ctx.shadowBlur = 16;
      ctx.shadowColor = 'rgba(' + p.color + ', 0.9)';
      ctx.fill();
      ctx.shadowBlur = 0;

      return true;
    });
  }

  function setQuillPosition(x, y, rotate) {
    rotate = rotate || 0;
    quill.style.left = x + 'px';
    quill.style.top = y + 'px';
    quill.style.transform = 'translate(-50%, -90%) rotate(' + rotate + 'deg)';
    quillPos = { x: x, y: y };
  }

  function prepareText(areaEl, rawText, signature) {
    areaEl.innerHTML = '';
    const lines = (rawText || '').trim().split('\n');
    lines.forEach(function(line, li) {
      if (li > 0) areaEl.appendChild(document.createElement('br'));
      for (let i = 0; i < line.length; i++) {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = line[i] === ' ' ? '\u00A0' : line[i];
        areaEl.appendChild(span);
      }
    });

    if (signature) {
      areaEl.appendChild(document.createElement('br'));
      const sig = document.createElement('span');
      sig.className = 'signature';
      for (let i = 0; i < signature.length; i++) {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = signature[i] === ' ' ? '\u00A0' : signature[i];
        sig.appendChild(span);
      }
      areaEl.appendChild(sig);
    }
  }

  function prepareMessages() {
    prepareText(messageArea, cfg.message, cfg.signature || '');
    prepareText(poemArea, cfg.poem || '', '');
    if (poemLabel) poemLabel.textContent = cfg.poemTitle || 'Poem';
  }

  function writeInto(areaEl, onComplete) {
    const chars = areaEl.querySelectorAll('.char');
    let i = 0;
    writing = true;
    trailActive = true;
    quill.classList.add('writing');

    const content = areaEl.closest('.paper-content');

    function nextChar() {
      if (i >= chars.length) {
        writing = false;
        trailActive = false;
        quill.classList.remove('writing');
        if (typeof onComplete === 'function') onComplete();
        return;
      }

      const char = chars[i];
      char.classList.add('visible');

      if (content) {
        const charRect = char.getBoundingClientRect();
        const contentRect = content.getBoundingClientRect();
        if (charRect.bottom > contentRect.bottom - 18) {
          content.scrollTop += (charRect.bottom - contentRect.bottom + 28);
        }
      }

      const rect = char.getBoundingClientRect();
      const targetX = rect.left + rect.width / 2 + (Math.random() * 4 - 2);
      const targetY = rect.top + rect.height * 0.65 + (Math.random() * 3 - 1.5);

      quill.style.transition = 'left 0.065s linear, top 0.065s linear, transform 0.08s ease';
      setQuillPosition(targetX, targetY, -15 + (Math.random() * 8 - 4));

      spawnQuillTrail(targetX, targetY);

      if (i % 5 === 0) spawnTinySpark(targetX, targetY);

      i++;
      setTimeout(nextChar, timings.letterDelay + (Math.random() * 14 - 5));
    }

    nextChar();
  }

  function wait(ms) {
    return new Promise(function(resolve) { setTimeout(resolve, ms); });
  }

  async function startSequence() {
    giftTitle.textContent = cfg.title || 'A Magical Message';
    giftTitle.classList.add('visible');
    hint.classList.add('visible');

    await wait(1500);

    giftTitle.classList.add('fade-out');
    scrollContainer.classList.add('visible');
    hint.classList.add('fade');

    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.28;
    spawnGoldBurst(cx, cy, 40, 2.8);

    await wait(700);

    scrollPaper.classList.add('unrolled');
    setTimeout(function() { bottomRoll.classList.add('visible'); }, timings.scrollUnroll * 0.55);

    const unrollBurst = setInterval(function() {
      spawnGoldBurst(cx + (Math.random()-0.5)*80, cy + 40 + Math.random()*60, 8, 1.8);
    }, 280);

    await wait(timings.scrollUnroll + 300);
    clearInterval(unrollBurst);

    peacock.classList.add('flying');
    setTimeout(function() {
      peacock.style.display = 'none';
      peacock.style.visibility = 'hidden';
      if (peacock.parentNode) peacock.remove();
    }, timings.peacockFly + 150);

    await wait(timings.peacockFly * 0.45);
    feather.classList.add('dropping');

    await wait(timings.featherDrop + 220);

    feather.classList.add('gone');
    feather.style.display = 'none';

    quill.classList.add('visible');
    const startX = window.innerWidth / 2;
    const startY = window.innerHeight * 0.30;
    setQuillPosition(startX, startY, 0);
    spawnGoldBurst(startX, startY, 65, 3.8);

    await wait(280);

    var liftStart = performance.now();
    function liftFrame(now) {
      var t = Math.min(1, (now - liftStart) / timings.stardustPick);
      var ease = 1 - Math.pow(1 - t, 3);
      var liftY = startY - ease * 80;
      var slightX = startX + Math.sin(t * Math.PI * 3.1) * 18;
      setQuillPosition(slightX, liftY, -7 + Math.sin(t * 8) * 6);
      updateStardust(slightX, liftY, true);

      if (t < 1) requestAnimationFrame(liftFrame);
      else moveToFirstWriting();
    }
    requestAnimationFrame(liftFrame);

    stardustLoopId = setInterval(function() {
      updateStardust(quillPos.x, quillPos.y, false);
      if (trailActive) {
        if (Math.random() > 0.6) spawnQuillTrail(quillPos.x, quillPos.y);
      }
    }, 26);
  }

  function moveToFirstWriting() {
    var firstChar = messageArea.querySelector('.char');
    if (!firstChar) {
      finishFirstScroll();
      return;
    }
    var rect = firstChar.getBoundingClientRect();
    quill.style.transition = 'left 0.95s cubic-bezier(0.4, 0, 0.2, 1), top 0.95s cubic-bezier(0.4, 0, 0.2, 1), transform 0.95s ease';
    setQuillPosition(rect.left + 6, rect.top + rect.height * 0.6, -16);

    setTimeout(function() {
      writeInto(messageArea, finishFirstScroll);
    }, timings.writingStartDelay + 280);
  }

  function finishFirstScroll() {
    quill.style.transition = 'opacity 1.1s ease, transform 1.1s ease';
    quill.style.opacity = '0.35';

    setTimeout(async function() {
      scrollContainer.classList.add('hidden-away');
      await wait(timings.betweenScrolls);

      poemScrollContainer.classList.add('visible');
      var pcx = window.innerWidth / 2;
      var pcy = window.innerHeight * 0.25;
      spawnGoldBurst(pcx, pcy, 45, 3.0);

      await wait(550);

      poemPaper.classList.add('unrolled');
      setTimeout(function() { poemBottomRoll.classList.add('visible'); }, timings.scrollUnroll * 0.5);

      await wait(timings.scrollUnroll + 350);

      quill.style.opacity = '1';
      var firstPoemChar = poemArea.querySelector('.char');
      if (firstPoemChar) {
        var rect = firstPoemChar.getBoundingClientRect();
        quill.style.transition = 'left 0.85s cubic-bezier(0.4, 0, 0.2, 1), top 0.85s cubic-bezier(0.4, 0, 0.2, 1)';
        setQuillPosition(rect.left + 5, rect.top + rect.height * 0.6, -15);

        setTimeout(function() {
          writeInto(poemArea, function() {
            setTimeout(function() {
              quill.style.transition = 'opacity 1.6s ease';
              quill.style.opacity = '0.28';
              setTimeout(function() {
                if (stardustLoopId) clearInterval(stardustLoopId);
                stardust.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
              }, 3500);
            }, 800);
          });
        }, 450);
      }
    }, 1100);
  }

  function init() {
    prepareMessages();
    initAmbientParticles();
    setTimeout(startSequence, 450);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  document.addEventListener('gesturestart', function(e) { e.preventDefault(); });
  document.addEventListener('gesturechange', function(e) { e.preventDefault(); });
})();
