// Band carousel. Without JavaScript the bands simply show as a list of tiles.
const FIRST_SECONDS = 3; // the first change comes sooner, so people see it moves by itself
const SECONDS = 5;       // how long each band stays on screen after that
const SLIDE_MS = 700; // how long the slide takes

const carousel = document.querySelector('.carousel');
const track = carousel.querySelector('.slides');
const slides = [...track.querySelectorAll('.act')];
const arrows = [...carousel.querySelectorAll('.arrow')];
const barRow = carousel.querySelector('.bars');
const bars = [...barRow.children];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let current = 0;
let playing = !calm.matches;
let timer;
let changed = false; // becomes true after the first automatic change

// direction: 1 slides in from the right, -1 from the left, 0 just swaps
function show(index, direction = 0) {
  const next = (index + slides.length) % slides.length;
  if (next === current && slides[next].classList.contains('active')) return;

  const leaving = slides[current];
  const arriving = slides[next];
  slides.forEach(slide => slide.getAnimations().forEach(a => a.cancel()));
  slides.forEach(slide => slide.classList.toggle('active', slide === arriving));
  current = next;
  bars.forEach((bar, i) => bar.setAttribute('aria-current', i === next));

  if (direction && !calm.matches && leaving !== arriving) {
    const timing = { duration: SLIDE_MS, easing: 'ease-in-out' };
    const at = x => ({ transform: `translateX(${x}%)`, visibility: 'visible' });
    leaving.animate([at(0), at(-100 * direction)], timing);
    arriving.animate([at(100 * direction), at(0)], timing);
  }
}

function schedule() {
  clearTimeout(timer);
  track.setAttribute('aria-live', playing ? 'off' : 'polite');
  if (playing && !document.hidden) {
    const wait = changed ? SECONDS : FIRST_SECONDS;
    timer = setTimeout(() => { changed = true; show(current + 1, 1); schedule(); }, wait * 1000);
  }
}

function pause() { playing = false; schedule(); }
function step(direction) { show(current + direction, direction); pause(); }

arrows[0].addEventListener('click', () => step(-1));
arrows[1].addEventListener('click', () => step(1));

// Each bar jumps to its band
bars.forEach((bar, i) => bar.addEventListener('click', () => {
  show(i, Math.sign(i - current));
  pause();
}));

// Clicking a tile pauses; clicking it again plays. Links just pause.
track.addEventListener('click', e => {
  if (e.target.closest('a')) return pause();
  playing = !playing;
  schedule();
});

// Keyboard users: stop when a link gets focus, and use the arrow keys
track.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) pause(); });
carousel.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
});

// Swipe on phones
let startX = 0;
track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
track.addEventListener('touchend', e => {
  const moved = e.changedTouches[0].clientX - startX;
  if (Math.abs(moved) > 50) step(moved < 0 ? 1 : -1);
});

// Links such as music.html#akey-amy open on that band and stay there
function showFromAddress() {
  const index = slides.findIndex(slide => '#' + slide.id === location.hash);
  if (index >= 0) { show(index); pause(); }
}

document.addEventListener('visibilitychange', schedule);
window.addEventListener('hashchange', showFromAddress);

carousel.classList.add('ready');
barRow.hidden = false;
arrows.forEach(arrow => { arrow.hidden = false; });
show(0);
schedule();
showFromAddress();
