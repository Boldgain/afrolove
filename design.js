// AFROLOVE : nouvelle barre du bas (l'en-tête d'origine est conservé)
(function () {
  const bar = document.querySelector('#app .nav');
  if (!bar) return;

  const svg = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const items = {
    Home: ['Accueil', '<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>'],
    Swipe: ['Découvrir', '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 1 1 2 1 3 2-2 3-5 2-8z"/>'],
    Match: ['Matchs', '<path d="M4 5h16v11H9l-5 4z"/>'],
    Profil: ['Profil', '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>']
  };

  const style = document.createElement('style');
  style.textContent = `
  #app .nav{left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));border:0;border-radius:24px;padding:8px;background:#2D0A4E;box-shadow:0 8px 24px #2d0a4e55}
  #app .nav b{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:11px;color:#d9cbe6;padding:7px 2px;border-radius:18px}
  #app .nav b.on{background:#FF4D1A;color:#fff}
  `;
  document.head.appendChild(style);

  Object.entries(items).forEach(([key, [label, icon]]) => {
    const b = document.getElementById('n' + key);
    if (b) b.innerHTML = svg(icon) + label;
  });
})();
