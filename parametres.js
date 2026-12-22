/* AfroLove : page Paramètres et langues (français, swahili, anglais) */
import { getAuth, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const q = s => document.querySelector(s);
const el = (tag, props = {}, css = '') => {
  const n = Object.assign(document.createElement(tag), props);
  n.style.cssText = css;
  return n;
};
const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const garder = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

/* français | swahili | anglais */
const T = {};
`Le cœur de l'Afrique bat ici.|Moyo wa Afrika unadunda hapa.|The heart of Africa beats here.
Rencontre. Discute. Aime. Construis.|Kutana. Ongea. Penda. Jenga.|Meet. Chat. Love. Build.
Se connecter|Ingia|Log in
S'inscrire|Jisajili|Sign up
Mot de passe|Nenosiri|Password
Mot de passe oublié ?|Umesahau nenosiri?|Forgot password?
Adresse e-mail|Anwani ya barua pepe|Email address
1. Ton profil|1. Wasifu wako|1. Your profile
Prénom|Jina|First name
Âge|Umri|Age
Crée un mot de passe|Unda nenosiri|Create a password
2. Questionnaire Smart Match|2. Maswali ya Smart Match|2. Smart Match questions
Tu cherches quoi ?|Unatafuta nini?|What are you looking for?
Mariage|Ndoa|Marriage
Relation sérieuse|Uhusiano wa dhati|Serious relationship
Amitié|Urafiki|Friendship
Discuter|Kuongea|Chat
Ta façon de communiquer ?|Unapenda kuwasiliana vipi?|How do you communicate?
Messages chaque jour|Ujumbe kila siku|Daily messages
Se voir en vrai|Kuonana ana kwa ana|Meet in person
Appels|Simu|Calls
Ta valeur la plus importante ?|Thamani yako muhimu zaidi?|Your most important value?
La foi|Imani|Faith
La famille|Familia|Family
La réussite|Mafanikio|Success
Centres d'intérêt|Mambo unayopenda|Interests
Musique|Muziki|Music
Sport|Michezo|Sports
Voyage|Safari|Travel
Cuisine|Upishi|Cooking
Cinéma|Filamu|Movies
Business|Biashara|Business
J'ai 18 ans ou + et j'accepte les règles AFROLOVE.|Nina miaka 18 au zaidi na ninakubali sheria za AFROLOVE.|I am 18 or older and I accept the AFROLOVE rules.
Créer mon compte GRATUIT|Fungua akaunti BURE|Create my FREE account
Accueil|Nyumbani|Home
Découvrir|Gundua|Discover
Matchs|Mechi|Matches
Profil|Wasifu|Profile
Publier|Chapisha|Post
J'aime|Penda|Like
Commenter|Toa maoni|Comment
Partager|Shiriki|Share
Envoyer|Tuma|Send
Écrire un commentaire…|Andika maoni…|Write a comment…
Quoi de neuf, mon ami ? Partage...|Habari gani, rafiki? Shiriki...|What's new, friend? Share...
Mes infos|Taarifa zangu|My info
Se déconnecter|Ondoka|Log out
Paramètres|Mipangilio|Settings
Langue|Lugha|Language
Compte|Akaunti|Account
Changer le mot de passe|Badilisha nenosiri|Change password
Confidentialité|Faragha|Privacy
Les membres ne voient jamais ton mot de passe. Tu peux supprimer ton compte à tout moment.|Wanachama hawaoni kamwe nenosiri lako. Unaweza kufuta akaunti yako wakati wowote.|Members never see your password. You can delete your account at any time.
Aide|Msaada|Help
Contacter l'assistance sur WhatsApp|Wasiliana na msaada kwa WhatsApp|Contact support on WhatsApp
Supprimer mon compte|Futa akaunti yangu|Delete my account
Mot de passe (pour supprimer le compte)|Nenosiri (ili kufuta akaunti)|Password (to delete the account)
Voir mon profil|Tazama wasifu wangu|View my profile
Affichage|Mwonekano|Display
Mode sombre|Hali ya giza|Dark mode
Grand texte|Maandishi makubwa|Large text
Sécurité|Usalama|Safety
Éviter les arnaques|Epuka utapeli|Avoid scams
N'envoie jamais d'argent ni de code reçu par SMS. Pour un premier rendez-vous, choisis un lieu public et préviens un proche.|Usitume kamwe pesa wala nambari uliyopokea kwa SMS. Kwa mkutano wa kwanza, chagua mahali pa umma na mjulishe mtu wa karibu.|Never send money or a code received by SMS. For a first date, choose a public place and tell someone close to you.
Règles de la communauté|Sheria za jumuiya|Community rules
18 ans et plus. Respect obligatoire. Pas de faux profil, de harcèlement ni de demande d'argent.|Miaka 18 na zaidi. Heshima ni lazima. Hakuna wasifu bandia, unyanyasaji wala kuomba pesa.|18 and over. Respect is required. No fake profiles, harassment or requests for money.
Signaler un profil ou un problème|Ripoti wasifu au tatizo|Report a profile or a problem
Inviter des amis|Alika marafiki|Invite friends`
  .split('\n').forEach(l => { const [fr, sw, en] = l.split('|'); T[fr] = [sw, en]; });

let langue = lire('afro_langue') || 'fr';

const originaux = new WeakMap();
function texte(source) {
  const [, avant, coeur, apres] = source.match(/^([^\p{L}\d]*(?:[12]\. )?)(.*?)(\s*[→*]?\s*)$/su);
  const complet = source.trim();
  const i = langue === 'sw' ? 0 : 1;
  if (langue === 'fr') return source;
  if (T[complet]) return source.replace(complet, () => T[complet][i]);
  return T[coeur] ? avant + T[coeur][i] + apres : source;
}

function traduire() {
  const marche = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = marche.nextNode());) {
    if (n.parentElement.closest('script,style')) continue;
    if (!originaux.has(n)) originaux.set(n, n.nodeValue);
    const v = texte(originaux.get(n));
    if (n.nodeValue !== v) n.nodeValue = v;
  }
  document.querySelectorAll('input[placeholder]').forEach(c => {
    c.dataset.fr ??= c.placeholder;
    c.placeholder = texte(c.dataset.fr);
  });
}

