// ring.js : 노트북에서 걸면 어르신 휴대폰이 울리게 합니다. call.js 다음에 불러야 합니다.
// 두 기기가 같은 화면(아티팩트나 웹)을 열고 db 기능으로 이어집니다. 전화망을 쓰지 않는 앱 통화입니다. 소리는 저장하지 않고, 통화 글은 다음 전화가 오면 덮어씁니다.
// 저장하는 것: ring/call (노트북이 건 전화), ring/live (휴대폰이 보내는 통화 글과 주문), ring/phone (휴대폰이 켜져 있는지)
// 통화는 휴대폰에서 call.js가 그대로 합니다. call.js의 draw()가 보내는 "mirijang-call" 소식을 받아 옮기기만 합니다.
{
  const RING = 30000;   // 이만큼 안 받으시면 "전화 안 받은 분"
  const BEAT = 15000;   // 휴대폰이 켜져 있다고 알리는 간격
  const CLEAR = 10000;  // 통화가 끝나고 이만큼 뒤에 휴대폰을 처음 화면으로 돌립니다. 마지막 인사를 다 읽는 시간입니다.
  const REACH = 12000;  // 이만큼 휴대폰 답이 없으면 노트북에 알립니다.

  const byId = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(k => k != null && k !== false)); return n; };
  const won = n => n.toLocaleString("ko-KR") + "원";
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const texts = (a, max = 60) => (Array.isArray(a) ? a : []).filter(t => typeof t === "string").map(t => t.slice(0, max));

  document.head.append(el("style", { textContent: `
#ring{margin-bottom:24px;font-size:20px;word-break:keep-all}#ring p,#ring h2,#ring h3{margin:0}
#ring .rg-box{display:grid;gap:14px;padding:22px 24px;border:3px solid var(--truck);border-radius:8px}
#ring h2{font:400 30px/1.25 var(--wood)}
#ring .rg-line{display:flex;flex-wrap:wrap;gap:12px;align-items:end}#ring label{display:grid;gap:4px}
#ring .rg-on{font-weight:700;color:var(--truck)}#ring .rg-bad{font-weight:700;color:var(--red)}
#ring .rg-talk{grid-template-columns:minmax(0,3fr) minmax(0,2fr)}#ring .ca-talk{height:min(52vh,520px)}
@media(max-width:800px){#ring .rg-talk{grid-template-columns:minmax(0,1fr)}}
.ringing #call,.ringing .as-elder{display:none}
.as-phone :is(header,.notice,.as-elder,.ca-look,.ca-pick,.ca-paper,footer,#share-new){display:none!important}
.as-phone #panel-call{padding-top:12px}.as-phone .ca.look-phone{grid-template-columns:minmax(0,1fr)}.as-phone .ip{justify-self:center;width:min(100%,392px)}
.as-phone #ring{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;margin:0 0 12px;font-size:17px}` }));

  const box = el("section", { id: "ring", className: "ca" });
  box.style.display = "block";
  byId("panel-call").prepend(box);

  let db = null, isPhone = false, problem = "";

  // 문서마다 마지막 것만 차례로 저장합니다. 잠깐 안 되면 한 번만 더 해 봅니다.
  const next = new Map(), running = new Set();
  async function put(path, value) {
    next.set(path, value);
    if (!db || running.has(path)) return;
    running.add(path);
    try {
      while (next.has(path)) {
        const v = next.get(path); next.delete(path);
        try { await db.doc(path).set(v); }
        catch (e) { if (e?.code !== "unavailable") throw e; await wait(700); await db.doc(path).set(next.get(path) ?? v); }
        if (problem) { problem = ""; draw(); }
      }
    } catch (e) { console.warn("휴대폰 잇기:", e); problem = `다른 기기로 보내지 못했습니다. (${e?.code || "오류"})`; draw(); }
    finally { running.delete(path); }
  }

  // ── 휴대폰: 전화를 기다리고, 통화 글과 주문을 보냅니다 ───────────────────
  let bell = null;        // 지금 전화 { id, phase, timer }. phase: ringing, live, ended, declined, missed
  let beat = 0, seenCall = null, awake = null;

  function bePhone(on) {
    isPhone = on;
    document.body.classList.toggle("as-phone", on);
    clearInterval(beat);
    const tell = () => put("ring/phone", { on, at: Date.now() });
    tell();
    if (on) {
      byId("tab-call").click();
      if (!bell) home();
      beat = setInterval(tell, BEAT);
      stayAwake();
    } else { awake?.release?.().catch(() => {}); awake = null; if (bell?.phase === "ringing") hushBell(); bell = null; }
    draw();
  }
  // 화면이 꺼지면 울리지 못합니다. 막혀 있으면 화면에 안내만 남깁니다.
  function stayAwake() { navigator.wakeLock?.request("screen").then(l => { awake = l; }, () => {}); }
  document.addEventListener("visibilitychange", () => { if (isPhone && !document.hidden) { stayAwake(); put("ring/phone", { on: true, at: Date.now() }); } });

  function choose(id, value) {
    const s = byId(id);
    if (!s || ![...s.options].some(o => o.value === value)) return false;
    s.value = value; s.dispatchEvent(new Event("change"));
    return true;
  }
  function ringIn(c) {
    if (bell && ["ringing", "live"].includes(bell.phase)) return; // 통화 중에는 새 전화를 받지 않습니다.
    if (byId("look-phone")?.getAttribute("aria-pressed") === "false") byId("look-phone").click();
    if (!choose("call-village", c.village) || !choose("call-person", c.person)) return;
    clearTimeout(bell?.timer);
    const mine = bell = { id: c.id, phase: "ringing", late: false };
    mine.timer = setTimeout(() => { if (bell === mine && mine.phase === "ringing") { mine.late = true; byId("call-decline")?.click(); } }, RING);
    byId("call-start").click();
    try { navigator.vibrate?.([600, 400, 600, 400, 600]); } catch {}
  }
  // 노트북에서 전화를 거둬들이면 "안 받으심"으로 적지 않고 벨만 멈춥니다.
  function hushBell() { clearTimeout(bell.timer); bell = null; byId("look-chat").click(); byId("look-phone").click(); }

  // 끝난 통화를 지우고 처음 화면으로 돌립니다. call.js는 새로 걸 때만 지난 통화를 지우므로, 소리 나기 전에 걸었다가 바로 멈춥니다.
  function home() {
    if (byId("look-phone")?.getAttribute("aria-pressed") === "false") byId("look-phone").click();
    if (!byId("call-start")) return; // 통화 중이거나 울리는 중
    bell = null;
    byId("call-start").click(); byId("look-chat").click(); byId("look-phone").click();
  }

  window.addEventListener("mirijang-call", ({ detail: d }) => {
    if (!isPhone || !bell) return;
    const was = bell.phase;
    if (d.ringing) bell.phase = "ringing";
    else if (d.order) bell.phase = d.live ? "live" : "ended";
    else if (was === "ringing") bell.phase = bell.late ? "missed" : "declined";
    else return;
    if (bell.phase !== "ringing") clearTimeout(bell.timer);
    if (!["ringing", "live"].includes(bell.phase)) { const mine = bell; mine.timer = setTimeout(() => { if (isPhone && bell === mine) home(); }, CLEAR); }
    put("ring/live", {
      id: bell.id, phase: bell.phase, step: d.state ?? "", busy: !!d.busy, note: d.notice ?? "",
      talk: (d.talk ?? []).slice(-60).map(m => ({ me: m.role === "user", text: m.content.slice(0, 600) })),
      items: d.order?.items ?? [], missing: d.order?.missing ?? [], unclear: d.order?.unclear ?? [], status: d.live ? "" : d.order?.status ?? "",
    });
  });

  // ── 노트북: 전화를 걸고, 휴대폰의 통화를 봅니다 ─────────────────────────
  const to = { village: VILLAGES[0].name, person: "1번 어르신" };
  let out = null;         // 내가 건 전화 { id, village, person, phase, live, timer }. phase에 sending, lost가 더 있습니다.
  let phoneAt = 0;        // 휴대폰 소식을 마지막으로 받은 때
  const linked = () => Date.now() - phoneAt < BEAT * 2.5;

  function dial() {
    const mine = out = { id: `ring-${Date.now()}`, ...to, phase: "sending", live: null };
    mine.timer = setTimeout(() => { if (out === mine && mine.phase === "sending") { mine.phase = "lost"; put("ring/call", { id: mine.id, ...to, at: Date.now(), off: true }); draw(); } }, REACH);
    put("ring/call", { id: mine.id, village: mine.village, person: mine.person, at: Date.now(), off: false });
    draw();
  }
  function takeBack() {
    clearTimeout(out.timer);
    put("ring/call", { id: out.id, village: out.village, person: out.person, at: Date.now(), off: true });
    out = null; draw();
  }
  function hearLive(v) {
    if (!out || v?.id !== out.id || out.phase === "lost" || !["ringing", "live", "ended", "declined", "missed"].includes(v.phase)) return;
    clearTimeout(out.timer);
    out.phase = v.phase;
    out.live = {
      step: typeof v.step === "string" ? v.step.slice(0, 20) : "", note: typeof v.note === "string" ? v.note.slice(0, 300) : "", busy: v.busy === true, status: v.status,
      talk: (Array.isArray(v.talk) ? v.talk : []).filter(m => typeof m?.text === "string").map(m => ({ me: m.me === true, text: m.text.slice(0, 600) })),
      items: (Array.isArray(v.items) ? v.items : []).filter(l => findItem(l?.item) && Number.isInteger(l.qty) && l.qty > 0), missing: texts(v.missing), unclear: texts(v.unclear),
    };
    draw();
  }

  function select(label, values, key) {
    const s = el("select", { id: "rg-" + key, onchange: () => { to[key] = s.value; } }, ...values.map(v => el("option", { value: v, selected: v === to[key] }, v)));
    return el("label", {}, label, s);
  }
  function linkText() { const on = linked(); return el("p", { id: "rg-link", className: on ? "rg-on" : "" }, on ? "어르신 휴대폰이 이어졌습니다." : `아직 이어진 휴대폰이 없습니다. 휴대폰 크롬에서 ${window.mirijangWeb ? "" : "같은 계정으로 "}이 화면을 열고, 아래 단추를 눌러 주세요.`); }

  function form() {
    return el("div", { className: "rg-box" }, el("h2", {}, "어르신 휴대폰으로 전화 걸기"), linkText(),
      problem && el("p", { className: "rg-bad" }, problem),
      el("div", { className: "rg-line" }, select("마을", VILLAGES.map(v => v.name), "village"), select("어르신", Array.from({ length: 5 }, (_, i) => `${i + 1}번 어르신`), "person"),
        el("button", { id: "rg-dial", onclick: dial }, "휴대폰으로 걸기"), el("button", { id: "rg-phone", className: "sub", onclick: () => bePhone(true) }, "이 기기를 어르신 전화기로 쓰기")));
  }
  function mirror() {
    const { live, phase } = out, who = `${out.village} ${out.person}`;
    const title = { sending: "휴대폰을 찾는 중", lost: "휴대폰이 답하지 않습니다", ringing: "전화벨이 울리는 중", live: "통화 중", ended: "통화 끝", declined: "거절하셨습니다", missed: "안 받으셨습니다" }[phase];
    const over = ["ended", "declined", "missed", "lost"].includes(phase);
    const head = el("div", { className: "rg-line" }, el("h2", {}, `${who}: ${title}`),
      ["sending", "ringing"].includes(phase) && el("button", { id: "rg-stop", className: "sub", onclick: takeBack }, "그만 걸기"),
      (over || phase === "live") && el("button", { id: "rg-close", className: "sub", onclick: () => { out = null; draw(); } }, over ? "다른 분께 걸기" : "닫기"));
    head.style.alignItems = "center"; head.style.justifyContent = "space-between";
    const box = el("div", { className: "rg-box" }, head, problem && el("p", { className: "rg-bad" }, problem),
      phase === "lost" && el("p", {}, "휴대폰 화면이 켜져 있고 “어르신 전화기”로 되어 있는지 보고 다시 걸어 주세요."),
      over && live?.note && el("p", { className: "rg-on" }, live.note));
    if (!live || !["live", "ended"].includes(phase)) return box;
    const talk = el("div", { className: "ca-talk", id: "rg-talk" }, ...live.talk.map(m => el("p", { className: m.me ? "me" : "ai" }, el("small", {}, m.me ? "어르신" : "미리장 (AI)"), m.text)),
      live.busy && el("p", { className: "ai wait" }, el("small", {}, "미리장 (AI)"), "받아 적고 있어요"));
    talk.setAttribute("role", "log");
    const paper = el("div", { className: "ca-paper" }, el("h2", {}, "받아 적은 주문"), el("p", { className: "ca-state" }, phase === "ended" && live.status !== "confirmed" ? "확정하지 않고 끝남" : live.step),
      live.items.length ? el("table", {}, el("tbody", {}, ...live.items.map(l => el("tr", {}, el("td", {}, l.item), el("td", {}, `${l.qty}${findItem(l.item).unit}`), el("td", {}, won(findItem(l.item).price * l.qty))))),
        el("tfoot", {}, el("tr", {}, el("th", { colSpan: 2 }, "합계"), el("td", {}, won(calcTotal(live.items)))))) : el("p", { className: "empty" }, "아직 적은 물건이 없습니다."),
      ...[["없는 물건 요청", live.missing], ["담당자가 확인할 것", live.unclear]].flatMap(([t, a]) => a.length ? [el("h3", {}, t), el("ul", {}, ...a.map(x => el("li", {}, x)))] : []));
    box.append(el("div", { className: "ca rg-talk" }, talk, paper));
    return box;
  }

  // AI가 자기 목소리에 멈추면 이 단추로 끕니다.
  function bargeButton() {
    const b = el("button", { id: "rg-barge", className: "sub", onclick: () => { window.callOptions.barge = !window.callOptions.barge; draw(); } }, `끼어들기 ${window.callOptions.barge ? "켜짐" : "꺼짐"}`);
    b.setAttribute("aria-pressed", window.callOptions.barge); return b;
  }

  function draw() {
    const focus = box.contains(document.activeElement) ? document.activeElement.id : "";
    document.body.classList.toggle("ringing", !!out && !isPhone);
    if (isPhone) box.replaceChildren(el("p", {}, problem || "어르신 전화기로 쓰는 중입니다. 화면을 켜 두세요."), window.callOptions && bargeButton(), el("button", { id: "rg-back", className: "sub", onclick: () => bePhone(false) }, "그만 쓰기"));
    else if (!db) box.replaceChildren();
    else box.replaceChildren(out ? mirror() : form());
    const talk = byId("rg-talk"); if (talk) talk.scrollTop = talk.scrollHeight;
    if (focus) byId(focus)?.focus();
  }

  function listen() {
    const fail = e => { console.warn("휴대폰 잇기:", e); problem = "연결이 끊겼습니다. 화면을 새로 열어 주세요."; draw(); };
    const on = (path, take) => db.doc(path).onSnapshot(s => { if (!s.metadata.fromCache) take(s.exists ? s.data() : null); }, fail);
    on("ring/call", c => {
      const first = seenCall === null, fresh = c && c.id !== seenCall;
      seenCall = c?.id ?? "";
      if (!isPhone || !c) return;
      if (c.off) { if (bell?.id === c.id && bell.phase === "ringing") hushBell(); }
      else if (fresh && (!first || Math.abs(Date.now() - c.at) < RING)) ringIn(c);
    });
    on("ring/live", hearLive);
    on("ring/phone", p => { phoneAt = p?.on ? (phoneAt || Math.abs(Date.now() - p.at) < BEAT * 2.5 ? Date.now() : 0) : 0; if (!isPhone && !out) byId("rg-link")?.replaceWith(linkText()); });
    setInterval(() => { if (!isPhone && !out) { const old = byId("rg-link"), now = linkText(); if (old && old.textContent !== now.textContent) old.replaceWith(now); } }, 3000);
  }

  if (window.claude?.use) window.claude.use("db").then(ns => { if (ns) { db = ns; listen(); draw(); } }).catch(() => {});
}
