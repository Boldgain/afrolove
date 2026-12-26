// Panneau de commentaires (comme sur Facebook), partagé par l'accueil et le profil
import {collection,doc,getDoc,query,orderBy,addDoc,updateDoc,arrayUnion,arrayRemove,onSnapshot,serverTimestamp,getCountFromServer} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const el = (tag, cls, texte) => { const e = document.createElement(tag); if(cls) e.className = cls; e.textContent = texte || ""; return e; };
const style = el("style", "", `#cp{position:fixed;inset:0;z-index:60;background:#0007;display:flex;align-items:flex-end}#cp[hidden]{display:none}
#cp .pan{background:#fff;color:#111;width:100%;height:80%;border-radius:20px 20px 0 0;display:flex;flex-direction:column}
#cp .tete{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid #ddd}
#cp button{border:0;background:none;font:inherit;color:#666}#cp .liste{flex:1;overflow:auto;padding:12px}
#cp .ligne{display:flex;gap:8px;margin-bottom:10px}#cp .sous{margin-left:44px}
#cp .av{width:36px;height:36px;flex:none;border-radius:50%;background:#2e0a4e center/cover;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700}
#cp .bulle{background:#f0f2f5;border-radius:18px;padding:8px 12px;overflow-wrap:anywhere}
#cp .bas{display:flex;gap:16px;padding:4px 12px;font-size:13px;color:#666}#cp .bas button{font-size:13px;font-weight:700}#cp .bas .oui{color:#ff4d1a}
#cp form{display:flex;gap:8px;padding:10px;border-top:1px solid #ddd}
#cp input{flex:1;min-width:0;padding:12px;border:1px solid #ccc;border-radius:24px;font:inherit}
#cp form button{color:#ff4d1a;font-weight:700}`);
const fond = el("div"), pan = el("div", "pan"), tete = el("div", "tete"), fermer = el("button", "", "✕"), liste = el("div", "liste"), form = el("form"), champ = el("input");
fond.id = "cp"; fond.hidden = true; champ.maxLength = 500;
tete.append(el("b", "", "Commentaires"), fermer); form.append(champ, el("button", "", "Envoyer"));
pan.append(tete, liste, form); fond.append(pan); document.head.append(style); document.body.append(fond);

let arret = null, col = null, moi = null, reponse = "";
const photos = new Map();
const viser = (id, nom) => { reponse = id; champ.placeholder = id ? "Répondre à " + nom : "Écrire un commentaire…"; };
function cacher(){ fond.hidden = true; if(arret) arret(); arret = null; }
addEventListener("popstate", cacher);
fermer.onclick = () => history.back();
fond.onclick = e => { if(e.target === fond) history.back(); };
form.onsubmit = e => {
  e.preventDefault();
  const texte = champ.value.trim();
  if(!texte) return;
  const data = {uid:moi.uid, nom:moi.displayName || "Membre", texte, at:serverTimestamp()};
  if(reponse) data.parent = reponse;
  champ.value = ""; viser("");
  addDoc(col, data).catch(x => { champ.value = texte; alert("Commentaire refusé : " + x.code); });
};
const age = d => { const m = Math.max(0, Math.floor((Date.now() - d) / 60000)); return m < 1 ? "À l’instant" : m < 60 ? m + " min" : m < 1440 ? Math.floor(m / 60) + " h" : Math.floor(m / 1440) + " j"; };
function ligne(d, haut){
  const c = d.data({serverTimestamps:"estimate"}), l = el("div", c.parent ? "ligne sous" : "ligne");
  const av = el("div", "av", c.nom.charAt(0)), corps = el("div"), bulle = el("div", "bulle"), bas = el("div", "bas");
  if(!photos.has(c.uid)) photos.set(c.uid, getDoc(doc(col.firestore,"users",c.uid)).then(s => s.data()?.photo).catch(() => null));
  photos.get(c.uid).then(p => { if(/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(p)){ av.textContent = ""; av.style.backgroundImage = `url(${p})`; } });
  bulle.append(el("b", "", c.nom), el("div", "", c.texte));
  const likes = c.likes || [], aime = likes.includes(moi.uid);
  const j = el("button", aime ? "oui" : "", "J’aime" + (likes.length ? " · " + likes.length : "")), r = el("button", "", "Répondre");
  j.onclick = () => updateDoc(d.ref, {likes: aime ? arrayRemove(moi.uid) : arrayUnion(moi.uid)}).catch(x => alert(x.code));
  r.onclick = () => { viser(haut, c.nom); champ.focus(); };
  bas.append(el("span", "", age(c.at.toDate())), j, r);
  corps.append(bulle, bas); l.append(av, corps);
  return l;
}
export function commentaires(postRef, user, surTotal){
  const bloc = el("div"), mes = collection(postRef, "comments");
  getCountFromServer(mes).then(s => surTotal(s.data().count)).catch(console.error);
  return {bloc, basculer(){
    // petit délai : laisse d'abord se fermer la photo en grand
    setTimeout(() => {
      cacher(); col = mes; moi = user; champ.value = ""; viser("");
      liste.textContent = "Chargement…"; fond.hidden = false; history.pushState({com:true}, "");
      arret = onSnapshot(query(mes, orderBy("at")), s => {
        surTotal(s.size);
        const hauts = s.docs.filter(d => !d.data().parent);
        liste.replaceChildren(...hauts.flatMap(h => [ligne(h, h.id), ...s.docs.filter(d => d.data().parent === h.id).map(d => ligne(d, h.id))]));
        if(!s.size) liste.textContent = "Aucun commentaire. Écrivez le premier.";
      }, x => liste.textContent = "Commentaires illisibles : " + x.code);
    }, 100);
  }};
}
