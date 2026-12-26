const banner = document.querySelector('#access-banner');
banner.addEventListener('submit', event => {
  event.preventDefault();
  const field = document.querySelector('#workshop-password');
  if (field.value !== '1234') {
    banner.querySelector('[role=alert]').textContent = 'Incorrect password. Try again.';
    field.select();
    return;
  }
  banner.remove();
  document.querySelector('#workshop').hidden = false;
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
