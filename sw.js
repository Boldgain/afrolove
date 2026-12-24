import {initializeApp,getApps} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import * as F from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const app=getApps()[0]||initializeApp({apiKey:"AIzaSyDnC3RccB2gdZJ-HdLSDOAqtalSZaAprI4",authDomain:"afrolove-d086b.firebaseapp.com",projectId:"afrolove-d086b",storageBucket:"afrolove-d086b.firebasestorage.app",messagingSenderId:"676729161709",appId:"1:676729161709:web:805819963b2fa4a5ea49e4"});
const db=F.getFirestore(app), JOUR=864e5, STICKERS=['❤️','😍','😘','🌹','🔥','🎉','😂','🥰','😭','👏'];
const CLOUD="y2efq5kq", PRESET="afrolove_video";
let moi, liste=[];
const el=(tag,classe='',texte='')=>{const e=document.createElement(tag);e.className=classe;e.textContent=texte;return e};
document.head.append(el('style','',`
/* 1. SALON ROSE BÉBÉ */
body.salon-rose, body.salon-rose main{background:#FFD6E8!important}
body.salon-rose .carte{background:#FFF0F5!important}
.nv-msg{font-size:24px;text-decoration:none}
.nv-ecran{position:fixed;inset:0;z-index:60;background:#fff;color:#111;overflow:auto;padding:16px;text-align:center}
.nv-ecran img,.nv-ecran video{max-width:100%;border-radius:14px}
.nv-grille{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:10px 0}
.nv-grille>*{width:100%;aspect-ratio:1;object-fit:cover}
.nv-btn{display:block;width:100%;margin:8px 0;padding:12px;border:0;border-radius:14px;background:#ff4d1a;color:#fff;font-weight:700}
.nv-photo{width:110px;height:110px;object-fit:cover;border-radius:50%!important}
.nv-st{font-size:30px;border:0;background:none;display:inline-block;width:auto;animation:nv 1.2s infinite;cursor:pointer}
.msg.nv-gros{font-size:52px;background:none!important;animation:nv 1.2s infinite}
.post p.nv-gros{font-size:52px;animation:nv 1.2s infinite}
@keyframes nv{50%{transform:scale(1.25) rotate(8deg)}}`));
function ecran(){const e=el('div','nv-ecran'),x=el('button','nv-btn','✕ Fermer');x.onclick=()=>e.remove();e.append(x);document.body.append(e);return e}
const media=m=>{const e=document.createElement(m.type==='video'?'video':'img');e.src=m.url;if(m.type==='video')e.controls=true;return e};
async function charger(){
  let s;try{s=await F.getDocs(F.collection(db,'medias'))}catch(e){console.error(e);return}
  liste=[];
  for(const d of s.docs){const m={id:d.id,...d.data()};
    if(Date.now()-m.at<7*JOUR) liste.push(m); else if(m.uid===moi.uid) F.deleteDoc(d.ref);}
}
function choisir(story,apres){
  const i=el('input');i.type='file';i.accept='image/*,video/*';
  i.onchange=async()=>{const f=i.files[0];if(!f)return;
    if(f.size>15*1024*1024)return alert('Fichier trop lourd (15 Mo maximum).');
    try{const d=new FormData();d.append('file',f);d.append('upload_preset',PRESET);
      const r=await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/auto/upload`,{method:'POST',body:d});
      if(!r.ok)throw 0; const j=await r.json();
      await F.addDoc(F.collection(db,'medias'),{uid:moi.uid,url:j.secure_url,type:j.resource_type,story,at:Date.now()});
      alert('Publié ✓');apres();
    }catch(e){alert('Envoi impossible.')}};
  i.click();
}
async function profil(uid){
  const e=ecran(), p=(await F.getDoc(F.doc(db,'users',uid))).data()||{};
  if(p.photo){const i=el('img','nv-photo');i.src=p.photo;e.append(i)}
  e.append(el('h2','',p.name||'Membre'));
  [['🎂 Âge',p.age],['📍 Ville',p.city],['⚧ Genre',p.gender],['💞 Recherche',p.looking]].forEach(([t,v])=>v&&e.append(el('p','',t+' : '+v)));
  const g=el('div','nv-grille');liste.filter(m=>m.uid===uid).forEach(m=>g.append(media(m)));
  e.append(el('h3','','Publications'),g);
  // 6. Bouton stickers sur profil
  const b=el('button','nv-btn','Envoyer un sticker ❤️');b.onclick=()=>{const s=STICKERS[Math.floor(Math.random()*STICKERS.length)];alert(s+' envoyé à '+(p.name||'Membre'))};e.append(b);
}
async function stories(){
  const zone=document.getElementById('stories');if(!zone)return;
  zone.querySelectorAll('.nv').forEach(x=>x.remove());
  const bulle=(nom,photo,clic,clicNom)=>{const b=el('div','story nv'),a=el('div','av',photo?'':'＋'),n=el('div','',nom);
    if(photo)a.style.backgroundImage=`url("${photo}")`;
    b.append(a,n);b.onclick=ev=>{ev.stopPropagation();(ev.target===n&&clicNom?clicNom:clic)()};return b};
  zone.prepend(bulle('Ma story','',()=>choisir(true,maj)),bulle('Mon profil',(await F.getDoc(F.doc(db,'users',moi.uid))).data()?.photo,()=>profil(moi.uid)));
  const recentes=liste.filter(m=>m.story&&Date.now()-m.at<JOUR);
  for(const uid of new Set(recentes.map(m=>m.uid))){
    const p=(await F.getDoc(F.doc(db,'users',uid))).data()||{};
    zone.append(bulle(p.name||'Membre',p.photo,()=>{const e=ecran();recentes.filter(m=>m.uid===uid).forEach(m=>e.append(media(m)))},()=>profil(uid)));
  }
}
const maj=async()=>{await charger();await stories()};
function galerie(){
  const e=ecran(),g=el('div','nv-grille'),b=el('button','nv-btn','＋ Ajouter photo ou vidéo');
  const voir=async()=>{await charger();g.replaceChildren(...liste.filter(m=>m.uid===moi.uid).map(media))};
  b.onclick=()=>choisir(false,voir);
  e.append(el('h2','','Mes photos et vidéos'),el('p','','Elles disparaissent après 7 jours. La photo de profil reste.'),b,g);voir();
}
function decorer(){
  // 1. Salon rose bébé si on est sur salon.html
  if(location.pathname.includes('salon')) document.body.classList.add('salon-rose');
  const param=document.getElementById('param');
  if(param&&!document.getElementById('nv-gal')){const b=el('button','ligne','📁 Mes photos et vidéos');b.id='nv-gal';b.onclick=galerie;
    (param.closest('.groupe')||param).before(b)}
  // 6. Stickers animés dans posts + messages
  document.querySelectorAll('.msg, .post p, .bulle').forEach(m=>{if(STICKERS.includes(m.textContent.trim()))m.classList.add('nv-gros')});
  const f=document.getElementById('f')||document.querySelector('#vue form'), champ=f?.querySelector('input');
  if(champ&&!f.dataset.nv){f.dataset.nv=1;const barre=el('div');
    STICKERS.forEach(s=>{const b=el('button','nv-st',s);b.type='button';b.onclick=()=>{champ.value=s;f.requestSubmit()};barre.append(b)});
    f.before(barre)}
  // 6. Barre stickers dans Publier + Commentaires
  const pub=document.getElementById('texte');
  if(pub&&!pub.dataset.nv){pub.dataset.nv=1;const barre=el('div');barre.style.cssText='display:flex;gap:6px;padding:4px 10px';
    STICKERS.forEach(s=>{const b=el('button','nv-st',s);b.type='button';b.onclick=()=>{pub.value+=s;pub.focus()};barre.append(b)});
    pub.parentNode.after(barre)}
  const com=document.getElementById('saisie');
  if(com&&!com.dataset.nv){com.dataset.nv=1;const barre=el('div');barre.style.cssText='display:flex;gap:6px;padding:4px 10px';
    STICKERS.forEach(s=>{const b=el('button','nv-st',s);b.type='button';b.onclick=()=>{com.value+=s;com.focus()};barre.append(b)});
    com.parentNode.before(barre)}
}
onAuthStateChanged(getAuth(app),u=>{
  if(!u||moi)return;moi=u;
  const h=document.querySelector('header');
  if(h&&!h.querySelector('.nv-msg')){const a=el('a','nv-msg','💬');a.href='index.html#matchs';a.setAttribute('aria-label','Messages');h.append(a)}
  new MutationObserver(decorer).observe(document.body,{childList:true,subtree:true});decorer();
  maj().catch(console.error);
});
