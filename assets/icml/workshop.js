const banner = document.querySelector('#access-banner');
const accessKey = 'icml-2027-access-v1';

function showWorkshop() {
  banner.remove();
  document.querySelector('#workshop').hidden = false;
}

try {
  if (localStorage.getItem(accessKey) === 'granted') showWorkshop();
} catch {
  // Storage is unavailable. Leave the password form in place.
}

banner.addEventListener('submit', event => {
  event.preventDefault();
  const field = document.querySelector('#workshop-password');
  if (field.value !== '1234') {
    banner.querySelector('[role=alert]').textContent = 'Incorrect password. Try again.';
    field.select();
    return;
  }
  try {
    localStorage.setItem(accessKey, 'granted');
  } catch {
    // Visitors can still open the workshop for this page load.
  }
  showWorkshop();
});

const menu = document.querySelector('.menu');
const nav = document.querySelector('.navlinks');
const links = [...nav.querySelectorAll('a')];

function setMenuOpen(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}

menu.addEventListener('click', () => setMenuOpen(!nav.classList.contains('open')));
links.forEach(link => link.addEventListener('click', () => setMenuOpen(false)));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenuOpen(false);
    menu.focus();
  }
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of links) {
        if (link.hash === '#' + entry.target.id) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      }
    }
  }, {rootMargin: '-20% 0px -65% 0px'});

  for (const link of links) {
    const section = document.querySelector(link.hash);
    if (section) observer.observe(section);
  }
}

const contributors = document.querySelector('.contributors');
if (contributors) {
  const track = contributors.querySelector('.logo-track');
  const list = track.firstElementChild;
  const strip = track.parentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  for (const side of ['prepend', 'append']) {
    const copy = list.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.querySelectorAll('a').forEach(link => link.tabIndex = -1);
    track[side](copy);
  }

  const hover = matchMedia('(hover: hover)');
  let width = 0;
  let pointer = null;
  let dragged = false;
  let resumeAt = 0;
  let previous = 0;
  let distance = 0;
  const rest = () => { resumeAt = performance.now() + 3000; };

  // Keep the viewport near the middle copy so either direction stays available.
  function move(delta) {
    if (!width) return;
    let x = strip.scrollLeft + delta;
    if (x < width / 2) x += width;
    if (x > width * 1.5) x -= width;
    strip.scrollLeft = x;
  }
  new ResizeObserver(() => {
    const position = width ? strip.scrollLeft / width : 1;
    width = list.getBoundingClientRect().width;
    strip.scrollLeft = position * width;
  }).observe(list);

  strip.addEventListener('wheel', rest, { passive: true });
  strip.addEventListener('scrollend', () => {
    if (!pointer && !strip.matches(':focus-within')) move(0);
  });
  strip.addEventListener('dragstart', event => event.preventDefault());
  strip.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    dragged = false;
    pointer = { id: event.pointerId, x: event.clientX };
  });
  strip.addEventListener('pointermove', event => {
    if (event.pointerId !== pointer?.id || event.pointerType !== 'mouse') return;
    const delta = pointer.x - event.clientX;
    if (!dragged && Math.abs(delta) < 5) return;
    if (!dragged && event.isTrusted) strip.setPointerCapture(event.pointerId);
    strip.classList.add('dragging');
    dragged = true;
    move(delta);
    pointer.x = event.clientX;
  });
  function release(event) {
    if (event.pointerId !== pointer?.id) return;
    pointer = null;
    strip.classList.remove('dragging');
    rest();
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  strip.addEventListener('click', event => {
    if (dragged && event.detail) event.preventDefault();
  }, true);

  function advance(now) {
    const elapsed = Math.min(now - previous, 50);
    previous = now;
    if (!reduced.matches && !pointer && now > resumeAt &&
        !(hover.matches && strip.matches(':hover')) &&
        !strip.matches(':focus-visible, :has(:focus-visible)')) {
      distance += elapsed * 0.032;
      if (distance >= 1) {
        move(Math.floor(distance));
        distance %= 1;
      }
    }
    requestAnimationFrame(advance);
  }
  requestAnimationFrame(advance);
}
