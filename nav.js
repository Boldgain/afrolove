// La même barre du bas sur toutes les pages
(() => {
  const ici = location.pathname.split("/").pop();
  const style = document.createElement("style");
  style.textContent = `body{padding-bottom:110px}
#barre{position:fixed;left:10px;right:10px;bottom:calc(8px + env(safe-area-inset-bottom,0px));max-width:500px;margin:auto;background:#2e0a4e;border-radius:26px;display:flex;padding:8px;z-index:20}
#barre a{flex:1;text-align:center;text-decoration:none;color:#e9dcf5;border-radius:20px;padding:10px 2px;font:700 13px system-ui,sans-serif}
#barre span{display:block;font-size:22px}
#barre a.actif{background:#ff4d1a;color:#fff}`;
  const barre = document.createElement("nav");
  barre.id = "barre";
  barre.innerHTML = [["accueil.html","🏠","Accueil"],["salon.html","👑","Salon"],["membres.html","🔥","Découvrir"],["matchs.html","💬","Matchs"],["profil.html","👤","Compte"]]
    .map(([page,icone,nom]) => `<a href="${page}"${page === ici ? ' class="actif"' : ""}><span>${icone}</span>${nom}</a>`).join("");
  document.head.append(style);
  document.body.append(barre);
})();
