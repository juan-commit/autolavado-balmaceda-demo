const frames = [...document.querySelectorAll('.shot')];
const media = document.querySelector('.hero-media');
const hero = document.querySelector('.intro');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let timer;
let pointerInside = false;
let inView = true;

function schedule() {
  clearTimeout(timer);
  if (pointerInside || hero.matches(':focus-within') || preference.matches || !inView || document.hidden) return;
  timer = setTimeout(() => {
    frames[current].classList.remove('active');
    current = (current + 1) % frames.length;
    frames[current].classList.add('active');
    schedule();
  }, 5000);
}

media.addEventListener('pointerenter', event => {
  if (event.pointerType === 'mouse') {
    pointerInside = true;
    schedule();
  }
});
media.addEventListener('pointerleave', () => {
  pointerInside = false;
  schedule();
});
hero.addEventListener("focusin", schedule);
hero.addEventListener("focusout", () => requestAnimationFrame(schedule));
preference.addEventListener('change', schedule);
document.addEventListener('visibilitychange', schedule);

if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    schedule();
  }).observe(media);

  const reveal = new IntersectionObserver((entries, observer) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (preference.matches || !target.animate) continue;
      target.animate(
        [{ opacity: .22, transform: 'translateY(24px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 620, easing: 'cubic-bezier(.2,.72,.3,1)' }
      );
    }
  }, { threshold: .12 });
  document.querySelectorAll('.intro-copy h1, .return-content, .section-heading, .filters, .menu-card, .booking-layout > div, .booking form, .location-map, .footer-main > *')
    .forEach(element => reveal.observe(element));
}
schedule();

const sectionLinks = [...document.querySelectorAll('[data-section-link]')].filter(link => !link.hidden);
if (sectionLinks.length) {
  const sections = [...new Set(sectionLinks.map(link => document.querySelector(link.hash)))];
  const header = document.querySelector('.pulso-header');
  let scrollFrame;
  function updateActiveSection() {
    scrollFrame = undefined;
    const marker = header.offsetHeight + 36;
    let activeSection = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= marker) activeSection = section;
    }
    for (const link of sectionLinks) {
      if (link.hash === '#' + activeSection.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function queueActiveSection() {
    if (scrollFrame === undefined) scrollFrame = requestAnimationFrame(updateActiveSection);
  }
  window.addEventListener('scroll', queueActiveSection, { passive: true });
  window.addEventListener('resize', queueActiveSection);
  updateActiveSection();
}

const mobileMenu = document.querySelector('.mobile-menu');
if (mobileMenu) {
  mobileMenu.addEventListener('click', event => {
    if (event.target.closest('a')) mobileMenu.open = false;
  });
  mobileMenu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobileMenu.open) {
      mobileMenu.open = false;
      mobileMenu.querySelector('summary').focus();
    }
  });
}
