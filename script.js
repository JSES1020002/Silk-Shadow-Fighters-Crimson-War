const reveals = document.querySelectorAll('.world-card, .combat-grid article, .fighter-copy, .fighter-portrait');

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.12 });

reveals.forEach(element => {
  element.classList.add('reveal');
  observer.observe(element);
});

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      event.preventEventDefault?.();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
