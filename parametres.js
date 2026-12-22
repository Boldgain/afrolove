/* AfroLove : page Paramètres et langues (français, swahili, anglais) */
import { getAuth, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const q = s => document.querySelector(s);
const el = (tag, props = {}, css = '') => {
  const n = Object.assign(document.createElement(tag), props);
  n.style.cssText = css;
  return n;
};

/* [swahili, anglais] */
const T = {
  "Le cœur de l'Afrique bat ici.": ["Moyo wa Afrika unadunda hapa.", "The heart of Africa beats here."],
  "Rencontre. Discute. Aime. Construis.": ["Kutana. Ongea. Penda. Jenga.", "Meet. Chat. Love. Build."],
  "Se connecter": ["Ingia", "Log in"],
  "S'inscrire": ["Jisajili", "Sign up"],
  "Mot de passe": ["Nenosiri", "Password"],
  "Mot de passe oublié ?": ["Umesahau nenosiri?", "Forgot password?"],
  "Adresse e-mail": ["Anwani ya barua pepe", "Email address"],
  "1. Ton profil": ["1. Wasifu wako", "1. Your profile"],
  "Prénom": ["Jina", "First name"],
  "Âge": ["Umri", "Age"],
  "Crée un mot de passe": ["Unda nenosiri", "Create a password"],
  "2. Questionnaire Smart Match": ["2. Maswali ya Smart Match", "2. Smart Match questions"],
  "Tu cherches quoi ?": ["Unatafuta nini?", "What are you looking for?"],
  "Mariage": ["Ndoa", "Marriage"],
  "Relation sérieuse": ["Uhusiano wa dhati", "Serious relationship"],
  "Amitié": ["Urafiki", "Friendship"],
  "Discuter": ["Kuongea", "Chat"],
  "Ta façon de communiquer ?": ["Unapenda kuwasiliana vipi?", "How do you communicate?"],
  "Messages chaque jour": ["Ujumbe kila siku", "Daily messages"],
  "Se voir en vrai": ["Kuonana ana kwa ana", "Meet in person"],
  "Appels": ["Simu", "Calls"],
  "Ta valeur la plus importante ?": ["Thamani yako muhimu zaidi?", "Your most important value?"],
  "La foi": ["Imani", "Faith"],
  "La famille": ["Familia", "Family"],
  "La réussite": ["Mafanikio", "Success"],
  "Centres d'intérêt": ["Mambo unayopenda", "Interests"],
  "Musique": ["Muziki", "Music"],
  "Sport": ["Michezo", "Sports"],
  "Voyage": ["Safari", "Travel"],
  "Cuisine": ["Upishi", "Cooking"],
  "Cinéma": ["Filamu", "Movies"],
  "Business": ["Biashara", "Business"],
  "J'ai 18 ans ou + et j'accepte les règles AFROLOVE.": ["Nina miaka 18 au zaidi na ninakubali sheria za AFROLOVE.", "I am 18 or older and I accept the AFROLOVE rules."],
  "Créer mon compte GRATUIT": ["Fungua akaunti BURE", "Create my FREE account"],
  "Accueil": ["Nyumbani", "Home"],
  "Découvrir": ["Gundua", "Discover"],
  "Matchs": ["Mechi", "Matches"],
  "Profil": ["Wasifu", "Profile"],
  "Publier": ["Chapisha", "Post"],
  "J'aime": ["Penda", "Like"],
  "Commenter": ["Toa maoni", "Comment"],
  "Partager": ["Shiriki", "Share"],
  "Envoyer": ["Tuma", "Send"],
  "Écrire un commentaire…": ["Andika maoni…", "Write a comment…"],
  "Quoi de neuf, mon ami ? Partage...": ["Habari gani, rafiki? Shiriki...", "What's new, friend? Share..."],
  "Mes infos": ["Taarifa zangu", "My info"],
  "Se déconnecter": ["Ondoka", "Log out"],
  "Paramètres": ["Mipangilio", "Settings"],
  "Langue": ["Lugha", "Language"],
  "Compte": ["Akaunti", "Account"],
  "Changer le mot de passe": ["Badilisha nenosiri", "Change password"],
  "Confidentialité": ["Faragha", "Privacy"],
  "Les membres ne voient jamais ton mot de passe. Tu peux supprimer ton compte à tout moment.": ["Wanachama hawaoni kamwe nenosiri lako. Unaweza kufuta akaunti yako wakati wowote.", "Members never see your password. You can delete your account at any time."],
  "Aide": ["Msaada", "Help"],
  "Contacter l'assistance sur WhatsApp": ["Wasiliana na msaada kwa WhatsApp", "Contact support on WhatsApp"],
  "Supprimer mon compte": ["Futa akaunti yangu", "Delete my account"],
  "Mot de passe (pour supprimer le compte)": ["Nenosiri (ili kufuta akaunti)", "Password (to delete the account)"],
  "Fermer": ["Funga", "Close"]
};

let langue = 'fr';
try { langue = localStorage.getItem('afro_langue') || 'fr'; } catch (e) {}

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

/* Page Paramètres */
const page = el('div', { hidden: true }, 'position:fixed;inset:0;background:#F0F2F5;z-index:40;overflow:auto;padding-bottom:30px');
const bloc = (titre, ...contenu) => {
  const c = el('div', { className: 'card' });
  c.append(el('b', { textContent: titre }), ...contenu);
  page.append(c);
  return c;
};
const bouton = (nom, action, css = '') => {
  const b = el('button', { textContent: nom, className: 'btn' }, 'display:block;width:100%;margin-top:10px;background:#E4E6EB;' + css);
  b.onclick = action;
  return b;
};

const entete = el('div', { className: 'topbar' });
entete.append(el('b', { textContent: '⚙️ Paramètres' }, 'font-size:20px'),
  bouton('Fermer', () => { page.hidden = true; }, 'width:auto;margin:0;padding:9px 16px'));
page.append(entete);

const langues = el('div', { className: 'tabs' }, 'margin:10px 0 0');
[['fr', 'Français'], ['sw', 'Kiswahili'], ['en', 'English']].forEach(([code, nom]) => {
  const b = el('div', { textContent: nom, className: 'tab' + (code === langue ? ' on' : '') });
  b.onclick = () => {
    langue = code;
    try { localStorage.setItem('afro_langue', code); } catch (e) {}
    [...langues.children].forEach(x => x.classList.toggle('on', x === b));
    traduire();
  };
  langues.append(b);
});
bloc('Langue', langues);

/* Reprend les vrais boutons créés par comptes.js */
const boutons = [...document.querySelectorAll('#pageProfil button')];
boutons.filter(b => b.textContent.includes('Paramètres')).forEach(b => b.remove());
const sortie = boutons.find(b => b.textContent === 'Se déconnecter');
const mdp = q('#pageProfil input[type=password]');

const compte = bloc('Compte', bouton('Changer le mot de passe', async () => {
  const auth = getAuth();
  if (!auth.currentUser) return;
  try {
    await sendPasswordResetEmail(auth, auth.currentUser.email);
    alert('Un e-mail vient d’être envoyé. Vérifiez aussi les spams.');
  } catch (e) { alert('Envoi impossible. Réessayez plus tard.'); }
}));
if (sortie) { sortie.style.cssText = 'display:block;width:100%;margin-top:10px'; compte.append(sortie); }

bloc('Confidentialité', el('p', { textContent: 'Les membres ne voient jamais ton mot de passe. Tu peux supprimer ton compte à tout moment.' }, 'font-size:13px;margin-top:6px'));
bloc('Aide', bouton("Contacter l'assistance sur WhatsApp", () => window.open('https://wa.me/243895514171', '_blank')));

if (mdp) {
  const boite = mdp.closest('.card');
  boite.hidden = false;
  page.append(boite);
}
document.body.append(page);

/* Accès : icône en haut et bouton dans le profil */
const ouvrir = () => { page.hidden = false; page.scrollTop = 0; };
const roue = el('span', { textContent: ' ⚙️' }, 'cursor:pointer;font-size:20px');
roue.onclick = ouvrir;
q('.topbar > div:last-child').append(roue);
q('#pageProfil').append(bouton('⚙️ Paramètres', ouvrir, 'width:calc(100% - 20px);margin:10px'));

traduire();
new MutationObserver(traduire).observe(document.body, { childList: true, subtree: true });
