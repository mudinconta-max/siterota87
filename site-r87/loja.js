const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = (s) => document.querySelector(s);
const brl = (n) => "R$ " + Number(n).toFixed(2).replace(".", ",");
function h(t, a = {}, ...k) {
  const e = document.createElement(t);
  for (const [x, v] of Object.entries(a)) {
    if (x.startsWith("on")) e.addEventListener(x.slice(2), v);
    else e.setAttribute(x, v);
  }
  e.append(...k.flat().filter((c) => c != null && c !== false));
  return e;
}const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = (s) => document.querySelector(s);
const brl = (n) => "R$ " + Number(n).toFixed(2).replace(".", ",");
function h(t, a = {}, ...k) {
  const e = document.createElement(t);
  for (const [x, v] of Object.entries(a)) {
    if (x.startsWith("on")) e.addEventListener(x.slice(2), v);
    else e.setAttribute(x, v);
  }
  e.append(...k.flat().filter((c) => c != null && c !== false));
  return e;
}
const HOME_N = 8; // quantos produtos de cada categoria aparecem no início
let cats = [], prods = [], cfg = {}, cart = [], ready = false;
try { cart = JSON.parse(localStorage.getItem("r87cart") || "[]"); } catch (e) {}
const save = () => {
  try { localStorage.setItem("r87cart", JSON.stringify(cart)); } catch (e) {}
  $("#cnt").textContent = cart.reduce((s, i) => s + i.qty, 0);
};
const partsOf = (p) => (Array.isArray(p.parts) && p.parts.length ? p.parts : (p.sizes && p.sizes.length ? [{ name: "", sizes: p.sizes }] : []));
const picksOf = (i) => i.picks || (i.size ? [{ part: "", size: i.size }] : []);
const picksTxt = (i) => picksOf(i).map((k) => (k.part ? k.part + ": " : "") + k.size).join(" | ");
const chips = (p) => { const ps = partsOf(p); return ps.length > 1 ? ps.map((x) => x.name) : (ps[0] ? ps[0].sizes : []); };
const card = (p) => h("a", { class: "cd", href: "#p=" + p.id },
  h("div", { class: "im" }, p.image_urls[0] ? h("img", { src: p.image_urls[0], alt: p.name, loading: "lazy" }) : "Sem foto"),
  h("div", { class: "in" }, h("p", {}, p.name), p.old_price ? h("s", {}, brl(p.old_price)) : null, h("strong", {}, brl(p.price)),
    h("div", { class: "sz" }, chips(p).map((s) => h("span", {}, s)))));
const grid = (list, wrap) => h("div", { class: "gr" + (wrap ? " wrap" : "") }, list.map((p) => card(p)));
/* Tela de entrada: usa a logo fixa logo-entrada.png (não muda com a logo das Configurações) */
const intro = (() => {
  const el = $("#intro");
  const none = { setLogo() {}, finish() {}, close() {} };
  let seen = false;
  try { seen = !!sessionStorage.getItem("r87intro") && !/[?&]intro/.test(location.search); } catch (e) {}
  if (!el) return none;
  if (seen) { el.remove(); return none; }
  const box = $("#introLogo");
  let cached = "", shownAt = 0, closed = false;
  cached = "logo-entrada.png";
  const textLogo = () => h("div", { class: "lg", style: "align-items:center" }, h("b", { style: "font-size:64px" }, "R87"), h("i", { style: "font-size:13px" }, "MULTIMARCA"));
  const go = (node) => {
    if (closed) return;
    box.textContent = ""; box.append(node);
    box.classList.remove("go"); void box.offsetWidth; box.classList.add("go");
    shownAt = Date.now();
  };
  const show = (url) => {
    if (!url) return go(textLogo());
    const im = new Image();
    im.alt = "";
    im.onload = () => go(im);
    im.onerror = () => go(textLogo());
    im.src = url;
  };
  const close = () => {
    if (closed) return;
    closed = true;
    el.classList.add("out");
    document.body.classList.remove("sp-lock");
    try { sessionStorage.setItem("r87intro", "1"); } catch (e) {}
    setTimeout(() => el.remove(), 700);
  };
  el.addEventListener("click", close);
  document.body.classList.add("sp-lock");
  if (cached) show(cached);
  setTimeout(close, 7000);
  return {
    close,
    setLogo() {},
    finish() {
      const tick = () => { if (!shownAt) return setTimeout(tick, 100); setTimeout(close, Math.max(0, shownAt + 2000 - Date.now())); };
      tick();
    },
  };
})();
const stack = [location.hash];
const back = () => {
  const b = h("button", { type: "button", class: "bk", "aria-label": "Voltar", onclick: () => { if (stack.length > 1) history.back(); else location.hash = ""; } });
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 5l-7 7 7 7"/></svg><span>Voltar</span>';
  return h("div", { style: "text-align:left" }, b);
};

