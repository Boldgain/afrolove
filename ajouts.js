/* AfroLove : ajouts. Se place après le script existant, sans le modifier. */
(function () {
  const q = s => document.querySelector(s);
  const make = (tag, props = {}, css = '') => {
    const n = Object.assign(document.createElement(tag), props);
    n.style.cssText = css;
    return n;
  };

  /* 0. Bandeau de démonstration */
  document.body.prepend(make('div', { textContent: 'Version de démonstration : les profils et les chiffres sont fictifs.' },
    'background:#FFF3C4;color:#3a2a00;font-size:12px;text-align:center;padding:6px'));

  /* 1. Inscription réservée aux 18 ans et plus */
  const inscrireOriginal = window.inscrire;
  window.inscrire = function () {
    if (!(Number(q('#age').value) >= 18)) return alert('AfroLove est réservé aux 18 ans et plus. Indiquez votre âge.');
    if (!q('#boxIn input[type=checkbox]').checked) return alert('Veuillez accepter les règles.');
    inscrireOriginal();
  };

  /* 2. Commentaires et partage */
  function brancher(carte) {
    const [, commenter, partager] = carte.querySelectorAll('.iconrow span[onclick], .iconrow > span');
    const zone = make('div', { hidden: true }, 'margin-top:8px');
    const liste = make('div');
    const champ = make('input', { placeholder: 'Écrire un commentaire…', maxLength: 300 });
    const envoyer = make('button', { textContent: 'Envoyer', className: 'btn btn-purple' }, 'padding:8px 16px');
    envoyer.onclick = () => {
      if (!champ.value.trim()) return;
      liste.append(make('p', { textContent: champ.value.trim() }, 'background:#F0F2F5;border-radius:12px;padding:8px;margin:4px 0;font-size:13px'));
      champ.value = '';
    };
    zone.append(liste, champ, envoyer);
    carte.querySelector('.iconrow').after(zone);
    commenter.style.cursor = partager.style.cursor = 'pointer';
    commenter.onclick = () => { zone.hidden = !zone.hidden; };
    partager.onclick = async () => {
      try {
        if (navigator.share) await navigator.share({ title: 'AfroLove', url: location.href });
        else { await navigator.clipboard.writeText(location.href); alert('Lien copié.'); }
      } catch (e) { /* partage annulé */ }
    };
  }
  document.querySelectorAll('#pageHome .card').forEach(c => { if (c.querySelector('.iconrow')) brancher(c); });

  /* 3. Publier un texte et une photo */
  const avatar = q('#myAvatar'), zonePub = avatar.parentElement;
  const saisie = zonePub.querySelector('input');
  const appareil = zonePub.querySelector('span');
  const fichier = make('input', { type: 'file', accept: 'image/*', hidden: true });
  const publier = make('button', { textContent: 'Publier', className: 'btn btn-orange' }, 'padding:8px 14px');
  saisie.onclick = null;
  appareil.style.cursor = 'pointer';
  appareil.onclick = () => fichier.click();
  fichier.onchange = () => { appareil.textContent = fichier.files[0] ? '✅' : '📷'; };
  zonePub.append(fichier, publier);
  publier.onclick = () => {
    const texte = saisie.value.trim(), photo = fichier.files[0];
    if (!texte && !photo) return;
    const carte = make('div', { className: 'card' });
    carte.append(make('b', { textContent: q('#profilNom').textContent }), make('p', { textContent: texte }));
    if (photo) carte.append(make('img', { src: URL.createObjectURL(photo), className: 'postimg' }));
    const barre = make('div', { className: 'iconrow' });
    const jaime = make('span', { textContent: '❤️ J’aime' });
    jaime.onclick = () => { jaime.style.color = jaime.style.color ? '' : '#FE3C72'; };
    barre.append(jaime, make('span', { textContent: '💬 Commenter' }), make('span', { textContent: '↗️ Partager' }));
    carte.append(barre);
    q('#pageHome .storyrow').after(carte);
    brancher(carte);
    saisie.value = ''; fichier.value = ''; appareil.textContent = '📷';
  };

  /* 4. Stories en plein écran */
  document.querySelectorAll('.story').forEach(s => {
    s.style.cursor = 'pointer';
    s.onclick = () => {
      const fond = make('div', {}, 'position:fixed;inset:0;background:#000;z-index:50;display:flex;align-items:center;justify-content:center');
      fond.append(make('img', { src: s.querySelector('img').src.replace('w=200', 'w=800') }, 'max-width:100%;max-height:100%'));
      const fin = setTimeout(() => fond.remove(), 5000);
      fond.onclick = () => { clearTimeout(fin); fond.remove(); };
      document.body.append(fond);
    };
  });

  /* 5. Glisser la photo : droite = j'aime, gauche = suivant */
  const image = q('#photo');
  let depart = null;
  image.draggable = false;
  image.style.touchAction = 'pan-y';
  image.onpointerdown = e => { depart = e.clientX; image.setPointerCapture(e.pointerId); };
  image.onpointermove = e => { if (depart !== null) image.style.transform = `translateX(${e.clientX - depart}px)`; };
  image.onpointerup = e => {
    if (depart === null) return;
    const d = e.clientX - depart;
    depart = null; image.style.transform = '';
    if (d > 90) window.doMatch(); else if (d < -90) window.nextP();
  };
  image.onpointercancel = () => { depart = null; image.style.transform = ''; };
})();
