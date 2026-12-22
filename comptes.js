/* AfroLove : vrais comptes avec Firebase */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut, sendPasswordResetEmail, deleteUser } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyDnC3RccB2gdZJ-HdLSDOAqtalSZaAprI4",
  authDomain: "afrolove-d086b.firebaseapp.com",
  projectId: "afrolove-d086b",
  storageBucket: "afrolove-d086b.firebasestorage.app",
  messagingSenderId: "676729161709",
  appId: "1:676729161709:web:805819963b2fa4a5ea49e4"
});
const auth = getAuth(app), db = getFirestore(app);
auth.languageCode = 'fr';

const q = s => document.querySelector(s);
let occupe = false;

/* Champs e-mail */
const email = Object.assign(document.createElement('input'), { id: 'email', type: 'email', placeholder: 'Adresse e-mail *' });
q('#prenom').before(email);
q('#loginWa').type = 'email';
q('#loginWa').placeholder = 'Adresse e-mail';

function message(e) {
  const textes = {
    'auth/email-already-in-use': 'Cette adresse a déjà un compte. Utilisez « Se connecter ».',
    'auth/invalid-email': 'Adresse e-mail incorrecte.',
    'auth/weak-password': 'Mot de passe trop court : 6 caractères au minimum.',
    'auth/invalid-credential': 'E-mail ou mot de passe incorrect.',
    'auth/missing-password': 'Écrivez votre mot de passe.',
    'auth/network-request-failed': 'Pas de connexion Internet.',
    'auth/too-many-requests': 'Trop d’essais. Réessayez plus tard.'
  };
  alert(textes[e.code] || 'Erreur : ' + (e.code || e.message));
}

function montrer(p) {
  q('#auth').classList.add('hidden');
  q('#app').classList.remove('hidden');
  q('#profilNom').textContent = p.prenom;
  q('#profilVille').textContent = p.ville + ' • ' + p.age + ' ans';
  q('#profilVille').nextElementSibling.textContent = p.recherche.join(', ');
  const infos = q('#pageProfil .card:nth-child(2) p');
  if (infos) infos.textContent = 'Compte : ' + auth.currentUser.email;
}

window.inscrire = async function () {
  const prenom = q('#prenom').value.trim();
  const age = Number(q('#age').value);
  const mdp = q('#boxIn input[type=password]').value;
  if (!prenom || prenom.length > 30) return alert('Écrivez votre prénom (30 lettres au maximum).');
  if (!Number.isInteger(age) || age < 18) return alert('AfroLove est réservé aux 18 ans et plus.');
  if (!q('#boxIn input[type=checkbox]').checked) return alert('Veuillez accepter les règles.');
  if (occupe) return;
  occupe = true;
  const profil = {
    prenom, age,
    ville: q('#ville').value,
    recherche: [...document.querySelectorAll('#boxIn .chip.on')].map(c => c.textContent),
    creeLe: serverTimestamp()
  };
  try {
    const { user } = await createUserWithEmailAndPassword(auth, email.value.trim(), mdp);
    try { await setDoc(doc(db, 'profils', user.uid), profil); }
    catch (e) { await deleteUser(user); throw e; }
    montrer(profil);
    
  } catch (e) { message(e); }
  occupe = false;
};

window.entrer = async function () {
  try {
    await signInWithEmailAndPassword(auth, q('#loginWa').value.trim(), q('#boxCo input[type=password]').value);
  } catch (e) { message(e); }
};

/* Reste connecté après un rechargement */
onAuthStateChanged(auth, async user => {
  if (!user || occupe) return;
  try {
    const d = await getDoc(doc(db, 'profils', user.uid));
    if (d.exists()) montrer(d.data());
    else { await signOut(auth); alert('Aucun profil trouvé pour ce compte.'); }
  } catch (e) { message(e); }
});

/* Mot de passe oublié */
const oubli = q('#boxCo p');
oubli.style.cursor = 'pointer';
oubli.onclick = async () => {
  const adresse = q('#loginWa').value.trim();
  if (!adresse) return alert('Écrivez d’abord votre adresse e-mail.');
  try {
    await sendPasswordResetEmail(auth, adresse);
    alert('Si un compte existe, un e-mail vient d’être envoyé. Vérifiez aussi les spams.');
  } catch (e) { message(e); }
};

/* Déconnexion */
const sortie = Object.assign(document.createElement('button'), { textContent: 'Se déconnecter', className: 'btn btn-purple' });
sortie.style.cssText = 'display:block;width:calc(100% - 20px);margin:10px';
sortie.onclick = async () => { await signOut(auth); location.reload(); };
q('#pageProfil').append(sortie);
/* Supprimer mon compte */
import { EmailAuthProvider, reauthenticateWithCredential } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { deleteDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const mdpSuppr = Object.assign(document.createElement('input'), { type: 'password', placeholder: 'Mot de passe (pour supprimer le compte)' });
const suppr = Object.assign(document.createElement('button'), { textContent: 'Supprimer mon compte', className: 'btn' });
suppr.style.cssText = 'display:block;width:100%;background:#c62828;color:#fff';
const boite = Object.assign(document.createElement('div'), { className: 'card' });
boite.append(mdpSuppr, suppr);
q('#pageProfil').append(boite);

suppr.onclick = async () => {
  const user = auth.currentUser;
  if (!user) return;
  if (!mdpSuppr.value) return alert('Écrivez votre mot de passe.');
  if (!confirm('Supprimer définitivement votre compte ?')) return;
  try {
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, mdpSuppr.value));
    await deleteDoc(doc(db, 'profils', user.uid));
    await deleteUser(user);
    location.reload();
  } catch (e) { message(e); }
};
/* Paramètres */
const param = Object.assign(document.createElement('button'), { textContent: '⚙️ Paramètres', className: 'btn' });
param.style.cssText = 'display:block;width:calc(100% - 20px);margin:10px;background:#E4E6EB';
boite.before(param);
boite.hidden = true;
param.onclick = () => { boite.hidden = !boite.hidden; };
