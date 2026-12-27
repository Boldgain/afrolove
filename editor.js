// Avant de publier : tourner, recadrer, filtrer, écrire un mot
const el = (tag, texte, css) => { const e = document.createElement(tag); if(texte) e.textContent = texte; if(css) e.style.cssText = css; return e; };
export async function editer(fichier, titre = "Publier"){
  const img = await createImageBitmap(fichier), toile = el("canvas", "", "max-width:100%;max-height:100%");
  let angle = 0, carre = false, filtre = "none";
  const dessiner = () => {
    let l = img.width, h = img.height;
    if(carre) l = h = Math.min(l, h);
    const k = Math.min(1, 720 / Math.max(l, h)), tourne = angle % 180 !== 0;
    toile.width = (tourne ? h : l) * k; toile.height = (tourne ? l : h) * k;
    const c = toile.getContext("2d");
    c.filter = filtre; c.translate(toile.width / 2, toile.height / 2); c.rotate(angle * Math.PI / 180);
    c.drawImage(img, (img.width - l) / 2, (img.height - h) / 2, l, h, -l * k / 2, -h * k / 2, l * k, h * k);
  };
  const vue = el("div", "", "position:fixed;inset:0;z-index:90;background:#000;color:#fff;display:flex;flex-direction:column;font-family:system-ui,sans-serif");
  const rang = () => el("div", "", "display:flex;gap:8px;padding:8px 12px;justify-content:center;align-items:center");
  const bouton = (t, f, fond = "#333") => { const b = el("button", t, `border:0;border-radius:20px;padding:10px 14px;color:#fff;font:inherit;background:${fond}`); b.type = "button"; b.onclick = f; return b; };
  const haut = rang(), zone = el("div", "", "flex:1;min-height:0;display:flex;align-items:center;justify-content:center"), outils = rang(), filtres = rang(), bas = rang();
  const mot = el("input", "", "flex:1;min-width:0;border:0;border-radius:22px;padding:12px;font:inherit");
  mot.placeholder = "Ajoutez un mot…"; mot.maxLength = 500;
  zone.append(toile);
  outils.append(bouton("⟳ Tourner", () => { angle = (angle + 90) % 360; dessiner(); }), bouton("⬛ Carré", () => { carre = !carre; dessiner(); }));
  filtres.append(...[["Normal","none"],["Clair","brightness(1.15)"],["Chaud","sepia(.3) saturate(1.3)"],["N&B","grayscale(1)"]].map(([n,f]) => bouton(n, () => { filtre = f; dessiner(); })));
  dessiner();
  return new Promise(fin => {
    const fermer = r => { vue.remove(); fin(r); };
    haut.style.justifyContent = "space-between";
    haut.append(bouton("✕ Annuler", () => fermer(null)), el("b", titre), bouton("Publier", () => fermer({image:toile.toDataURL("image/jpeg", .65), mot:mot.value.trim()}), "#ff4d1a"));
    bas.append(mot);
    vue.append(haut, zone, outils, filtres, bas); document.body.append(vue);
  });
}