const fx = (s) => [...s].map((ch) => { const c = ch.charCodeAt(0); return c >= 65 && c <= 90 ? String.fromCodePoint(0x1D400 + c - 65) : c >= 97 && c <= 122 ? String.fromCodePoint(0x1D41A + c - 97) : c >= 48 && c <= 57 ? String.fromCodePoint(0x1D7CE + c - 48) : ch; }).join("");
const clean = (s) => String(s).replace(/[*_~`]/g, "").trim();
function orderCode() {
  const pre = ((cfg.store_name || "PED").trim().split(/\s+/)[0].replace(/[^A-Za-z0-9]/g, "").slice(0, 4) || "PED").toUpperCase();
  const d = new Date(), dm = String(d.getDate()).padStart(2, "0") + String(d.getMonth() + 1).padStart(2, "0");
  const al = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", r = new Uint32Array(4);
  crypto.getRandomValues(r);
  return pre + "-" + dm + "-" + [...r].map((x) => al[x % al.length]).join("");
}
function buildMsg(items, name, code) {
  const loja = clean(cfg.store_name || "R87 Multimarca").toUpperCase(), d = new Date();
  let tot = 0;
  let t = "🛍️ *" + fx("NOVO PEDIDO") + "* — *" + loja + "*\n" + fx("Pedido") + " nº *" + code + "*\n" + fx("Data") + ": " + d.toLocaleDateString("pt-BR") + " às " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) + "\n" + fx("Cliente") + ": *" + clean(name) + "*\n━━━━━━━━━━━━━━━━━━\n";
  items.forEach((i, ix) => {
    const sub = i.price * i.qty;
    tot += sub;
    t += "\n*" + (ix + 1) + ") " + clean(i.name) + "*\n";
    picksOf(i).forEach((k) => { t += "• " + clean(k.part || "Tamanho") + ": " + clean(k.size) + "\n"; });
    t += "Qtd: " + i.qty + "  •  " + brl(sub) + "\n";
  });
  t += "\n━━━━━━━━━━━━━━━━━━\n*" + fx("TOTAL") + ": " + brl(tot) + "*\n\n✅ Pedido enviado com sucesso! Aguarde, nossa equipe irá conferir e separar seus produtos. Em seguida, um vendedor dará continuidade ao atendimento.\n\n🖤 *" + loja + "*";
  return t;
}
function buildShort(items, name, code) {
  const loja = clean(cfg.store_name || "R87 Multimarca").toUpperCase(), d = new Date();
  const pecas = items.reduce((s, i) => s + i.qty * Math.max(1, picksOf(i).length), 0);
  const tot = items.reduce((s, i) => s + i.price * i.qty, 0);
  return "🛍️ *" + fx("NOVO PEDIDO") + "*\n🔖 " + "Pedido nº *" + code + "*\n👤 *" + clean(name) + "*\n🕒 " + d.toLocaleDateString("pt-BR") + " às " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) + "\n📦 " + pecas + (pecas === 1 ? " peça" : " peças") + "  •  💰 *" + brl(tot) + "*\n\n✅ Pedido enviado com sucesso! Aguarde, nossa equipe irá conferir e separar seus produtos. Em seguida, um vendedor dará continuidade ao atendimento.\n\n🖤 *" + loja + "*";
}
const savedName = () => { try { return localStorage.getItem("r87name") || ""; } catch (e) { return ""; } };
const askName = () => dlg({ title: "Seu nome", text: "Para enviar o pedido, informe seu nome.", input: { label: "Seu nome", value: savedName() }, ok: "Enviar pedido" });
async function checkout(items, name, fromCart) {
  name = (name || "").trim().slice(0, 80);
  const n = (cfg.whatsapp || "").replace(/\D/g, "");
  if (!name) { notice("Informe seu nome", "Digite seu nome para enviar o pedido."); return; }
  if (!n) { notice("WhatsApp não configurado", "O WhatsApp da loja ainda não foi configurado. Avise o responsável pela loja."); return; }
  try { localStorage.setItem("r87name", name); } catch (e) {}
  const w = window.open("", "_blank");
  const rows = items.map((i) => ({ name: i.name, price: i.price, qty: i.qty, img: i.img || "", picks: picksOf(i) }));
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  let code = orderCode(), saved = false;
  try {
    for (let t = 0; t < 3 && !saved; t++) {
      const r = await Promise.race([db.from("orders").insert({ code, customer_name: name, items: rows, total, status: "novo" }), new Promise((res) => setTimeout(() => res({ error: { code: "timeout" } }), 6000))]);
      if (!r.error) saved = true; else if (r.error.code === "23505") code = orderCode(); else break;
    }
  } catch (e) {}
  const url = "https://wa.me/" + n + "?text=" + encodeURIComponent((saved ? buildShort : buildMsg)(items, name, code));
  if (w) w.location.href = url; else location.href = url;
  if (fromCart) { cart = []; save(); render(); }
  notice("Pedido enviado", "Seu pedido nº " + code + (saved ? " foi registrado." : " foi preparado.") + " Conclua o envio na conversa do WhatsApp.");
}
function add(it) {
  const k = JSON.stringify(it.picks);
  const f = cart.find((c) => c.id === it.id && JSON.stringify(picksOf(c)) === k);
  if (f) f.qty += 1; else cart.push(it);
  save();
}
const chg = (ix, d) => { cart[ix].qty += d; if (cart[ix].qty < 1) cart.splice(ix, 1); save(); render(); };

function viewHome(m) {
  m.append(cfg.banner_url ? h("img", { class: "bn", src: cfg.banner_url, alt: cfg.store_name || "Banner" })
    : h("div", { class: "ban" }, h("b", {}, "R87"), h("span", {}, "MULTIMARCA")));
  const q = h("input", { type: "text", class: "sr", placeholder: "Buscar produtos...", "aria-label": "Buscar produtos" });
  const res = h("div", {});
  const list = () => {
    const t = q.value.trim().toLowerCase();
    res.textContent = "";
    if (t) {
      const f = prods.filter((p) => p.name.toLowerCase().includes(t));
      res.append(h("p", { class: "sub" }, f.length + " produto(s) encontrado(s)"), grid(f, true));
      return;
    }
    cats.forEach((c) => {
      const ps = prods.filter((p) => p.category_id === c.id).slice(0, HOME_N);
      if (!ps.length) return;
      res.append(h("div", { class: "sh" }, h("h2", {}, c.name), h("a", { class: "vt", href: "#cat=" + c.id }, "Ver todos ›")), grid(ps));
    });
    if (!res.children.length) res.append(h("p", { class: "sub" }, "Nenhum produto cadastrado ainda."));
  };
  q.addEventListener("input", list);
  list();
  m.append(h("div", { class: "ct" }, q, h("div", { class: "ch" }, cats.map((c) => h("a", { class: "vt", href: "#cat=" + c.id }, c.name))), res));
}
function viewCat(m, id) {
  const c = cats.find((x) => x.id === id), ps = prods.filter((p) => p.category_id === id);
  m.append(h("div", { class: "ct" }, back(), h("h1", { style: "text-align:center;text-transform:uppercase" }, c ? c.name : "Categoria"),
    h("p", { class: "sub", style: "text-align:center" }, ps.length + " produto(s) encontrado(s)"), grid(ps, true)));
}
function viewProd(m, id) {
  const p = prods.find((x) => x.id === id);
  if (!p) { m.append(h("div", { class: "ct" }, back(), h("p", { class: "sub" }, "Produto não encontrado."))); return; }
  const ps = partsOf(p), sel = ps.map((x) => (x.sizes.length === 1 ? x.sizes[0] : ""));
  const warn = h("div", { class: "msg err", role: "alert" });
  const groups = ps.map((x, gi) => {
    const bs = x.sizes.map((s) => h("button", { type: "button", class: "szb" + (s === sel[gi] ? " on" : ""), "aria-pressed": s === sel[gi] ? "true" : "false",
      onclick: () => { sel[gi] = s; bs.forEach((b) => { const on = b.textContent === s; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); }); } }, s));
    return h("div", { class: "grp" }, x.name ? h("div", { class: "gl" }, "Tamanho — " + x.name) : null, h("div", { class: "sz" }, bs));
  });
  const ok = () => {
    const miss = ps.filter((x, gi) => x.sizes.length && !sel[gi]).map((x) => x.name).filter(Boolean);
    if (ps.some((x, gi) => x.sizes.length && !sel[gi])) { warn.textContent = "Escolha o tamanho" + (miss.length ? " de: " + miss.join(", ") : "") + "."; return false; }
    warn.textContent = ""; return true;
  };
  const item = () => ({ id: p.id, name: p.name, price: p.price, qty: 1, img: p.image_urls[0] || "", picks: ps.map((x, gi) => ({ part: x.name, size: sel[gi] })).filter((k) => k.size) });
  m.append(h("div", { class: "pv" }, back(), p.image_urls[0] ? h("img", { src: p.image_urls[0], alt: p.name }) : null,
    h("h1", {}, p.name), p.old_price ? h("s", {}, brl(p.old_price)) : null, h("h2", { style: "margin:4px 0 16px" }, brl(p.price)),
    groups, warn,
    h("button", { class: "btn full", type: "button", onclick: () => { if (ok()) { add(item()); location.hash = "carrinho"; } } }, "Comprar"),
    h("button", { class: "gw", type: "button", onclick: () => { if (ok()) askName().then((nm) => { if (nm && nm.trim()) checkout([item()], nm, false); }); } }, "Finalizar no WhatsApp"),
    h("h3", {}, "Descrição do produto"), h("p", { class: "sub" }, p.description || "Sem descrição disponível.")));
}
function viewCart(m) {
  const box = h("div", { class: "ct cart" }, back(), h("h1", { style: "text-align:center" }, "Carrinho de Compras"));
  if (!cart.length) {
    box.append(h("p", { class: "sub", style: "text-align:center" }, "Seu carrinho está vazio."), h("div", { style: "text-align:center" }, h("a", { class: "vt", href: "#" }, "Ir às compras")));
    m.append(box); return;
  }
  cart.forEach((i, ix) => box.append(h("div", { class: "row" },
    h("div", { class: "l" }, i.img ? h("img", { class: "th", src: i.img, alt: "" }) : null, h("div", {}, h("b", {}, i.name), h("div", { class: "sub", style: "margin:0" }, picksTxt(i)))),
    h("div", { class: "r" }, h("b", {}, brl(i.price)),
      h("button", { class: "btn sec", type: "button", "aria-label": "Diminuir", onclick: () => chg(ix, -1) }, "−"), h("span", {}, i.qty),
      h("button", { class: "btn sec", type: "button", "aria-label": "Aumentar", onclick: () => chg(ix, 1) }, "+"),
      h("button", { class: "btn sec del", type: "button", onclick: () => chg(ix, -999) }, "Remover")))));
  const tot = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const nm = h("input", { type: "text", id: "nm", maxlength: "80", placeholder: "Digite seu nome", "aria-label": "Seu nome" });
  nm.value = savedName();
  const warnN = h("div", { class: "msg err", role: "alert" });
  box.append(h("div", { class: "tot" }, h("div", { style: "display:flex;justify-content:space-between;font-size:24px;font-weight:700;margin-bottom:16px" }, h("span", {}, "Total:"), h("span", {}, brl(tot))),
    h("label", { for: "nm", style: "margin-top:0" }, "Seu nome (obrigatório)"), nm, warnN,
    h("button", { class: "gw", type: "button", style: "margin:0", onclick: () => { if (!nm.value.trim()) { warnN.textContent = "Digite seu nome para enviar o pedido."; nm.focus(); return; } warnN.textContent = ""; checkout(cart, nm.value, true); } }, "Finalizar compra pelo WhatsApp")));
  m.append(box);
}
const page = (title, ...kids) => h("div", { class: "ct" }, back(), h("h1", { style: "text-align:center" }, title), ...kids);
function viewOfertas(m) {
  const promo = new Set(cats.filter((c) => c.is_promo).map((c) => c.id));
  const ps = prods.filter((p) => (p.old_price && p.old_price > p.price) || promo.has(p.category_id));
  m.append(page("Ofertas", h("p", { class: "sub", style: "text-align:center" }, ps.length + " produto(s) em oferta"),
    ps.length ? grid(ps, true) : h("p", { class: "sub", style: "text-align:center" }, "No momento não há ofertas. Volte em breve!")));
}
function viewSobre(m) {
  const paras = (cfg.about_text || "").split(/\n+/).map((s) => s.trim()).filter(Boolean);
  m.append(page("Sobre", h("div", { class: "txt" }, paras.length ? paras.map((t) => h("p", {}, t)) : h("p", {}, "Em breve vamos contar mais sobre a nossa loja."))));
}
function viewContato(m) {
  const n = (cfg.whatsapp || "").replace(/\D/g, "");
  const ig = (cfg.instagram || "").trim().replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/^@/, "").replace(/\/$/, "");
  const ICO = {
    wa: '<path d="M20 12a8 8 0 0 1-11.7 7L4 20l1.1-4.2A8 8 0 1 1 20 12z"/><path d="M9.5 9c0 3 2.5 5.500 5.500 5.500l1-1.300-2-1-.8.800c-.8-.4-1.500-1.100-1.900-1.900l.8-.8-1-2z"/>',
    ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
    pin: '<path d="M12 21s7-6.200 7-11a7 7 0 1 0-14 0c0 4.800 7 11 7 11z"/><circle cx="12" cy="10" r="2.500"/>',
  };
  const cb = (cls, ic, title, sub, href) => {
    const a = h("a", { class: "cbtn " + cls, href, target: "_blank", rel: "noopener" });
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[ic] + "</svg>";
    a.append(h("span", { class: "cl" }, h("b", {}, title), sub ? h("small", {}, sub) : null));
    return a;
  };
  const btns = [
    n ? cb("wa", "wa", "Falar no WhatsApp", "", "https://wa.me/" + n + "?text=" + encodeURIComponent("Olá! Vim pelo site e gostaria de atendimento.")) : null,
    ig ? cb("ig", "ig", "Instagram", "", "https://instagram.com/" + ig) : null,
    cfg.address ? cb("mp", "pin", "Como chegar", "", "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(cfg.address)) : null,
  ].filter(Boolean);
  m.append(page("Contato", h("div", { class: "cbox" },
    btns.length ? btns : h("p", { class: "sub", style: "text-align:center" }, "Em breve teremos nosso contato por aqui."),
    cfg.hours ? h("div", { class: "ci", style: "align-items:center;text-align:center;border:0" }, h("b", {}, "Horário de atendimento"), h("span", {}, cfg.hours)) : null)));
}
function buildNav() {
  const nav = $("#nav"), mn = $("#mn");
  nav.textContent = "";
  const dd = h("div", { class: "dd" });
  const bt = h("button", { type: "button", "aria-haspopup": "true", "aria-expanded": "false", "data-k": "cat" }, "Categorias ▾");
  const menu = h("div", { class: "ddm" }, cats.length ? cats.map((c) => h("a", { href: "#cat=" + c.id }, c.name)) : h("span", { class: "sub", style: "padding:10px 14px;margin:0" }, "Sem categorias"));
  bt.addEventListener("click", () => { const o = dd.classList.toggle("open"); bt.setAttribute("aria-expanded", o ? "true" : "false"); });
  dd.append(bt, menu);
  const lk = (t, href, k) => h("a", { href, "data-k": k }, t);
  nav.append(lk("Início", "#", "home"), dd, lk("Ofertas", "#ofertas", "ofertas"), lk("Sobre", "#sobre", "sobre"), lk("Contato", "#contato", "contato"));
  const close = () => { nav.classList.remove("open"); dd.classList.remove("open"); mn.setAttribute("aria-expanded", "false"); };
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) close(); });
  mn.addEventListener("click", () => { const o = nav.classList.toggle("open"); mn.setAttribute("aria-expanded", o ? "true" : "false"); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".dd")) dd.classList.remove("open"); });
}
function render() {
  if (!ready) return;
  const hs = location.hash.slice(1), m = $("#main");
  m.textContent = "";
  save();
  const key = hs === "" ? "home" : hs.startsWith("cat=") ? "cat" : ["ofertas", "sobre", "contato"].includes(hs) ? hs : "";
  document.querySelectorAll("#nav [data-k]").forEach((el) => el.classList.toggle("on", el.dataset.k === key));
  if (hs === "carrinho") viewCart(m);
  else if (hs === "ofertas") viewOfertas(m);
  else if (hs === "sobre") viewSobre(m);
  else if (hs === "contato") viewContato(m);
  else if (hs.startsWith("p=")) viewProd(m, hs.slice(2));
  else if (hs.startsWith("cat=")) viewCat(m, hs.slice(4));
  else viewHome(m);
}
function footer() {
  const f = $("#ft");
  f.textContent = "";
  f.append(cfg.logo_url ? h("img", { src: cfg.logo_url, alt: cfg.store_name || "Logo", style: "height:52px;margin-bottom:12px" }) : h("div", { class: "lg", style: "align-items:center;margin-bottom:12px" }, h("b", {}, "R87"), h("i", {}, "MULTIMARCA")));
  if (cfg.cnpj) f.append(h("p", {}, "CNPJ: " + cfg.cnpj));
  f.append(h("p", {}, "© " + new Date().getFullYear() + " Todos os direitos reservados"));
  if (cfg.developer_name) {
    const n = (cfg.developer_whatsapp || "").replace(/\D/g, "");
    f.append(h("p", { style: "border-top:1px solid #333;padding-top:14px;font-size:13px" }, "Desenvolvido por ",
      n ? h("a", { href: "https://wa.me/" + n, target: "_blank", rel: "noopener" }, cfg.developer_name) : cfg.developer_name));
  }
}
window.addEventListener("hashchange", () => {
  const hs = location.hash;
  if (stack.length > 1 && stack[stack.length - 2] === hs) stack.pop(); else stack.push(hs);
  render(); window.scrollTo(0, 0);
});
(async () => {
  save();
  const [c, p, s] = await Promise.all([
    db.from("categories").select("*").eq("visible", true).order("position").order("created_at"),
    db.from("products").select("*").eq("visible", true).order("position").order("created_at", { ascending: false }),
    db.from("site_settings").select("*").eq("id", 1).maybeSingle(),
  ]);
  const err = c.error || p.error || s.error;
  if (err) { intro.close(); $("#main").append(h("p", { class: "sub ct" }, "Erro ao carregar a loja: " + err.message)); return; }
  cats = c.data; prods = p.data; cfg = s.data || {};
  if (cfg.logo_url) { const lg = $("#logo"); lg.textContent = ""; lg.append(h("img", { src: cfg.logo_url, alt: cfg.store_name || "Logo", style: "height:44px" })); }
  footer();
  buildNav();
  ready = true;
  render();
  intro.finish();
})();

const HOME_N = 8; // quantos produtos de cada categoria aparecem no início
let cats = [], prods = [], cfg = {}, cart = [], ready = false;
try { cart = JSON.parse(localStorage.getItem("r87cart") || "[]"); } catch (e) {}
const save = () => {
  try { localStorage.setItem("r87cart", JSON.stringify(cart)); } catch (e) {}
  $("#cnt").textContent = cart.reduce((s, i) => s + i.qty, 0);
};
const partsOf = (p) => (Array.isArray(p.parts) && p.parts.length ? p.parts : (p.sizes && p.sizes.length ? [{ name: "", sizes: p.sizes }] : []));
const picksOf = (i) => i.picks || (i.size ? [{ part: "", size: i.size }] : []);
const picksTxt = (i) => picksOf(i).map((k) => (k.part ? k.part + ": " : "") + k.size).join(" | ");
const chips = (p) => { const ps = partsOf(p); return ps.length > 1 ? ps.map((x) => x.name) : (ps[0] ? ps[0].sizes : []); };
const card = (p) => h("a", { class: "cd", href: "#p=" + p.id },
  h("div", { class: "im" }, p.image_urls[0] ? h("img", { src: p.image_urls[0], alt: p.name, loading: "lazy" }) : "Sem foto"),
  h("div", { class: "in" }, h("p", {}, p.name), p.old_price ? h("s", {}, brl(p.old_price)) : null, h("strong", {}, brl(p.price)),
    h("div", { class: "sz" }, chips(p).map((s) => h("span", {}, s)))));
const grid = (list, wrap) => h("div", { class: "gr" + (wrap ? " wrap" : "") }, list.map((p) => card(p)));
/* Tela de entrada: usa a logo fixa logo-entrada.png (não muda com a logo das Configurações) */
const intro = (() => {
  const el = $("#intro");
  const none = { setLogo() {}, finish() {}, close() {} };
  let seen = false;
  try { seen = !!sessionStorage.getItem("r87intro") && !/[?&]intro/.test(location.search); } catch (e) {}
  if (!el) return none;
  if (seen) { el.remove(); return none; }
  const box = $("#introLogo");
  let cached = "", shownAt = 0, closed = false;
  cached = "logo-entrada.png";
  const textLogo = () => h("div", { class: "lg", style: "align-items:center" }, h("b", { style: "font-size:64px" }, "R87"), h("i", { style: "font-size:13px" }, "MULTIMARCA"));
  const go = (node) => {
    if (closed) return;
    box.textContent = ""; box.append(node);
    box.classList.remove("go"); void box.offsetWidth; box.classList.add("go");
    shownAt = Date.now();
  };
  const show = (url) => {
    if (!url) return go(textLogo());
    const im = new Image();
    im.alt = "";
    im.onload = () => go(im);
    im.onerror = () => go(textLogo());
    im.src = url;
  };
  const close = () => {
    if (closed) return;
    closed = true;
    el.classList.add("out");
    document.body.classList.remove("sp-lock");
    try { sessionStorage.setItem("r87intro", "1"); } catch (e) {}
    setTimeout(() => el.remove(), 700);
  };
  el.addEventListener("click", close);
  document.body.classList.add("sp-lock");
  if (cached) show(cached);
  setTimeout(close, 7000);
  return {
    close,
    setLogo() {},
    finish() {
      const tick = () => { if (!shownAt) return setTimeout(tick, 100); setTimeout(close, Math.max(0, shownAt + 2000 - Date.now())); };
      tick();
    },
  };
})();
const stack = [location.hash];
const back = () => {
  const b = h("button", { type: "button", class: "bk", "aria-label": "Voltar", onclick: () => { if (stack.length > 1) history.back(); else location.hash = ""; } });
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 5l-7 7 7 7"/></svg><span>Voltar</span>';
  return h("div", { style: "text-align:left" }, b);
};

const fx = (s) => [...s].map((ch) => { const c = ch.charCodeAt(0); return c >= 65 && c <= 90 ? String.fromCodePoint(0x1D400 + c - 65) : c >= 97 && c <= 122 ? String.fromCodePoint(0x1D41A + c - 97) : c >= 48 && c <= 57 ? String.fromCodePoint(0x1D7CE + c - 48) : ch; }).join("");
const clean = (s) => String(s).replace(/[*_~`]/g, "").trim();
function orderCode() {
  const pre = ((cfg.store_name || "PED").trim().split(/\s+/)[0].replace(/[^A-Za-z0-9]/g, "").slice(0, 4) || "PED").toUpperCase();
  const d = new Date(), dm = String(d.getDate()).padStart(2, "0") + String(d.getMonth() + 1).padStart(2, "0");
  const al = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", r = new Uint32Array(4);
  crypto.getRandomValues(r);
  return pre + "-" + dm + "-" + [...r].map((x) => al[x % al.length]).join("");
}
function buildMsg(items, name, code) {
  const loja = clean(cfg.store_name || "R87 Multimarca").toUpperCase(), d = new Date();
  let tot = 0;
  let t = "🛍️ *" + fx("NOVO PEDIDO") + "* — *" + loja + "*\n" + fx("Pedido") + " nº *" + code + "*\n" + fx("Data") + ": " + d.toLocaleDateString("pt-BR") + " às " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) + "\n" + fx("Cliente") + ": *" + clean(name) + "*\n━━━━━━━━━━━━━━━━━━\n";
  items.forEach((i, ix) => {
    const sub = i.price * i.qty;
    tot += sub;
    t += "\n*" + (ix + 1) + ") " + clean(i.name) + "*\n";
    picksOf(i).forEach((k) => { t += "• " + clean(k.part || "Tamanho") + ": " + clean(k.size) + "\n"; });
    t += "Qtd: " + i.qty + "  •  " + brl(sub) + "\n";
  });
  t += "\n━━━━━━━━━━━━━━━━━━\n*" + fx("TOTAL") + ": " + brl(tot) + "*\n\n✅ Pedido enviado com sucesso! Aguarde, nossa equipe irá conferir e separar seus produtos. Em seguida, um vendedor dará continuidade ao atendimento.\n\n🖤 *" + loja + "*";
  return t;
}
function buildShort(items, name, code) {
  const loja = clean(cfg.store_name || "R87 Multimarca").toUpperCase(), d = new Date();
  const pecas = items.reduce((s, i) => s + i.qty * Math.max(1, picksOf(i).length), 0);
  const tot = items.reduce((s, i) => s + i.price * i.qty, 0);
  return "🛍️ *" + fx("NOVO PEDIDO") + "*\n🔖 " + "Pedido nº *" + code + "*\n👤 *" + clean(name) + "*\n🕒 " + d.toLocaleDateString("pt-BR") + " às " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) + "\n📦 " + pecas + (pecas === 1 ? " peça" : " peças") + "  •  💰 *" + brl(tot) + "*\n\n✅ Pedido enviado com sucesso! Aguarde, nossa equipe irá conferir e separar seus produtos. Em seguida, um vendedor dará continuidade ao atendimento.\n\n🖤 *" + loja + "*";
}
const savedName = () => { try { return localStorage.getItem("r87name") || ""; } catch (e) { return ""; } };
const askName = () => dlg({ title: "Seu nome", text: "Para enviar o pedido, informe seu nome.", input: { label: "Seu nome", value: savedName() }, ok: "Enviar pedido" });
async function checkout(items, name, fromCart) {
  name = (name || "").trim().slice(0, 80);
  const n = (cfg.whatsapp || "").replace(/\D/g, "");
  if (!name) { notice("Informe seu nome", "Digite seu nome para enviar o pedido."); return; }
  if (!n) { notice("WhatsApp não configurado", "O WhatsApp da loja ainda não foi configurado. Avise o responsável pela loja."); return; }
  try { localStorage.setItem("r87name", name); } catch (e) {}
  const w = window.open("", "_blank");
  const rows = items.map((i) => ({ name: i.name, price: i.price, qty: i.qty, img: i.img || "", picks: picksOf(i) }));
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  let code = orderCode(), saved = false;
  try {
    for (let t = 0; t < 3 && !saved; t++) {
      const r = await Promise.race([db.from("orders").insert({ code, customer_name: name, items: rows, total, status: "novo" }), new Promise((res) => setTimeout(() => res({ error: { code: "timeout" } }), 6000))]);
      if (!r.error) saved = true; else if (r.error.code === "23505") code = orderCode(); else break;
    }
  } catch (e) {}
  const url = "https://wa.me/" + n + "?text=" + encodeURIComponent((saved ? buildShort : buildMsg)(items, name, code));
  if (w) w.location.href = url; else location.href = url;
  if (fromCart) { cart = []; save(); render(); }
  notice("Pedido enviado", "Seu pedido nº " + code + (saved ? " foi registrado." : " foi preparado.") + " Conclua o envio na conversa do WhatsApp.");
}
function add(it) {
  const k = JSON.stringify(it.picks);
  const f = cart.find((c) => c.id === it.id && JSON.stringify(picksOf(c)) === k);
  if (f) f.qty += 1; else cart.push(it);
  save();
}
const chg = (ix, d) => { cart[ix].qty += d; if (cart[ix].qty < 1) cart.splice(ix, 1); save(); render(); };

