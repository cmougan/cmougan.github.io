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
  const toggle = contributors.querySelector('.loop-toggle');
  const copy = list.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  copy.querySelectorAll('a').forEach(link => link.tabIndex = -1);
  track.append(copy);
  track.style.animationDuration = Math.max(24, list.children.length * 4) + 's';
  toggle.hidden = false;
  contributors.classList.add('looping');
  toggle.addEventListener('click', () => {
    const paused = contributors.classList.toggle('paused');
    toggle.textContent = paused ? 'Resume' : 'Pause';
  });
}
