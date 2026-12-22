// AFROLOVE : en-tête, barre du bas et Paramètres
(function () {
  const $ = id => document.getElementById(id);
  const app = $('app');
  const top = app && app.querySelector('.topbar');
  const bar = app && app.querySelector('.nav');
  if (!top || !bar) return;

  const svg = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const icons = {
    Home: '<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>',
    Swipe: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 1 1 2 1 3 2-2 3-5 2-8z"/>',
    Match: '<path d="M4 5h16v11H9l-5 4z"/>',
    Profil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>'
  };
  const gear = '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>';

  const style = document.createElement('style');
  style.textContent = `
  #app .topbar{background:#2D0A4E;box-shadow:none;padding:14px 16px;border-radius:0 0 22px 22px}
  #app .logo,#app .logo span{color:#fff}
  #afGear{background:#ffffff1f;color:#fff;border:0;border-radius:50%;width:42px;height:42px;display:grid;place-items:center;cursor:pointer}
  #app .nav{left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));border:0;border-radius:24px;padding:8px;background:#2D0A4E;box-shadow:0 8px 24px #2d0a4e55}
  #app .nav b{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:11px;color:#d9cbe6;padding:7px 2px;border-radius:18px}
  #app .nav b.on{background:#FF4D1A;color:#fff}
  .afRow{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:15px 0;border-bottom:1px solid #8883;font-size:15px}
  .afRow:last-child{border:0}
  .afRow small{display:block;color:#888;margin-top:3px}
  .afRow input{width:22px;height:22px;margin:0;flex:none;accent-color:#FF4D1A}
  body.afDark{background:#160820}
  body.afDark #app .card{background:#241033;color:#f3edf8}
  body.afDark #app .card p,body.afDark #app .iconrow{color:#cbbdd8!important}
  `;
  document.head.appendChild(style);

  // En-tête
  top.lastElementChild.innerHTML = `<button id="afGear" aria-label="Paramètres">${svg(gear)}</button>`;

  // Barre du bas (les identifiants restent les mêmes)
  const labels = { Home: 'Accueil', Swipe: 'Découvrir', Match: 'Matchs', Profil: 'Profil' };
  Object.keys(labels).forEach(k => {
    const b = $('n' + k);
    if (b) b.innerHTML = svg(icons[k]) + labels[k];
  });

  // Page Paramètres
  const row = (title, note, control = '') =>
    `<label class="afRow"><span>${title}<small>${note}</small></span>${control}</label>`;
  const page = document.createElement('div');
  page.id = 'afSettings';
  page.className = 'hidden';
  page.innerHTML = `
    <div class="card"><h2>Paramètres</h2></div>
    <div class="card">${row('Mode sombre', 'Plus doux pour les yeux la nuit', '<input type="checkbox" id="afDarkBox">')}</div>
    <div class="card"><h3>Compte et confidentialité</h3>
      ${row('Modifier mon profil', 'Bientôt disponible')}
      ${row('Pays et ville', 'Bientôt disponible')}
      ${row('Qui peut voir mon profil', 'Bientôt disponible')}
    </div>
    <div class="card"><h3>Sécurité</h3>
      ${row('Bloquer ou signaler', 'Bientôt disponible')}
      ${row('Conseil contre les arnaques', 'N’envoie jamais d’argent à une personne rencontrée en ligne.')}
    </div>`;
  app.insertBefore(page, bar);

  const pages = ['Home', 'Swipe', 'Match', 'Profil'];
  $('afGear').addEventListener('click', () => {
    pages.forEach(p => {
      $('page' + p)?.classList.add('hidden');
      $('n' + p)?.classList.remove('on');
    });
    page.classList.remove('hidden');
    window.scrollTo(0, 0);
  });
  bar.addEventListener('click', () => page.classList.add('hidden'));

  // Mode sombre mémorisé
  const box = $('afDarkBox');
  try { box.checked = localStorage.getItem('afDark') === '1'; } catch (e) {}
  document.body.classList.toggle('afDark', box.checked);
  box.addEventListener('change', () => {
    document.body.classList.toggle('afDark', box.checked);
    try { localStorage.setItem('afDark', box.checked ? '1' : '0'); } catch (e) {}
  });
})();