document.head.append(el('style', { textContent: `
#afParam{position:fixed;inset:0;background:#F0F2F5;z-index:40;overflow:auto;padding-bottom:40px}
#afParam[hidden]{display:none}
.afLigne{display:flex;align-items:center;gap:12px;width:100%;padding:13px 0;border:0;background:none;color:inherit;font-size:15px;text-align:left;cursor:pointer}
.afIco{width:36px;height:36px;border-radius:50%;background:#8882;display:grid;place-items:center;flex:none}
.afLigne input{width:22px;height:22px;margin:0 0 0 auto;accent-color:#FF4D1A}
#afParam details p{font-size:13px;padding:0 0 10px 48px;line-height:1.5}
#afParam summary{list-style:none}
body.afSombre{background:#18191A}
body.afSombre #afParam{background:#18191A}
body.afSombre .card,body.afSombre .topbar{background:#242526;color:#E4E6EB;box-shadow:none}
body.afSombre .card p,body.afSombre .iconrow,body.afSombre .story{color:#B0B3B8!important}
body.afSombre #app .logo span{color:#fff}
` }));

/* Page Paramètres */
const page = el('div', { id: 'afParam', hidden: true });
const bloc = (titre, ...contenu) => {
  const c = el('div', { className: 'card' });
  if (titre) c.append(el('b', { textContent: titre }));
  c.append(...contenu);
  page.append(c);
  return c;
};
const contenuLigne = (parent, icone, nom) =>
  parent.append(el('span', { textContent: icone, className: 'afIco' }), el('span', { textContent: nom }));
const ligne = (icone, nom, action) => {
  const b = el('button', { type: 'button', className: 'afLigne' });
  contenuLigne(b, icone, nom);
  b.onclick = action;
  return b;
};
const depliant = (icone, nom, info) => {
  const d = el('details'), s = el('summary', { className: 'afLigne' });
  contenuLigne(s, icone, nom);
  d.append(s, el('p', { textContent: info }));
  return d;
};
const interrupteur = (icone, nom, cle, appliquer) => {
  const l = el('label', { className: 'afLigne' });
  const c = el('input', { type: 'checkbox', checked: lire(cle) === '1' });
  contenuLigne(l, icone, nom);
  l.append(c);
  appliquer(c.checked);
  c.onchange = () => { garder(cle, c.checked ? '1' : '0'); appliquer(c.checked); };
  return l;
};

/* Ouverture et fermeture : le bouton Retour du téléphone ferme la page */
const ouvrir = () => {
  if (!page.hidden) return;
  photo.src = q('#profilAvatar')?.src || '';
  nomProfil.textContent = q('#profilNom')?.textContent || '';
  page.hidden = false;
  page.scrollTop = 0;
  history.pushState({ afParam: true }, '');
};
const fermer = () => { if (!page.hidden) history.back(); };
addEventListener('popstate', () => { page.hidden = true; });

