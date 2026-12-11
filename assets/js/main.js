const toggle = document.querySelector('.nav-toggle');
const menu = document.querySelector('#menu');

function showMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
}

toggle.hidden = false;
toggle.addEventListener('click', () => showMenu(!menu.classList.contains('open')));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    showMenu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.nav')) showMenu(false);
});

// Only primary sections go into the index, keeping long projects scannable.
const toc = document.querySelector('.toc');
if (toc) {
  const headings = Array.from(document.querySelectorAll('.article h2[id]'));
  const links = headings.map(heading => {
    const link = document.createElement('a');
    link.textContent = heading.textContent;
    link.href = '#' + heading.id;
    toc.append(link);
    return link;
  });
  if (links.length) {
    toc.hidden = false;
    let active;
    function updateSection() {
      const current = headings.reduce((index, h, i) =>
        h.getBoundingClientRect().top <= 100 ? i : index, 0);
      if (active === links[current]) return;
      if (active) active.removeAttribute('aria-current');
      active = links[current];
      active.setAttribute('aria-current', 'location');
    }
    updateSection();
    window.addEventListener('scroll', updateSection, { passive: true });
  }
}
