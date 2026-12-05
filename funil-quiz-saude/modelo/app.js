// MOTOR DO QUIZ: lê CONFIG (config.js) e PASSOS (passos.js). Normalmente não precisa mexer aqui.
(function () {
  const C = window.CONFIG, P = window.PASSOS;
  const CHAVE = "quiz_" + C.marca.toLowerCase().replace(/\W+/g, "_");
  const $app = document.getElementById("app");
  document.documentElement.style.setProperty("--destaque", C.corDestaque);
  document.documentElement.style.setProperty("--fundo", C.corFundo);
  document.title = C.marca;

  // ---------- estado (o lead pode fechar e voltar de onde parou; #reiniciar zera) ----------
  if (location.hash === "#reiniciar") { localStorage.removeItem(CHAVE); history.replaceState(null, "", location.pathname + location.search); }
  let E = JSON.parse(localStorage.getItem(CHAVE) || "null") || { i: 0, r: {}, hist: [] };
  const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(E));

  // ---------- UTMs: guardadas na chegada e repassadas ao checkout da Naut ----------
  const UTM_K = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "src", "sck"];
  const q = new URLSearchParams(location.search);
  const utm = JSON.parse(localStorage.getItem(CHAVE + "_utm") || "{}");
  UTM_K.forEach(k => { if (q.get(k)) utm[k] = q.get(k); });
  localStorage.setItem(CHAVE + "_utm", JSON.stringify(utm));
  function linkCheckout(url) {
    if (!url) return "";
    const u = new URL(url);
    Object.entries(utm).forEach(([k, v]) => u.searchParams.set(k, v));
    return u.toString();
  }

  // ---------- Pixel ----------
  function fbq() { if (window.fbq) window.fbq.apply(null, arguments); }
  if (C.pixel) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", C.pixel); window.fbq("track", "PageView");
  }

  // ---------- textos personalizados ----------
  function txt(s) {
    if (!s) return "";
    const familiar = E.r.para === "familiar";
    const d = new Date(); const passo = P.find(p => p.tipo === "projecao"); d.setDate(d.getDate() + (passo ? passo.dias : 21));
    return s.replace(/\{nome\}/g, E.r.nome ? E.r.nome.split(" ")[0] : "")
      .replace(/\{pessoa\}/g, familiar ? "seu familiar" : "você")
      .replace(/\{idade\}/g, E.r.idade || "").replace(/\{tempo\}/g, E.r.tempo || "10")
      .replace(/\{data\}/g, d.toLocaleDateString("pt-BR", { day: "2-digit", month: "long" }))
      .replace(/^,\s*/, "");
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const visiveis = () => P.filter(p => !p.se || p.se(E.r));
  const brl = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  // ---------- navegação ----------
  function ir(delta) {
    const lista = visiveis();
    let idx = lista.findIndex(p => p.id === (P[E.i] || {}).id); if (idx < 0) idx = 0;
    const prox = Math.max(0, Math.min(lista.length - 1, idx + delta));
    if (delta > 0) E.hist.push(E.i);
    E.i = P.indexOf(lista[prox]); salvar(); render(); scrollTo(0, 0);
  }
  function voltar() { if (E.hist.length) { E.i = E.hist.pop(); salvar(); render(); } }
  function responder(id, valor) { E.r[id] = valor; salvar(); ir(1); }

  // ---------- telas ----------
  function moldura(p, corpo) {
    const lista = visiveis(); const pos = lista.indexOf(p) + 1;
    const pct = Math.round(pos / lista.length * 100);
    return `<header class="topo">${E.hist.length ? '<button class="volta" data-volta aria-label="Voltar">‹</button>' : "<span></span>"}
      <strong>${esc(C.marca)}</strong><span></span></header>
      <div class="barra"><i style="width:${pct}%"></i></div>
      <main class="tela t-${p.tipo}">${corpo}</main>`;
  }
  const opcoes = (p, multi) => p.opcoes.map(o => `<button class="op" data-op="${esc(o.id)}" ${multi ? 'data-multi' : ""}>${esc(txt(o.t))}</button>`).join("");

  const R = {
    escolha: p => `<h1>${esc(txt(p.titulo))}</h1>${p.sub ? `<p class="sub">${esc(txt(p.sub))}</p>` : ""}<div class="ops">${opcoes(p)}</div>`,
    multipla: p => `<h1>${esc(txt(p.titulo))}</h1>${p.sub ? `<p class="sub">${esc(txt(p.sub))}</p>` : ""}<div class="ops">${opcoes(p, true)}</div><button class="cta" data-multi-ok>Continuar</button>`,
    escala: p => `<h1>${esc(txt(p.titulo))}</h1><blockquote>${esc(txt(p.frase))}</blockquote><div class="escala">${[1, 2, 3, 4, 5].map(n => `<button class="op" data-op="${n}">${n}</button>`).join("")}</div><div class="legenda"><span>Discordo</span><span>Concordo</span></div>`,
    info: p => `${p.img ? `<img class="foto" src="${esc(p.img)}" alt="">` : ""}<h1>${esc(txt(p.titulo))}</h1><p>${esc(txt(p.texto))}</p>${p.fonte ? `<small class="fonte">${esc(p.fonte)}</small>` : ""}<button class="cta" data-seguir>Continuar</button>`,
    carregando: p => `<h1>${esc(txt(p.titulo))}</h1><div class="carga"><i></i></div><p class="sub" data-pct>0%</p>`,
    captura: p => `<h1>${esc(txt(p.titulo))}</h1><p class="sub">${esc(txt(p.sub))}</p>
      <form data-captura><input name="nome" placeholder="Seu primeiro nome" autocomplete="given-name" required>
      <input name="email" type="email" placeholder="Seu melhor e-mail" autocomplete="email" required>
      <button class="cta">Ver meu resultado</button><small>Seus dados ficam protegidos. Nada de spam.</small></form>`,
    mapa: p => `<h1>${esc(txt(p.titulo))}</h1><div class="perfil"><small>Seu perfil</small><strong>${esc(p.perfil)}</strong></div><p>${esc(txt(p.texto))}</p>${p.medos && E.r.medo ? `<p class="medo">${esc(p.medos[E.r.medo] || "")}</p>` : ""}<button class="cta" data-seguir>Ver meu plano</button>`,
    projecao: p => `<h1>${esc(txt(p.titulo))}</h1><div class="grafico"><svg viewBox="0 0 300 140"><path d="M10 120 C 90 115, 150 80, 290 20" fill="none" stroke="var(--destaque)" stroke-width="5" stroke-linecap="round"/><circle cx="290" cy="20" r="8" fill="var(--destaque)"/></svg></div><p>${esc(txt(p.texto))}</p><small class="fonte">Resultados variam de pessoa para pessoa.</small><button class="cta" data-seguir>Continuar</button>`,
    vsl: p => C.vsl.src ? `<h1>${esc(txt(p.titulo))}</h1><video src="${esc(C.vsl.src)}" poster="${esc(C.vsl.capa)}" controls playsinline preload="metadata"></video><button class="cta" data-seguir>Quero meu plano</button>` : "",
    oferta: p => `<h1>${esc(txt(p.titulo))}</h1><div class="planos">${C.planos.map(pl => `
      <button class="plano ${pl.destaque ? "on" : ""}" data-plano="${pl.id}">${pl.selo ? `<em>${esc(pl.selo)}</em>` : ""}
      <b>${esc(pl.nome)}</b>${pl.de ? `<s>${brl(pl.de)}</s>` : ""}<span class="preco">${brl(pl.preco)}</span>
      <small>ou ${pl.parcelas}x no cartão · Pix sem taxa</small><ul>${pl.itens.map(i => `<li>${esc(i)}</li>`).join("")}</ul></button>`).join("")}</div>
      <div class="garantia"><strong>${esc(C.garantia.nome)}</strong><p>${esc(C.garantia.texto)}</p></div>`
  };

  function render() {
    let p = P[E.i]; if (!p || (p.se && !p.se(E.r))) { E.i = P.indexOf(visiveis()[0]); p = P[E.i]; }
    if (p.tipo === "vsl" && !C.vsl.src) return ir(1);
    $app.innerHTML = moldura(p, R[p.tipo](p)) + rodape();
    if (p === visiveis()[0]) fbq("track", "ViewContent", { content_name: "inicio" });
    if (p.tipo === "carregando") carregar(p);
    if (p.tipo === "oferta") fbq("track", "ViewContent", { content_name: "oferta" });
  }
  function rodape() {
    const r = C.rodape;
    return `<footer>${r.aviso ? `<p>${esc(r.aviso)}</p>` : ""}<p>${r.empresa ? esc(r.empresa) + " · " : ""}<a href="${r.termos}">Termos</a> · <a href="${r.privacidade}">Privacidade</a> · <a href="${r.reembolso}">Reembolso</a></p></footer>`;
  }
  function carregar(p) {
    let pct = 0, perguntou = false; const el = $app.querySelector(".carga i"), tx = $app.querySelector("[data-pct]");
    const passo = () => {
      pct = Math.min(100, pct + 2); el.style.width = pct + "%"; tx.textContent = pct + "%";
      if (pct === 50 && p.pergunta && !perguntou) { perguntou = true; return popup(p.pergunta, passo); }
      if (pct < 100) setTimeout(passo, 60); else setTimeout(() => ir(1), 400);
    };
    passo();
  }
  function popup(pg, depois) {
    const d = document.createElement("div"); d.className = "pop";
    d.innerHTML = `<div><h2>${esc(txt(pg.titulo))}</h2><div class="ops">${pg.opcoes.map(o => `<button class="op" data-pop="${esc(o.id)}">${esc(o.t)}</button>`).join("")}</div></div>`;
    d.addEventListener("click", e => { const b = e.target.closest("[data-pop]"); if (!b) return; E.r[pg.id] = b.dataset.pop; salvar(); d.remove(); depois(); });
    document.body.appendChild(d);
  }

  // ---------- cliques ----------
  $app.addEventListener("click", e => {
    const p = P[E.i]; const b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-volta")) return voltar();
    if (b.hasAttribute("data-seguir")) return ir(1);
    if (b.dataset.op && b.hasAttribute("data-multi")) return b.classList.toggle("on");
    if (b.hasAttribute("data-multi-ok")) {
      const sel = [...$app.querySelectorAll(".op.on")].map(x => x.dataset.op); if (!sel.length) return;
      return responder(p.id, sel);
    }
    if (b.dataset.op) { b.classList.add("on"); return setTimeout(() => responder(p.id, b.dataset.op), 180); }
    if (b.dataset.plano) {
      const pl = C.planos.find(x => x.id === b.dataset.plano);
      fbq("track", "InitiateCheckout", { value: pl.preco, currency: "BRL", content_name: pl.nome });
      const url = linkCheckout(pl.checkout);
      if (!url) return alert("Link do checkout da Naut ainda não configurado no config.js (" + pl.nome + ").");
      location.href = url;
    }
  });
  $app.addEventListener("submit", e => {
    e.preventDefault(); const f = new FormData(e.target);
    E.r.nome = String(f.get("nome")).trim(); E.r.email = String(f.get("email")).trim(); salvar();
    fbq("track", "Lead"); ir(1);
  });

  render();
})();
