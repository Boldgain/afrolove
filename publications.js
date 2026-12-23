/* AfroLove : publications, j'aime et commentaires enregistrés dans Firestore */
import { getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, doc, getDoc, getDocs, addDoc, setDoc, deleteDoc, query, where, orderBy, limit, serverTimestamp, getCountFromServer } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const auth = getAuth(getApp()), db = getFirestore(getApp());
const q = s => document.querySelector(s);
const make = (tag, props = {}, css = '') => {
  const n = Object.assign(document.createElement(tag), props);
  n.style.cssText = css;
  return n;
};
const echec = () => alert('Action impossible. Vérifiez la connexion et réessayez.');

const zone = q('#myAvatar').parentElement;
const saisie = zone.querySelector('input:not([type=file])');
const fichier = zone.querySelector('input[type=file]');
const appareil = zone.querySelector('span');
const publier = zone.querySelector('button');
const fil = make('div', { id: 'fil' });
q('#pageHome .storyrow').after(fil);

/* Réduit la photo pour qu'elle tienne dans un document Firestore */
async function reduire(f) {
  const img = await createImageBitmap(f);
  for (let cote = 1000; cote >= 400; cote -= 200) {
    const r = Math.min(1, cote / Math.max(img.width, img.height));
    const c = make('canvas', { width: Math.round(img.width * r), height: Math.round(img.height * r) });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const data = c.toDataURL('image/jpeg', 0.7);
    if (data.length < 700000) return data;
  }
  throw new Error('photo trop lourde');
}

async function monNom() {
  const d = await getDoc(doc(db, 'profils', auth.currentUser.uid));
  return d.data().prenom;
}

function carte(id, p) {
  const moi = auth.currentUser.uid;
  const c = make('div', { className: 'card' });
  c.append(make('b', { textContent: p.nom }), make('p', { textContent: p.texte }, 'margin-top:4px;white-space:pre-wrap'));
  if (p.photo) c.append(make('img', { src: p.photo, className: 'postimg', alt: '' }));

  const barre = make('div', { className: 'iconrow' });
  const jaime = make('span', {}, 'cursor:pointer');
  const commenter = make('span', { textContent: '💬 Commenter' }, 'cursor:pointer');
  const autre = make('span', { textContent: p.uid === moi ? '🗑️ Supprimer' : '🚩 Signaler' }, 'cursor:pointer');
  barre.append(jaime, commenter, autre);
  c.append(barre);

  /* J'aime : un seul par membre */
  const monJaime = doc(db, 'posts', id, 'likes', moi);
  let aime = false, total = 0, occupe = false;
  const dessiner = () => {
    jaime.textContent = `❤️ ${total}`;
    jaime.style.color = aime ? '#FE3C72' : '';
  };
  dessiner();
  Promise.all([getDoc(monJaime), getCountFromServer(collection(db, 'posts', id, 'likes'))])
    .then(([d, n]) => { aime = d.exists(); total = n.data().count; dessiner(); })
    .catch(() => {});
  jaime.onclick = async () => {
    if (occupe) return;
    occupe = true;
    try {
      if (aime) await deleteDoc(monJaime); else await setDoc(monJaime, { uid: moi });
      aime = !aime; total += aime ? 1 : -1; dessiner();
    } catch (e) { echec(); }
    occupe = false;
  };

  /* Commentaires */
  const bloc = make('div', { hidden: true }, 'margin-top:8px');
  const liste = make('div');
  const champ = make('input', { placeholder: 'Écrire un commentaire…', maxLength: 300 });
  const envoyer = make('button', { textContent: 'Envoyer', className: 'btn btn-purple' }, 'padding:8px 16px');
  bloc.append(liste, champ, envoyer);
  c.append(bloc);
  const com = collection(db, 'posts', id, 'commentaires');
  const charger = async () => {
    const s = await getDocs(query(com, orderBy('creeLe'), limit(50)));
    liste.replaceChildren(...s.docs.map(d =>
      make('p', { textContent: d.data().nom + ' : ' + d.data().texte }, 'background:#8882;border-radius:12px;padding:8px;margin:4px 0;font-size:13px')));
  };
  commenter.onclick = () => {
    bloc.hidden = !bloc.hidden;
    if (!bloc.hidden) charger().catch(echec);
  };
  envoyer.onclick = async () => {
    const texte = champ.value.trim();
    if (!texte) return;
    envoyer.disabled = true;
    try {
      await addDoc(com, { uid: moi, nom: await monNom(), texte, creeLe: serverTimestamp() });
      champ.value = '';
      await charger();
    } catch (e) { echec(); }
    envoyer.disabled = false;
  };

  autre.onclick = async () => {
    if (p.uid !== moi) return window.open('https://wa.me/243895514171?text=' + encodeURIComponent('Signalement AFROLOVE, publication ' + id), '_blank');
    if (!confirm('Supprimer cette publication ?')) return;
    try { await effacer(id); c.remove(); } catch (e) { echec(); }
  };
  return c;
}

/* Efface une publication avec ses j'aime et ses commentaires */
async function effacer(id) {
  for (const nom of ['likes', 'commentaires']) {
    const s = await getDocs(collection(db, 'posts', id, nom));
    await Promise.all(s.docs.map(d => deleteDoc(d.ref)));
  }
  await deleteDoc(doc(db, 'posts', id));
}

/* Appelé par comptes.js avant la suppression du compte */
window.supprimerMesPublications = async () => {
  const s = await getDocs(query(collection(db, 'posts'), where('uid', '==', auth.currentUser.uid)));
  for (const d of s.docs) await effacer(d.id);
};

async function chargerFil() {
  const s = await getDocs(query(collection(db, 'posts'), orderBy('creeLe', 'desc'), limit(20)));
  fil.replaceChildren(...s.docs.map(d => carte(d.id, d.data())));
}

fichier.onchange = () => { appareil.textContent = fichier.files[0] ? '✅' : '📷'; };
publier.onclick = async () => {
  const texte = saisie.value.trim().slice(0, 1000), f = fichier.files[0];
  if (!auth.currentUser || (!texte && !f)) return;
  publier.disabled = true;
  try {
    const photo = f ? await reduire(f) : '';
    await addDoc(collection(db, 'posts'), { uid: auth.currentUser.uid, nom: await monNom(), texte, photo, creeLe: serverTimestamp() });
    saisie.value = ''; fichier.value = ''; appareil.textContent = '📷';
    await chargerFil();
  } catch (e) { echec(); }
  publier.disabled = false;
};

onAuthStateChanged(auth, user => {
  if (user) chargerFil().catch(() => {});
  else fil.replaceChildren();
});
