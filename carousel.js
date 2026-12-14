// Band carousel. Without JavaScript the bands simply show as a list.
const SECONDS = 7; // how long each band stays on screen

const carousel = document.querySelector('.carousel');
const slides = [...carousel.querySelectorAll('.act')];
const controls = carousel.querySelector('.controls');
const track = carousel.querySelector('.slides');
const playButton = controls.querySelector('.play');
const picks = [...controls.querySelectorAll('[data-slide]')];

let current = 0;
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let hovering = false;
let focused = false;
let timer;

function show(index) {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle('active', i === current));
  picks.forEach((pick, i) => pick.setAttribute('aria-current', i === current));
}

// Restart the countdown whenever something changes
function schedule() {
  clearTimeout(timer);
  playButton.textContent = playing ? 'Pause' : 'Play';
  track.setAttribute('aria-live', playing ? 'off' : 'polite');
  if (playing && !hovering && !focused && !document.hidden) {
    timer = setTimeout(() => { show(current + 1); schedule(); }, SECONDS * 1000);
  }
}

// Links such as music.html#akey-amy open on that band and stay there
function showFromAddress() {
  const index = slides.findIndex(slide => '#' + slide.id === location.hash);
  if (index >= 0) {
    show(index);
    playing = false;
    schedule();
  }
}

controls.querySelector('.prev').addEventListener('click', () => { show(current - 1); schedule(); });
controls.querySelector('.next').addEventListener('click', () => { show(current + 1); schedule(); });
playButton.addEventListener('click', () => { playing = !playing; schedule(); });
picks.forEach((pick, i) => pick.addEventListener('click', () => { show(i); schedule(); }));

// Hold still while someone is reading or using a link
track.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hovering = true; schedule(); } });
track.addEventListener('pointerleave', () => { hovering = false; schedule(); });
track.addEventListener('focusin', () => { focused = true; schedule(); });
track.addEventListener('focusout', () => { focused = false; schedule(); });

// Swipe on phones
let startX = null;
track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
track.addEventListener('touchend', e => {
  const moved = e.changedTouches[0].clientX - startX;
  if (Math.abs(moved) > 50) { show(current + (moved < 0 ? 1 : -1)); schedule(); }
});

document.addEventListener('visibilitychange', schedule);
window.addEventListener('hashchange', showFromAddress);

carousel.classList.add('ready');
controls.hidden = false;
show(0);
schedule();
showFromAddress();
