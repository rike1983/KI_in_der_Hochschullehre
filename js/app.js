// ===========================
// STAGE + SLIDES
// ===========================

const stage = document.getElementById('stage');
const slides = Array.from(document.querySelectorAll('.slide'));
const counter = document.getElementById('counter');

let current = 0;


// ===========================
// SCALING (STABIL)
// ===========================

function scaleStage(){
  if(!stage) return;

  const STAGE_W = 960;
  const STAGE_H = 540;

  const base = Math.min(
  window.innerWidth / STAGE_W,
  window.innerHeight / STAGE_H
);

// 👉 gleichmäßiger Rand rundherum
const s = base * 0.92;


  stage.style.transform = `translate(-50%, -50%) scale(${s})`;
}


// ===========================
// NAVIGATION
// ===========================

function showSlide(index){
  current = Math.max(0, Math.min(slides.length - 1, index));

  slides.forEach((s, i) => {
    s.classList.toggle('active', i === current);
  });

  if(counter){
    counter.textContent = `${current + 1} / ${slides.length}`;
  }
}

function nextSlide(){ showSlide(current + 1); }
function prevSlide(){ showSlide(current - 1); }


// Buttons nur wenn vorhanden
const btnNext = document.getElementById('btnNext');
const btnPrev = document.getElementById('btnPrev');

if(btnNext) btnNext.addEventListener('click', nextSlide);
if(btnPrev) btnPrev.addEventListener('click', prevSlide);


// Keyboard
window.addEventListener('keydown', (e) => {
  const key = e.key;

  if (key === 'ArrowRight' || key === ' ' || key === 'PageDown') {
    e.preventDefault();
    nextSlide();
  } 
  else if (key === 'ArrowLeft' || key === 'PageUp') {
    e.preventDefault();
    prevSlide();
  } 
  else if (key === 'Escape') {
    closePopup();
  }
});


// INIT (WICHTIG!)
window.addEventListener('resize', scaleStage);
scaleStage();
showSlide(0);



// ====================================================
// ✅ POPUP SYSTEM (funktioniert stabil bei dir bereits)
// ====================================================

const overlay = document.getElementById("popup-overlay");
const closeBtn = document.getElementById("popup-close");
const content = document.getElementById("popup-content");

function openPopup(key){
  if(!overlay || !content) return;

  const template = document.getElementById("popup-" + key);

  if(template){
    content.innerHTML = template.innerHTML;
  } else {
    content.innerHTML = "<p>Kein Inhalt vorhanden</p>";
  }

  overlay.classList.add("active");
}

function closePopup(){
  if(!overlay) return;
  overlay.classList.remove("active");
}

if(closeBtn){
  closeBtn.addEventListener("click", closePopup);
}

if(overlay){
  overlay.addEventListener("click", e=>{
    if(e.target === overlay){
      closePopup();
    }
  });
}



// ====================================================
// 🚫 WICHTIG: CAROUSEL VORERST KOMPLETT DEAKTIVIERT
// ====================================================

function openCarousel(key){
  const overlay = document.getElementById("popup-overlay");
  const content = document.getElementById("popup-content");

  if(!overlay || !content) return;

  const template = document.getElementById("carousel-" + key);

  if(!template){
    content.innerHTML = "<p>Keine Bilder vorhanden</p>";
    overlay.classList.add("active");
    return;
  }

  // 👉 Bilder sammeln
  const images = Array.from(template.querySelectorAll("img")).map(img => img.src);

  let index = 0;

  function render(){
    content.innerHTML = `
      <div class="carousel">
        <img src="${images[index]}" class="carousel-img">

        <div class="carousel-controls">
          <button onclick="prevImage()">←</button>
          <span>${index + 1} / ${images.length}</span>
          <button onclick="nextImage()">→</button>
        </div>
      </div>
    `;
  }

  window.nextImage = function(){
    index = (index + 1) % images.length;
    render();
  }

  window.prevImage = function(){
    index = (index - 1 + images.length) % images.length;
    render();
  }

  render();
  overlay.classList.add("active");
}


// ====================================================
// FOLIE 3 — WORKFLOW-SPOTLIGHT
// Klick / Tasten 1–5 / ESC auf Folie 3 fokussiert eine
// der fünf Karten. Klick außerhalb hebt den Fokus auf.
// ====================================================

