
/* AfroLove : page de connexion sobre */
(function () {
  const auth = document.getElementById('auth');
  if (!auth) return;
  const [banniere, carte, slogan] = auth.children;

  const style = document.createElement('style');
  style.textContent = `
  #auth{max-width:420px;margin:0 auto;padding:0 18px 32px;min-height:100vh;display:flex;flex-direction:column}
  #auth.hidden{display:none}
  #auth .card{background:transparent!important;box-shadow:none!important;margin:0;padding:0;flex:1;display:flex;flex-direction:column}
  #auth .tabs{display:none}
  #afLogo{text-align:center;padding:64px 0 44px}
  #afLogo i{display:grid;place-items:center;width:68px;height:68px;margin:0 auto 12px;border-radius:50%;background:#FF4D1A;color:#fff;font-size:36px;font-style:normal}
  #afLogo b{font-size:28px;letter-spacing:-.5px;color:#2D0A4E}
  body.afSombre #afLogo b{color:#fff}
  #auth input:not([type=checkbox]),#auth select{padding:16px;border-radius:12px;background:#fff;color:#1c1e21}
  #auth .btn{padding:14px;font-size:16px}
  #boxCo:not(.hidden),#boxIn:not(.hidden){flex:1;display:flex;flex-direction:column}
  #boxIn .chip{color:#1c1e21}
  #boxIn .chip.on{color:#fff}
  #boxIn:not(.hidden){display:block}
  #auth .afSecond{width:100%;background:transparent;border:1.5px solid #FF4D1A;color:#FF4D1A}
  #boxCo .afSecond{margin-top:auto}
  #boxIn .afSecond{margin-top:16px}
  `;
  document.head.appendChild(style);

  /* Logo simple à la place du bandeau violet */
  banniere.remove();
  slogan?.remove();
  const logo = document.createElement('div');
  logo.id = 'afLogo';
  logo.innerHTML = '<i>♥</i><b>Afrolove</b>';
  auth.prepend(logo);

  const boiteCo = document.getElementById('boxCo');
  boiteCo.querySelector('button').textContent = 'Se connecter';

  const bouton = (texte, onglet) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn afSecond';
    b.textContent = texte;
    b.onclick = () => { window.showTab(onglet); window.scrollTo(0, 0); };
    return b;
  };
  boiteCo.append(bouton("S'inscrire", 'in'));
  document.getElementById('boxIn').append(bouton('Se connecter', 'co'));
})();
