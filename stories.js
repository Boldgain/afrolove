// Stories des membres : photo ou vidéo d'une minute, visibles 24 h
import {getApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,doc,getDoc,addDoc,deleteDoc,query,where,orderBy,onSnapshot,serverTimestamp,Timestamp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {editer} from "./editor.js";
const app = getApp(), db = getFirestore(app);
const el = (tag, cls, texte) => { const e = document.createElement(tag); if(cls) e.className = cls; if(texte) e.textContent = texte; return e; };
const image = s => /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(s);
const video = s => /^https:\/\/res\.cloudinary\.com\/y2efq5kq\/video\/upload\/[\w\/.-]+$/.test(s);

document.head.append(el("style", "", `#zs{display:flex;gap:14px;overflow-x:auto;padding:8px 14px}
#zs .s{flex:none;width:76px;text-align:center;font-size:13px;position:relative;cursor:pointer;white-space:nowrap;overflow:hidden}
#zs .rond{width:66px;height:66px;margin:4px auto 6px;border-radius:50%;background:#2e0a4e center/cover;border:3px solid #fff;box-shadow:0 0 0 3px #ff4d1a,0 0 0 5px #e1306c}
#zs .plus{position:absolute;right:2px;top:52px;width:24px;height:24px;border-radius:50%;background:#ff4d1a;color:#fff;font-weight:700;border:2px solid #fff;line-height:22px}
#vs{position:fixed;inset:0;z-index:70;background:#000;display:flex;align-items:center;justify-content:center;color:#fff}#vs[hidden]{display:none}
#vs img,#vs video{width:100%;height:100%;object-fit:contain}
#vs .haut{position:absolute;top:10px;left:10px;right:10px;font-weight:700}
#vs .trait{height:3px;background:#fff5;margin-bottom:8px}#vs .trait i{display:block;height:100%;background:#fff;width:0}
#vs .leg{position:absolute;bottom:40px;left:12px;right:12px;text-align:center;background:#0008;border-radius:14px;padding:10px}
#vs button{border:0;background:#0008;color:#fff;border-radius:16px;padding:8px 14px;float:right;margin-left:8px}`));

// Nouvelle rangée (l'ancienne ne servait qu'aux exemples)
const ancienne = document.getElementById("stories"), zone = el("div");
zone.id = "zs"; ancienne.replaceWith(zone);
const fichier = el("input"); fichier.type = "file"; fichier.accept = "image/*,video/*";
const vue = el("div"), scene = el("div"), haut = el("div", "haut"), trait = el("div", "trait"), barre = el("i"), nom = el("span"), fermer = el("button", "", "✕"), suppr = el("button", "", "Supprimer");
vue.id = "vs"; vue.hidden = true; scene.style.cssText = "width:100%;height:100%";
trait.append(barre); haut.append(trait, nom, fermer, suppr); vue.append(scene, haut); document.body.append(vue);

let moi, maPhoto = "", groupes = [], g = 0, i = 0, minuteur, envoi = false;
const photos = new Map();
const photoDe = uid => { if(!photos.has(uid)) photos.set(uid, getDoc(doc(db,"users",uid)).then(s => s.data()?.photo).catch(() => "")); return photos.get(uid); };

// Comme Instagram : « Votre story + » pour publier, puis la photo publiée juste à côté
function cercle(titre, fond, clic){
  const c = el("div", "s"), r = el("div", "rond");
  if(fond) r.style.backgroundImage = `url("${fond}")`;
  c.append(r, el("div", "", titre)); c.onclick = clic;
  return c;
}
const apercu = s => s.type === "video" ? (video(s.media) ? s.media.replace(/\.\w+$/, ".jpg") : "") : (image(s.media) ? s.media : "");
function rangee(){
  const ajout = cercle(envoi ? "Envoi…" : "Votre story", "", () => { if(!envoi) fichier.click(); });
  ajout.querySelector(".rond").style.boxShadow = "0 0 0 3px #ddd";
  photoDe(moi.uid).then(p => { if(image(p)) ajout.querySelector(".rond").style.backgroundImage = `url("${p}")`; });
  ajout.append(el("span", "plus", "+"));
  const ordre = groupes.map((x, n) => [x, n]).sort((a, b) => (b[0].uid === moi.uid) - (a[0].uid === moi.uid));
  zone.replaceChildren(ajout, ...ordre.map(([x, n]) => cercle(x.uid === moi.uid ? "Ma story" : x.nom, apercu(x.liste[x.liste.length - 1]), () => ouvrir(n))));
}
function fermerVue(){ clearTimeout(minuteur); scene.replaceChildren(); vue.hidden = true; }
function ouvrir(n){ g = n; i = 0; vue.hidden = false; history.pushState({s:true}, ""); montrer(); }
function avancer(pas){
  i += pas;
  if(i >= groupes[g].liste.length){ g++; i = 0; }
  if(i < 0){ g = Math.max(0, g - 1); i = 0; }
  if(g >= groupes.length) return history.back();
  montrer();
}
function progresser(secondes){
  barre.style.transition = "none"; barre.style.width = "0"; barre.offsetWidth;
  barre.style.transition = `width ${secondes}s linear`; barre.style.width = "100%";
  clearTimeout(minuteur); minuteur = setTimeout(() => avancer(1), secondes * 1000);
}
function montrer(){
  const x = groupes[g], s = x?.liste[i];
  if(!s) return history.back();
  clearTimeout(minuteur); nom.textContent = x.nom; suppr.hidden = x.uid !== moi.uid;
  suppr.onclick = e => { e.stopPropagation(); if(confirm("Supprimer cette story ?")){ deleteDoc(s.ref).catch(y => alert(y.code)); history.back(); } };
  const m = el(s.type === "video" ? "video" : "img");
  scene.replaceChildren(m);
  if(s.legende) scene.append(el("div", "leg", s.legende));
  if(s.type !== "video"){ m.src = image(s.media) ? s.media : ""; return progresser(5); }
  barre.style.width = "0"; m.playsInline = true;
  m.onplaying = () => progresser(Math.min(60, m.duration || 60) - m.currentTime);
  m.src = video(s.media) ? s.media : "";
  m.play().catch(() => { m.muted = true; m.play().catch(() => {}); });
}
// Toucher à droite : suivant, à gauche : précédent. Glisser : autre membre.
let x0 = 0;
vue.ontouchstart = e => x0 = e.touches[0].clientX;
vue.onclick = e => { if(e.target.tagName !== "BUTTON") avancer(e.clientX < innerWidth / 3 ? -1 : 1); };
vue.ontouchend = e => {
  const d = e.changedTouches[0].clientX - x0;
  if(Math.abs(d) < 60) return;
  e.preventDefault(); i = 0; g = Math.max(0, g + (d < 0 ? 1 : -1));
  g >= groupes.length ? history.back() : montrer();
};
fermer.onclick = e => { e.stopPropagation(); history.back(); };
addEventListener("popstate", fermerVue);

const reduire = async f => {
  const img = await createImageBitmap(f), k = Math.min(1, 720 / Math.max(img.width, img.height)), c = el("canvas");
  c.width = img.width * k; c.height = img.height * k; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", .65);
};
const duree = f => new Promise((ok, non) => { const v = el("video"); v.preload = "metadata"; v.onloadedmetadata = () => { URL.revokeObjectURL(v.src); ok(v.duration); }; v.onerror = non; v.src = URL.createObjectURL(f); });
fichier.onchange = async () => {
  const f = fichier.files[0]; fichier.value = "";
  if(!f) return;
  const film = f.type.startsWith("video/");
  try{
    if(film && (await duree(f)) > 61) return alert("La vidéo doit durer 1 minute au maximum.");
    if(film && f.size > 50e6) return alert("Vidéo trop lourde (50 Mo maximum).");
    let media, legende = "";
    if(!film){
      const r = await editer(f, "Nouvelle story");
      if(!r) return;
      media = r.image; legende = r.mot.slice(0, 150);
    }
    envoi = true; rangee();
    if(film){
      const form = new FormData(); form.append("file", f); form.append("upload_preset", "afrolove_video");
      const r = await fetch("https://api.cloudinary.com/v1_1/y2efq5kq/video/upload", {method:"POST", body:form});
      if(!r.ok) throw new Error("envoi de la vidéo");
      media = (await r.json()).secure_url;
    }
    await addDoc(collection(db,"stories"), {uid:moi.uid, nom:moi.displayName || (await getDoc(doc(db,"users",moi.uid))).data()?.name || "Membre", ...(legende && {legende}), type:film ? "video" : "image", media, at:serverTimestamp()});
    alert("Story publiée ✅");
  }catch(e){ console.error(e); alert("Story non publiée : " + (e.code || e.message || "erreur")); }
  envoi = false; rangee();
};

let ecoute = false;
onAuthStateChanged(getAuth(app), u => {
  if(!u?.emailVerified || ecoute) return;
  ecoute = true; moi = u; rangee();
  const hier = Timestamp.fromMillis(Date.now() - 864e5);
  onSnapshot(query(collection(db,"stories"), where("at",">",hier), orderBy("at")), s => {
    const par = new Map();
    s.docs.forEach(d => {
      const v = d.data({serverTimestamps:"estimate"});
      if(!par.has(v.uid)) par.set(v.uid, {uid:v.uid, nom:v.nom, liste:[]});
      par.get(v.uid).liste.push({...v, ref:d.ref});
    });
    groupes = [...par.values()].reverse(); rangee();
  }, e => { console.error(e); alert("Stories illisibles : " + e.code); });
});