(function initWorkflowSpotlight(){
  const wfFlow = document.querySelector('.wf-flow');
  if (!wfFlow) return;

  const wfCards = Array.from(wfFlow.querySelectorAll('.wf-card'));
  if (wfCards.length === 0) return;

  // Folie-Container für „Klick außerhalb der Karten"
  const wfSlide = wfFlow.closest('.slide');

  function setFocus(idx){
    if (idx === null || idx < 0 || idx >= wfCards.length){
      wfFlow.classList.remove('has-focus');
      wfCards.forEach(c => c.classList.remove('is-focused'));
      return;
    }
    wfFlow.classList.add('has-focus');
    wfCards.forEach((c, i) => c.classList.toggle('is-focused', i === idx));
  }

  // Klick auf Karte: fokussieren / toggle. Detail-Trigger bekommt
  // einen eigenen Handler unten und stoppt die Propagation, damit
  // er nicht zugleich das Spotlight togglet.
  wfCards.forEach((card, i) => {
    card.addEventListener('click', (e) => {
      e.stopPropagation();

      // Klick auf Detail-Pille: Popup öffnen, Spotlight nicht ändern
      const trigger = e.target.closest('.wf-detail-trigger');
      if (trigger){
        const detailKey = card.getAttribute('data-detail');
        if (detailKey && typeof window.openPopup === 'function'){
          window.openPopup(detailKey);
        }
        return;
      }

      if (card.classList.contains('is-focused')){
        setFocus(null);
      } else {
        setFocus(i);
      }
    });
  });

  // Hilfsfunktion: aktuell fokussierte Karte (oder null)
  function getFocusedCard(){
    return wfCards.find(c => c.classList.contains('is-focused')) || null;
  }

  // Klick irgendwo sonst auf der Folie: unfocus
  if (wfSlide){
    wfSlide.addEventListener('click', (e) => {
      // Wenn das Click-Target keine Karte ist (oder darin), unfocus
      if (!e.target.closest('.wf-card')){
        setFocus(null);
      }
    });
  }

  // Tastenkürzel — nur greifen, wenn Folie 3 aktiv und kein Popup offen
  function isSlideActive(){
    return wfSlide && wfSlide.classList.contains('active');
  }
  function isPopupOpen(){
    const ov = document.getElementById('popup-overlay');
    return ov && ov.classList.contains('active');
  }

  window.addEventListener('keydown', (e) => {
    if (!isSlideActive() || isPopupOpen()) return;

    // Ziffer 1–5
    const num = parseInt(e.key, 10);
    if (!isNaN(num) && num >= 1 && num <= wfCards.length){
      e.preventDefault();
      e.stopImmediatePropagation();
      setFocus(num - 1);
      return;
    }

    // Taste D: Wenn eine Karte fokussiert ist und data-detail hat,
    // öffne das zugehörige Popup.
    if ((e.key === 'd' || e.key === 'D') && !e.metaKey && !e.ctrlKey && !e.altKey){
      const focused = getFocusedCard();
      if (focused && focused.hasAttribute('data-detail')){
        e.preventDefault();
        e.stopImmediatePropagation();
        const detailKey = focused.getAttribute('data-detail');
        if (typeof window.openPopup === 'function'){
          window.openPopup(detailKey);
        }
      }
      return;
    }

    // ESC: nur unfocus wenn Spotlight aktiv (sonst soll der Original-
    // ESC-Handler weiterhin Popups schließen können)
    if (e.key === 'Escape' && wfFlow.classList.contains('has-focus')){
      e.preventDefault();
      e.stopImmediatePropagation();
      setFocus(null);
    }
  }, true);  // capture-phase: greift vor dem normalen Listener

  // Slide-Wechsel: Spotlight zurücksetzen, damit beim nächsten Besuch
  // der Folie wieder alles neutral ist
  const observer = new MutationObserver(() => {
    if (!isSlideActive() && wfFlow.classList.contains('has-focus')){
      setFocus(null);
    }
  });
  if (wfSlide){
    observer.observe(wfSlide, { attributes: true, attributeFilter: ['class'] });
  }
})();
