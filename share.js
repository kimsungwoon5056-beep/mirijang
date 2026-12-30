// share.js : 노트북과 휴대폰 잇기 (통화 담당)
// 확정한 주문, "드렸음", 도는 순서, 시연 데이터를 아티팩트의 db 기능으로 여러 기기가 함께 봅니다.
// db를 쓸 수 없으면(로그인하지 않음, 저장소 파일로 열기) 지금까지처럼 그 기기에서만 돌아갑니다.
// 저장하는 것: orders/주문id, gave/주문id, board/route { names }, board/demo { on }
{
  const local = window.addOrder;          // 목록과 지도에 넣는 원래 함수
  const mine = new Map();                 // 이 기기에 들어 있는 주문 (시연 데이터 빼고)
  const saved = new Map();                // 저장소에 있는 주문
  const given = new Set();                // 저장소에 있는 "드렸음"
  const seen = new Set();                 // 저장소에서 한 번이라도 본 주문
  let names = null, demoSeen = false, loaded = false;
  let db = null, demo = false, demoHere = false, first = true, silent = false, busy = 0, timer = 0, hide = 0;

  const byId = id => document.getElementById(id);
  const say = text => { byId("share").textContent = text; };
  const toMap = (kind, value) => window.dispatchEvent(new CustomEvent("mirijang-in", { detail: { kind, value } }));
  const press = id => { silent = true; try { byId(id)?.click(); } finally { silent = false; } };
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // 다른 기기에서 온 것은 모양을 확인하고 씁니다.
  const texts = a => (Array.isArray(a) ? a : []).filter(t => typeof t === "string").map(t => t.slice(0, 60));
  function clean(id, o) {
    if (!o || !VILLAGES.some(v => v.name === o.village) || typeof o.person !== "string" || !["confirmed", "no_answer", "no_order"].includes(o.status)) return null;
    const items = (Array.isArray(o.items) ? o.items : []).filter(l => l && findItem(l.item) && Number.isInteger(l.qty) && l.qty > 0).map(l => ({ item: l.item, qty: l.qty }));
    return { id, village: o.village, person: o.person.slice(0, 20), status: o.status, items, missing: texts(o.missing), unclear: texts(o.unclear), test: false };
  }

  // 저장은 하나씩 차례로 합니다. 잠깐 안 되면 한 번만 더 해 봅니다.
  let line = Promise.resolve();
  function write(job) {
    if (!db) return line;
    busy++;
    line = line.then(job).catch(async e => { if (e?.code !== "unavailable") throw e; await wait(700); return job(); })
      .then(() => { say("다른 기기와 함께 보는 중"); }, e => { console.warn("함께 보기:", e); say(e?.code === "invalid_argument" ? "보기만 할 수 있어 이 기기에만 적었습니다" : "저장하지 못해 이 기기에만 적었습니다"); })
      .finally(() => { busy--; later(); });
    return line;
  }
  const sendOrder = o => write(() => db.doc(`orders/${o.id}`).set({ village: o.village, person: o.person, status: o.status, items: o.items, missing: o.missing ?? [], unclear: o.unclear ?? [] }));

  window.addOrder = (order, quiet) => {
    const ok = local(order, quiet);
    if (ok && !order.test) { mine.set(order.id, structuredClone(order)); sendOrder(order); }
    return ok;
  };

  function announce(list) {
    const o = list.at(-1), got = o.items.map(l => `${l.item} ${l.qty}${findItem(l.item).unit}`).join(", ");
    byId("share-new").textContent = `${o.village} ${o.person} ${o.status === "confirmed" ? `새 주문: ${got}` : o.status === "no_answer" ? "전화를 안 받으셨습니다" : "주문 없음"}${list.length > 1 ? ` (모두 ${list.length}건)` : ""}`;
    byId("share-new").hidden = false;
    clearTimeout(hide);
    hide = setTimeout(() => { byId("share-new").hidden = true; }, 7000);
  }

  // 저장소에 맞춥니다. 저장하는 중이면 끝난 뒤에 합니다.
  const later = () => { clearTimeout(timer); timer = setTimeout(match, 250); };
  function match() {
    if (busy || !db) return;
    const gone = [...mine.keys()].some(id => seen.has(id) && !saved.has(id));
    if (gone || (demoHere && !demo && demoSeen)) { // 다른 기기에서 지움
      if (byId("sl-reset")) { press("sl-reset"); press("sl-yes"); }
      for (const id of [...mine.keys()]) if (seen.has(id)) mine.delete(id);
      mine.forEach(o => local(o, true));
      demoHere = false;
    }
    if (demo && !demoHere) { press("sl-test"); demoHere = true; }
    const fresh = [...saved.values()].filter(o => !mine.has(o.id));
    for (const o of fresh) { mine.set(o.id, o); local(o, true); }
    if (fresh.length && !first) announce(fresh);
    toMap("gave", [...given]);
    if (names) toMap("route", names);
    demoSeen = demo;
    first = !loaded;
  }

  window.addEventListener("mirijang-out", ({ detail: { kind, value } }) => {
    if (kind === "route") names = value, write(() => db.doc("board/route").set({ names: value }));
    if (kind === "gave") { value.on ? given.add(value.id) : given.delete(value.id); write(() => (value.on ? db.doc(`gave/${value.id}`).set({ on: true }) : db.doc(`gave/${value.id}`).delete())); }
  });
  document.addEventListener("click", e => {
    if (silent) return;
    if (e.target.id === "sl-test") {
      demoHere = true;
      if (!demo) { demo = true; write(() => db.doc("board/demo").set({ on: true })); }
    }
    if (e.target.id === "sl-yes") { // 모두 지우기는 모든 기기에서 지웁니다.
      const orders = [...saved.keys()], gave = [...given];
      mine.clear(); saved.clear(); given.clear();
      demo = demoHere = false;
      write(() => db.doc("board/demo").set({ on: false }));
      for (const id of orders) write(() => db.doc(`orders/${id}`).delete());
      for (const id of gave) write(() => db.doc(`gave/${id}`).delete());
    }
  });

  function listen() {
    const slow = setTimeout(() => say("다른 기기와 아직 이어지지 않았습니다"), 10000);
    const fail = e => { clearTimeout(slow); console.warn("함께 보기:", e); say("연결이 끊겨 이 기기에서만 보입니다"); };
    // 확인된 자료만 씁니다. 저장하는 중에 온 것은 저장이 끝난 뒤 온 자료로 다시 맞춥니다.
    const on = (ref, take) => ref.onSnapshot(s => {
      if (s.metadata.fromCache) return;
      clearTimeout(slow);
      if (!busy) say("다른 기기와 함께 보는 중");
      take(s);
      later();
    }, fail);
    on(db.collection("orders"), s => {
      loaded = true;
      saved.clear();
      for (const d of s.docs) { const o = clean(d.id, d.data()); if (o) { saved.set(o.id, o); seen.add(o.id); } }
    });
    on(db.collection("gave"), s => { given.clear(); s.docs.forEach(d => given.add(d.id)); });
    on(db.doc("board/demo"), s => { demo = s.exists && s.data().on === true; });
    on(db.doc("board/route"), s => { if (s.exists && Array.isArray(s.data().names)) names = s.data().names; });
  }

  if (local && window.claude?.use) window.claude.use("db").then(ns => {
    if (!ns) { say("이 기기에서만 보입니다"); return; }
    db = ns;
    listen();
    mine.forEach(sendOrder);
    if (demoHere) write(() => db.doc("board/demo").set({ on: true }));
  }).catch(() => say("이 기기에서만 보입니다"));
}