function viewHome(m) {
  m.append(cfg.banner_url ? h("img", { class: "bn", src: cfg.banner_url, alt: cfg.store_name || "Banner" })
    : h("div", { class: "ban" }, h("b", {}, "R87"), h("span", {}, "MULTIMARCA")));
  const q = h("input", { type: "text", class: "sr", placeholder: "Buscar produtos...", "aria-label": "Buscar produtos" });
  const res = h("div", {});
  const list = () => {
    const t = q.value.trim().toLowerCase();
    res.textContent = "";
    if (t) {
      const f = prods.filter((p) => p.name.toLowerCase().includes(t));
      res.append(h("p", { class: "sub" }, f.length + " produto(s) encontrado(s)"), grid(f, true));
      return;
    }
    cats.forEach((c) => {
      const ps = prods.filter((p) => p.category_id === c.id).slice(0, HOME_N);
      if (!ps.length) return;
      res.append(h("div", { class: "sh" }, h("h2", {}, c.name), h("a", { class: "vt", href: "#cat=" + c.id }, "Ver todos ›")), grid(ps));
    });
    if (!res.children.length) res.append(h("p", { class: "sub" }, "Nenhum produto cadastrado ainda."));
  };
  q.addEventListener("input", list);
  list();
  m.append(h("div", { class: "ct" }, q, h("div", { class: "ch" }, cats.map((c) => h("a", { class: "vt", href: "#cat=" + c.id }, c.name))), res));
}
function viewCat(m, id) {
  const c = cats.find((x) => x.id === id), ps = prods.filter((p) => p.category_id === id);
  m.append(h("div", { class: "ct" }, back(), h("h1", { style: "text-align:center;text-transform:uppercase" }, c ? c.name : "Categoria"),
    h("p", { class: "sub", style: "text-align:center" }, ps.length + " produto(s) encontrado(s)"), grid(ps, true)));
}
function viewProd(m, id) {
  const p = prods.find((x) => x.id === id);
  if (!p) { m.append(h("div", { class: "ct" }, back(), h("p", { class: "sub" }, "Produto não encontrado."))); return; }
  const ps = partsOf(p), sel = ps.map((x) => (x.sizes.length === 1 ? x.sizes[0] : ""));
  const warn = h("div", { class: "msg err", role: "alert" });
  const groups = ps.map((x, gi) => {
    const bs = x.sizes.map((s) => h("button", { type: "button", class: "szb" + (s === sel[gi] ? " on" : ""), "aria-pressed": s === sel[gi] ? "true" : "false",
      onclick: () => { sel[gi] = s; bs.forEach((b) => { const on = b.textContent === s; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); }); } }, s));
    return h("div", { class: "grp" }, x.name ? h("div", { class: "gl" }, "Tamanho — " + x.name) : null, h("div", { class: "sz" }, bs));
  });
  const ok = () => {
    const miss = ps.filter((x, gi) => x.sizes.length && !sel[gi]).map((x) => x.name).filter(Boolean);
    if (ps.some((x, gi) => x.sizes.length && !sel[gi])) { warn.textContent = "Escolha o tamanho" + (miss.length ? " de: " + miss.join(", ") : "") + "."; return false; }
    warn.textContent = ""; return true;
  };
  const item = () => ({ id: p.id, name: p.name, price: p.price, qty: 1, img: p.image_urls[0] || "", picks: ps.map((x, gi) => ({ part: x.name, size: sel[gi] })).filter((k) => k.size) });
  m.append(h("div", { class: "pv" }, back(), p.image_urls[0] ? h("img", { src: p.image_urls[0], alt: p.name }) : null,
    h("h1", {}, p.name), p.old_price ? h("s", {}, brl(p.old_price)) : null, h("h2", { style: "margin:4px 0 16px" }, brl(p.price)),
    groups, warn,
    h("button", { class: "btn full", type: "button", onclick: () => { if (ok()) { add(item()); location.hash = "carrinho"; } } }, "Comprar"),
    h("button", { class: "gw", type: "button", onclick: () => { if (ok()) askName().then((nm) => { if (nm && nm.trim()) checkout([item()], nm, false); }); } }, "Finalizar no WhatsApp"),
    h("h3", {}, "Descrição do produto"), h("p", { class: "sub" }, p.description || "Sem descrição disponível.")));
}
function viewCart(m) {
  const box = h("div", { class: "ct cart" }, back(), h("h1", { style: "text-align:center" }, "Carrinho de Compras"));
  if (!cart.length) {
    box.append(h("p", { class: "sub", style: "text-align:center" }, "Seu carrinho está vazio."), h("div", { style: "text-align:center" }, h("a", { class: "vt", href: "#" }, "Ir às compras")));
    m.append(box); return;
  }
  cart.forEach((i, ix) => box.append(h("div", { class: "row" },
    h("div", { class: "l" }, i.img ? h("img", { class: "th", src: i.img, alt: "" }) : null, h("div", {}, h("b", {}, i.name), h("div", { class: "sub", style: "margin:0" }, picksTxt(i)))),
    h("div", { class: "r" }, h("b", {}, brl(i.price)),
      h("button", { class: "btn sec", type: "button", "aria-label": "Diminuir", onclick: () => chg(ix, -1) }, "−"), h("span", {}, i.qty),
      h("button", { class: "btn sec", type: "button", "aria-label": "Aumentar", onclick: () => chg(ix, 1) }, "+"),
      h("button", { class: "btn sec del", type: "button", onclick: () => chg(ix, -999) }, "Remover")))));
  const tot = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const nm = h("input", { type: "text", id: "nm", maxlength: "80", placeholder: "Digite seu nome", "aria-label": "Seu nome" });
  nm.value = savedName();
  const warnN = h("div", { class: "msg err", role: "alert" });
  box.append(h("div", { class: "tot" }, h("div", { style: "display:flex;justify-content:space-between;font-size:24px;font-weight:700;margin-bottom:16px" }, h("span", {}, "Total:"), h("span", {}, brl(tot))),
    h("label", { for: "nm", style: "margin-top:0" }, "Seu nome (obrigatório)"), nm, warnN,
    h("button", { class: "gw", type: "button", style: "margin:0", onclick: () => { if (!nm.value.trim()) { warnN.textContent = "Digite seu nome para enviar o pedido."; nm.focus(); return; } warnN.textContent = ""; checkout(cart, nm.value, true); } }, "Finalizar compra pelo WhatsApp")));
  m.append(box);
}
const page = (title, ...kids) => h("div", { class: "ct" }, back(), h("h1", { style: "text-align:center" }, title), ...kids);
function viewOfertas(m) {
  const promo = new Set(cats.filter((c) => c.is_promo).map((c) => c.id));
  const ps = prods.filter((p) => (p.old_price && p.old_price > p.price) || promo.has(p.category_id));
  m.append(page("Ofertas", h("p", { class: "sub", style: "text-align:center" }, ps.length + " produto(s) em oferta"),
    ps.length ? grid(ps, true) : h("p", { class: "sub", style: "text-align:center" }, "No momento não há ofertas. Volte em breve!")));
}
function viewSobre(m) {
  const paras = (cfg.about_text || "").split(/\n+/).map((s) => s.trim()).filter(Boolean);
  m.append(page("Sobre", h("div", { class: "txt" }, paras.length ? paras.map((t) => h("p", {}, t)) : h("p", {}, "Em breve vamos contar mais sobre a nossa loja."))));
}
function viewContato(m) {
  const n = (cfg.whatsapp || "").replace(/\D/g, "");
  const ig = (cfg.instagram || "").trim().replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/^@/, "").replace(/\/$/, "");
  const ICO = {
    wa: '<path d="M20 12a8 8 0 0 1-11.7 7L4 20l1.1-4.2A8 8 0 1 1 20 12z"/><path d="M9.5 9c0 3 2.5 5.500 5.500 5.500l1-1.300-2-1-.8.800c-.8-.4-1.500-1.100-1.900-1.900l.8-.8-1-2z"/>',
    ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
    pin: '<path d="M12 21s7-6.200 7-11a7 7 0 1 0-14 0c0 4.800 7 11 7 11z"/><circle cx="12" cy="10" r="2.500"/>',
  };
  const cb = (cls, ic, title, sub, href) => {
    const a = h("a", { class: "cbtn " + cls, href, target: "_blank", rel: "noopener" });
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[ic] + "</svg>";
    a.append(h("span", { class: "cl" }, h("b", {}, title), sub ? h("small", {}, sub) : null));
    return a;
  };
  const btns = [
    n ? cb("wa", "wa", "Falar no WhatsApp", "", "https://wa.me/" + n + "?text=" + encodeURIComponent("Olá! Vim pelo site e gostaria de atendimento.")) : null,
    ig ? cb("ig", "ig", "Instagram", "", "https://instagram.com/" + ig) : null,
    cfg.address ? cb("mp", "pin", "Como chegar", "", "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(cfg.address)) : null,
  ].filter(Boolean);
  m.append(page("Contato", h("div", { class: "cbox" },
    btns.length ? btns : h("p", { class: "sub", style: "text-align:center" }, "Em breve teremos nosso contato por aqui."),
    cfg.hours ? h("div", { class: "ci", style: "align-items:center;text-align:center;border:0" }, h("b", {}, "Horário de atendimento"), h("span", {}, cfg.hours)) : null)));
}
function buildNav() {
  const nav = $("#nav"), mn = $("#mn");
  nav.textContent = "";
  const dd = h("div", { class: "dd" });
  const bt = h("button", { type: "button", "aria-haspopup": "true", "aria-expanded": "false", "data-k": "cat" }, "Categorias ▾");
  const menu = h("div", { class: "ddm" }, cats.length ? cats.map((c) => h("a", { href: "#cat=" + c.id }, c.name)) : h("span", { class: "sub", style: "padding:10px 14px;margin:0" }, "Sem categorias"));
  bt.addEventListener("click", () => { const o = dd.classList.toggle("open"); bt.setAttribute("aria-expanded", o ? "true" : "false"); });
  dd.append(bt, menu);
  const lk = (t, href, k) => h("a", { href, "data-k": k }, t);
  nav.append(lk("Início", "#", "home"), dd, lk("Ofertas", "#ofertas", "ofertas"), lk("Sobre", "#sobre", "sobre"), lk("Contato", "#contato", "contato"));
  const close = () => { nav.classList.remove("open"); dd.classList.remove("open"); mn.setAttribute("aria-expanded", "false"); };
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) close(); });
  mn.addEventListener("click", () => { const o = nav.classList.toggle("open"); mn.setAttribute("aria-expanded", o ? "true" : "false"); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".dd")) dd.classList.remove("open"); });
}
function render() {
  if (!ready) return;
  const hs = location.hash.slice(1), m = $("#main");
  m.textContent = "";
  save();
  const key = hs === "" ? "home" : hs.startsWith("cat=") ? "cat" : ["ofertas", "sobre", "contato"].includes(hs) ? hs : "";
  document.querySelectorAll("#nav [data-k]").forEach((el) => el.classList.toggle("on", el.dataset.k === key));
  if (hs === "carrinho") viewCart(m);
  else if (hs === "ofertas") viewOfertas(m);
  else if (hs === "sobre") viewSobre(m);
  else if (hs === "contato") viewContato(m);
  else if (hs.startsWith("p=")) viewProd(m, hs.slice(2));
  else if (hs.startsWith("cat=")) viewCat(m, hs.slice(4));
  else viewHome(m);
}
function footer() {
  const f = $("#ft");
  f.textContent = "";
  f.append(cfg.logo_url ? h("img", { src: cfg.logo_url, alt: cfg.store_name || "Logo", style: "height:52px;margin-bottom:12px" }) : h("div", { class: "lg", style: "align-items:center;margin-bottom:12px" }, h("b", {}, "R87"), h("i", {}, "MULTIMARCA")));
  if (cfg.cnpj) f.append(h("p", {}, "CNPJ: " + cfg.cnpj));
  f.append(h("p", {}, "© " + new Date().getFullYear() + " Todos os direitos reservados"));
  if (cfg.developer_name) {
    const n = (cfg.developer_whatsapp || "").replace(/\D/g, "");
    f.append(h("p", { style: "border-top:1px solid #333;padding-top:14px;font-size:13px" }, "Desenvolvido por ",
      n ? h("a", { href: "https://wa.me/" + n, target: "_blank", rel: "noopener" }, cfg.developer_name) : cfg.developer_name));
  }
}
window.addEventListener("hashchange", () => {
  const hs = location.hash;
  if (stack.length > 1 && stack[stack.length - 2] === hs) stack.pop(); else stack.push(hs);
  render(); window.scrollTo(0, 0);
});
(async () => {
  save();
  const [c, p, s] = await Promise.all([
    db.from("categories").select("*").eq("visible", true).order("position").order("created_at"),
    db.from("products").select("*").eq("visible", true).order("position").order("created_at", { ascending: false }),
    db.from("site_settings").select("*").eq("id", 1).maybeSingle(),
  ]);
  const err = c.error || p.error || s.error;
  if (err) { intro.close(); $("#main").append(h("p", { class: "sub ct" }, "Erro ao carregar a loja: " + err.message)); return; }
  cats = c.data; prods = p.data; cfg = s.data || {};
  if (cfg.logo_url) { const lg = $("#logo"); lg.textContent = ""; lg.append(h("img", { src: cfg.logo_url, alt: cfg.store_name || "Logo", style: "height:44px" })); }
  footer();
  buildNav();
  ready = true;
  render();
  intro.finish();
})();
