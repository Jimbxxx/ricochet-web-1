const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
const journeyLinks = [...document.querySelectorAll('.journey-step')];
const journeyLabel = document.querySelector('.journey-caption b');
const progressFill = document.querySelector('.scroll-progress span');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const gameplayRun = document.querySelector('.gameplay-run');
const playSteps = [...document.querySelectorAll('.play-step')];

function activatePlayStep(step) {
  if (!step || !gameplayRun) return;
  if (gameplayRun.dataset.play === step.dataset.play && step.classList.contains('active')) return;
  gameplayRun.dataset.play = step.dataset.play;
  document.querySelector('#play-phase').textContent = `PHASE ${step.querySelector('.play-step-index').textContent.trim().slice(0, 2)} / 03`;
  document.querySelector('#play-kicker').textContent = step.dataset.kicker;
  document.querySelector('#play-title').textContent = step.dataset.title;
  document.querySelector('#play-description').textContent = step.dataset.description;
  playSteps.forEach(item => {
    const active = item === step;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
  });
}

playSteps.forEach(step => step.addEventListener('click', () => activatePlayStep(step)));
function updatePlayStepFromScroll() {
  if (!gameplayRun || !playSteps.length) return;
  const focusLine = window.innerHeight * .55;
  let current = playSteps[0];
  for (const step of playSteps) {
    if (step.getBoundingClientRect().top > focusLine) break;
    current = step;
  }
  activatePlayStep(current);
}

function closeMenu() {
  nav?.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Open navigation');
}

menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav?.classList.toggle('open', open);
});
navLinks.forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMenu();
});

const revealItems = document.querySelectorAll('.section-index, .section-intro, .feature-card, .movement-copy, .boost-lab, .arena-heading, .arena-layout, .community-content');
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -24px 0px' });
  revealItems.forEach(item => {
    item.classList.add('reveal');
    revealObserver.observe(item);
  });
}

const sections = [...document.querySelectorAll('main section[id]')];
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-active');
      navLinks.forEach(link => {
        const active = link.hash === `#${entry.target.id}`;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      journeyLinks.forEach(link => {
        const active = link.hash === `#${entry.target.id}`;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      if (journeyLabel) journeyLabel.textContent = entry.target.dataset.chapter || '01';
    });
  }, { rootMargin: '-30% 0px -55% 0px' });
  sections.forEach(section => sectionObserver.observe(section));
}

// Keep the scroll story native: one passive listener updates a compositor-only
// progress bar, while IntersectionObserver handles chapter changes.
let progressQueued = false;
function updateScrollProgress() {
  if (progressQueued) return;
  progressQueued = true;
  requestAnimationFrame(() => {
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const progress = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
    progressFill?.style.setProperty('--progress', progress);
    updatePlayStepFromScroll();
    progressQueued = false;
  });
}
window.addEventListener('scroll', updateScrollProgress, { passive: true });
window.addEventListener('resize', updateScrollProgress, { passive: true });
updateScrollProgress();

const boostLab = document.querySelector('.boost-lab');
const boostButton = document.querySelector('.boost-button');
boostButton?.addEventListener('click', () => {
  const active = boostButton.getAttribute('aria-pressed') !== 'true';
  boostButton.setAttribute('aria-pressed', String(active));
  boostLab?.setAttribute('data-boost', active ? 'active' : 'ready');
  document.querySelector('#boost-status').textContent = active ? 'BOOST ENGAGED' : 'SYSTEM READY';
  document.querySelector('.boost-button b').textContent = active ? 'BOOST ACTIVE' : 'BOOST PREVIEW';
  document.querySelector('.boost-button small').textContent = active ? 'CLICK TO RELEASE' : 'CLICK TO ENGAGE';
  document.querySelector('#left-energy').textContent = active ? '34%' : '76%';
  document.querySelector('#right-energy').textContent = active ? '18%' : '42%';
  document.querySelector('#left-meter').style.width = active ? '34%' : '76%';
  document.querySelector('#right-meter').style.width = active ? '18%' : '42%';
});

const arenaMap = document.querySelector('.arena-map');
const arenaText = document.querySelector('.arena-detail');
const arenaViews = {
  routes: 'Three-dimensional lanes turn every approach into a choice. Break away, climb high or cut straight through the centre.',
  cover: 'Floating barriers create quick cover and unexpected angles. Use them to reset a play, hide a pass or draw a defender out.',
  sightlines: 'Open sightlines reward awareness. Track the other team, read the ball and spot a passing lane before it closes.'
};
const arenaTabs = [...document.querySelectorAll('.arena-tab')];
function selectArenaTab(tab, moveFocus = false) {
  const view = tab.dataset.view;
  arenaMap?.setAttribute('data-view', view);
  arenaMap?.setAttribute('aria-labelledby', tab.id);
  if (arenaText) arenaText.textContent = arenaViews[view];
  arenaTabs.forEach(item => {
    const active = item === tab;
    item.classList.toggle('active', active);
    item.setAttribute('aria-selected', String(active));
    item.tabIndex = active ? 0 : -1;
  });
  if (moveFocus) tab.focus();
}
arenaTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectArenaTab(tab));
  tab.addEventListener('keydown', event => {
    const next = event.key === 'ArrowRight' ? (index + 1) % arenaTabs.length
      : event.key === 'ArrowLeft' ? (index - 1 + arenaTabs.length) % arenaTabs.length
      : event.key === 'Home' ? 0
      : event.key === 'End' ? arenaTabs.length - 1
      : -1;
    if (next < 0) return;
    event.preventDefault();
    selectArenaTab(arenaTabs[next], true);
  });
});

