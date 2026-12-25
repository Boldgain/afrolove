// Commentaires partagés, utilisés par l'accueil et le profil
import {collection,query,orderBy,addDoc,onSnapshot,serverTimestamp,getCountFromServer} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const creer = (tag, texte) => { const e = document.createElement(tag); e.textContent = texte || ""; return e; };
export function commentaires(postRef, user, surTotal){
  const bloc = creer("div"), liste = creer("div"), form = creer("form"), champ = creer("input"), col = collection(postRef, "comments");
  bloc.hidden = true;
  form.style.cssText = "display:flex;gap:6px;margin-top:8px";
  champ.placeholder = "Écrire un commentaire…"; champ.maxLength = 500;
  champ.style.cssText = "flex:1;min-width:0;padding:10px;border:1px solid #ccc;border-radius:20px;font:inherit";
  const envoi = creer("button", "Envoyer");
  envoi.style.cssText = "border:0;border-radius:20px;background:#ff4d1a;color:#fff;padding:0 14px";
  form.append(champ, envoi); bloc.append(liste, form);
  let ecoute = false;
  getCountFromServer(col).then(s => { if(!ecoute) surTotal(s.data().count); }).catch(console.error);
  form.onsubmit = e => {
    e.preventDefault();
    const texte = champ.value.trim();
    if(!texte) return;
    champ.value = "";
    addDoc(col, {uid:user.uid, nom:user.displayName || "Membre", texte, at:serverTimestamp()})
      .catch(x => { champ.value = texte; alert("Commentaire refusé : " + x.code); });
  };
  return {bloc, basculer(){
    bloc.hidden = !bloc.hidden;
    if(ecoute) return;
    ecoute = true;
    onSnapshot(query(col, orderBy("at")), s => {
      surTotal(s.size);
      liste.replaceChildren(...s.docs.map(d => {
        const c = d.data({serverTimestamps:"estimate"}), p = creer("p");
        p.style.cssText = "background:#f0f2f5;border-radius:14px;padding:8px 12px;margin:6px 0";
        p.append(creer("b", c.nom + " "), creer("small", c.at.toDate().toLocaleString("fr-FR",{dateStyle:"short",timeStyle:"short"})), creer("br"), c.texte);
        return p;
      }));
    }, x => { ecoute = false; liste.textContent = "Commentaires illisibles : " + x.code; });
  }};
}