const entete = el('div', { className: 'topbar' });
const retour = el('button', { textContent: '←', ariaLabel: 'Retour' }, 'border:0;background:none;color:inherit;font-size:26px;cursor:pointer');
retour.onclick = fermer;
entete.append(retour, el('b', { textContent: 'Paramètres' }, 'font-size:20px;margin-right:auto;margin-left:14px'));
page.append(entete);

const photo = el('img', { alt: '' }, 'width:54px;height:54px;border-radius:50%');
const nomProfil = el('b');
const voir = el('button', { type: 'button', className: 'afLigne' });
const infos = el('div');
infos.append(nomProfil, el('div', { textContent: 'Voir mon profil' }, 'font-size:13px;color:#888'));
voir.append(photo, infos);
voir.onclick = () => { fermer(); window.nav?.('Profil'); };
bloc('', voir);

const langues = el('div', { className: 'tabs' }, 'margin:10px 0');
[['fr', 'Français'], ['sw', 'Kiswahili'], ['en', 'English']].forEach(([code, nom]) => {
  const b = el('div', { textContent: nom, className: 'tab' + (code === langue ? ' on' : '') }, '');
  b.onclick = () => {
    langue = code;
    garder('afro_langue', code);
    [...langues.children].forEach(x => x.classList.toggle('on', x === b));
    traduire();
  };
  langues.append(b);
});
bloc('Langue', langues);

bloc('Affichage',
  interrupteur('🌙', 'Mode sombre', 'afro_sombre', oui => document.body.classList.toggle('afSombre', oui)),
  interrupteur('🔎', 'Grand texte', 'afro_grand', oui => { document.body.style.zoom = oui ? '1.12' : ''; }));

/* Reprend les vrais boutons créés par comptes.js */
const boutons = [...document.querySelectorAll('#pageProfil button')];
boutons.filter(b => b.textContent.includes('Paramètres')).forEach(b => b.remove());
const sortie = boutons.find(b => b.textContent === 'Se déconnecter');
const mdp = q('#pageProfil input[type=password]');

const compte = bloc('Compte', ligne('🔑', 'Changer le mot de passe', async () => {
  const auth = getAuth();
  if (!auth.currentUser) return;
  try {
    await sendPasswordResetEmail(auth, auth.currentUser.email);
    alert('Un e-mail vient d’être envoyé. Vérifiez aussi les spams.');
  } catch (e) { alert('Envoi impossible. Réessayez plus tard.'); }
}));
if (sortie) { sortie.style.cssText = 'display:block;width:100%;margin-top:10px'; compte.append(sortie); }

bloc('Sécurité',
  depliant('🛡️', 'Éviter les arnaques', "N'envoie jamais d'argent ni de code reçu par SMS. Pour un premier rendez-vous, choisis un lieu public et préviens un proche."),
  depliant('📜', 'Règles de la communauté', "18 ans et plus. Respect obligatoire. Pas de faux profil, de harcèlement ni de demande d'argent."),
  depliant('🔒', 'Confidentialité', 'Les membres ne voient jamais ton mot de passe. Tu peux supprimer ton compte à tout moment.'));

const assistance = message => window.open('https://wa.me/243895514171?text=' + encodeURIComponent(message), '_blank');
bloc('Aide',
  ligne('💬', "Contacter l'assistance sur WhatsApp", () => assistance('Bonjour AFROLOVE, j’ai besoin d’aide.')),
  ligne('🚩', 'Signaler un profil ou un problème', () => assistance('Signalement AFROLOVE (nom du profil et problème) : ')),
  ligne('🤝', 'Inviter des amis', async () => {
    const url = location.origin + location.pathname;
    try {
      if (navigator.share) await navigator.share({ title: 'AFROLOVE', url });
      else { await navigator.clipboard.writeText(url); alert('Lien copié !'); }
    } catch (e) {}
  }));

if (mdp) {
  const boite = mdp.closest('.card');
  boite.hidden = false;
  page.append(boite);
}
document.body.append(page);

/* Accès : icône en haut et bouton dans le profil */
const roue = el('span', { textContent: ' ⚙️' }, 'cursor:pointer;font-size:20px');
roue.onclick = ouvrir;
q('#app .topbar > div:last-child').append(roue);
const acces = el('button', { textContent: '⚙️ Paramètres', className: 'btn' }, 'display:block;width:calc(100% - 20px);margin:10px;background:#E4E6EB');
acces.onclick = ouvrir;
q('#pageProfil').append(acces);

traduire();
new MutationObserver(traduire).observe(document.body, { childList: true, subtree: true });
