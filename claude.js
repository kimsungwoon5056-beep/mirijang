// claude.js : 로그인 없는 웹에서만 씁니다. 아티팩트의 window.claude 자리를 채워 앱 파일을 고치지 않고 돌립니다.
// AI는 ai.json에 적힌 곳에 묻고, 목소리와 듣기는 브라우저 것을 씁니다. 기기 잇기(db)는 ai.json의 db 주소를 씁니다. 없으면 그 기기에서만 돕니다.
{
  // 화면은 고정 주소에 있고, AI 주소는 ai.json에 적습니다. 없으면 이 화면을 내보낸 노트북에 묻습니다.
  const where = fetch("ai.json?" + Date.now(), { cache: "no-store" }).then(r => (r.ok ? r.json() : null)).catch(() => null)
    .then(a => (a?.ask ? a : { ask: "ask", db: "db", health: "health", name: "노트북에서 도는 Gemma 4" }));

  // 확정은 AI에게 맡기지 않습니다. 분명한 대답은 여기서 정하고, 분명하지 않으면 확정하지 않고 다시 읽어 드립니다.
  const YES = /^(?:응|엉|잉|이잉|네|예|그려|그려요|그래|그래요|그라제|그러제|그렇지|그럼|맞아|맞어|맞네|맞소|맞지|맞아요|맞어요|맞네요|맞습니다|좋아|좋아요|좋소|그렇게|그대로|이대로|해|해요|해줘|해줘요|해주쇼|해주소|해주세요|갖다줘|갖다주쇼|갖다주소|갖다주세요)+$/;
  const END = /^(?:응|잉|네|예|아니|아니요|아녀|인자|이제|더|다|그거면|그것만|그만|필요한거|필요한건|거|건|없어|없어요|없네|없소|없당게|없습니다|됐어|됐어요|됐네|됐소|되었어|끝|끝이여|돼)+$/;
  const ALL = /^(?:그래서|그럼|그러면|합쳐서|합해서|다해서|모두|전부|총|다|합계가?|돈이|값이)*얼마(?:라고|라고요|여|요|야|예요|에요|이여|당가|나|지|죠|인가|인가요|인디|랬지|나돼|나돼요|나된가)?$/; // 합계를 물으실 때. "사과 얼마여"는 AI가 답합니다.
  // 전라도 낱말표. call.js의 지침은 그대로 두고, 웹에서만 품목표 뒤에 붙여 보냅니다.
  const WORDS = `[전라도 낱말 참고] 뜻을 알아듣는 데만 써. 되묻는 규칙은 그대로 지켜.
무시=무, 배차=배추, 물외=오이, 마눌=마늘, 시금추=시금치, 콩너물=콩나물, 하지감자=감자, 달갈·겨란=달걀, 멜치=멸치, 꼬칫가루=고춧가루, 꼬추장=고추장, 참지름=참기름, 괴기=고기, 한나=하나
짐=먹는 김일 수 있으니 김인지 되물어. 지름=식용유인지 참기름인지 되물어. 솔=부추(품목표에 없는 물건). 달고 구워 먹는 감자=고구마인지 되물어.
음성을 글로 바꾸다 "무시"가 "무엇이", "멋이", "옷이"로 적힐 때가 있어. 물건 이름 없이 "무엇이 두 개"처럼 들리면 무를 말씀하시는지 되물어.
`;
  function settle(prompt) {
    const line = name => prompt.match(new RegExp(`^\\[${name}\\] (.*)$`, "gm"))?.at(-1).split("] ")[1].trim();
    const checking = line("현재 상태") === "확인하는 중", order = line("현재 주문");
    let word = "";
    try { word = (JSON.parse(prompt.trimEnd().split("\n").at(-1))["어르신"] ?? "").replace(/[\s.,!?~…]/g, ""); } catch { /* 어르신 말이 아님 */ }
    const quick = (say, next) => ({ say, changes: [], missing: [], unclear: [], next });
    // 바로 앞에서 주문을 읽어 드렸을 때의 "응"만 확정입니다. 값을 알려 드린 뒤의 "응"은 다시 읽어 드립니다.
    const said = prompt.trimEnd().split("\n").filter(l => l.startsWith('{"상담원"')).at(-1) ?? "", heard = /합쳐서 .*맞으세요\?|주문이 맞으세요\?|주문 없이 마칠까요\?/.test(said);
    if (checking && heard && YES.test(word)) return { known: quick("네, 주문 잘 받았어요.", "confirm"), checking };
    if (checking && ALL.test(word)) return { known: quick("다시 읽어 드릴게요.", "read_back"), checking };
    if (!checking && order && order !== "없음" && /없|됐|되었|끝|그만/.test(word) && END.test(word)) return { known: quick("주문 읽어 드릴게요.", "read_back"), checking };
    return { known: null, checking, price: checking && word.includes("얼마") };
  }

  const sample = {
    async json(prompt, { signal } = {}) {
      const { known, checking, price } = settle(prompt);
      if (known) return known;
      const { ask } = await where, late = new AbortController(), off = { code: "offline", message: "AI와 연결이 끊겼습니다." };
      const stop = () => late.abort();
      signal?.addEventListener("abort", stop, { once: true });
      const once = async () => {
        const r = await fetch(ask, { method: "POST", headers: { "Content-Type": "text/plain" }, body: prompt.replace("\n[현재 상태]", () => `\n${WORDS}\n[현재 상태]`), signal: late.signal });
        const a = await r.json();
        if (a?.error) throw a.error;
        return a;
      };
      // 무료 AI는 가끔 답이 아주 늦습니다. 5초 안에 답이 없으면 한 번 더 묻고 먼저 온 답을 씁니다.
      let timer, first = once();
      const again = new Promise((ok, no) => { timer = setTimeout(() => once().then(ok, no), 5000); first.catch(no); });
      const a = await Promise.any([first, again]).catch(e => { throw signal?.aborted ? signal.reason : e.errors?.find(x => x?.code && typeof x.code === "string") ?? off; });
      clearTimeout(timer); signal?.removeEventListener("abort", stop); stop();
      if (checking && (a.next === "confirm" || a.changes?.length)) a.next = "read_back";
      if (price && !a.changes?.length && !a.missing?.length) a.next = "ask"; // 앱이 주문을 다시 읽느라 값을 빠뜨리지 않게
      return a;
    },
  };
  const downloads = {
    async save({ filename, data }) {
      const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(data), download: filename });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    },
  };

  // 기기 잇기: 휴대폰 울리기(ring.js)와 주문 함께 보기(share.js)가 씁니다. 노트북 서버는 새 소식이 있을 때까지 기다렸다 답하고,
  // Apps Script는 바로 답하므로 쉬었다가 다시 묻습니다. 전화할 때는 1초, 보기만 할 때는 4초입니다. 여럿이 열어도 AI 답이 막히지 않게 합니다. 화면이 가려져 있으면 쉽니다.
  let have = -1, all = {}, going = false;
  const subs = new Set();
  const tell = s => {
    const now = JSON.stringify(s.pick());
    if (now === s.last) return;
    s.last = now;
    try { s.take(s.make()); } catch (e) { console.warn("기기 잇기:", e); }
  };
  const news = n => { if (n.v > have) { have = n.v; all = n.docs; subs.forEach(tell); } };
  const rest = ms => new Promise(r => setTimeout(r, ms));
  async function follow() {
    going = true;
    for (;;) {
      try {
        const { db: place } = await where;
        if (place !== "db" && have >= 0) { await rest(document.body.matches(".as-phone,.ringing") ? 1000 : 4000); while (document.hidden) await rest(500); }
        const r = await fetch(`${place}?v=${have}`, { cache: "no-store", signal: AbortSignal.timeout(30000) });
        if (!r.ok) throw r.status;
        const n = await r.json();
        if (!n.docs) throw n;
        news(n);
      } catch { await rest(4000); }
    }
  }
  async function put(path, value) {
    let r, a;
    try {
      const { db: place } = await where; // Apps Script는 text/plain만 받을 수 있습니다.
      r = await fetch(place, { method: "POST", headers: { "Content-Type": place === "db" ? "application/json" : "text/plain" }, body: JSON.stringify({ path, value }) });
      a = await r.json();
    } catch { throw { code: "unavailable", message: "노트북과 연결이 끊겼습니다." }; }
    if (a.error) throw a.error;
    news(a);
  }
  const metadata = { fromCache: false };
  const one = path => ({ id: path.split("/").pop(), exists: path in all, data: () => structuredClone(all[path]), metadata });
  const under = name => Object.keys(all).filter(k => k.startsWith(name + "/")).sort();
  const listen = (take, pick, make) => {
    const s = { take, pick, make };
    subs.add(s);
    if (have >= 0) setTimeout(() => subs.has(s) && tell(s));
    if (!going) follow();
    return () => subs.delete(s);
  };
  const db = {
    doc: path => ({
      set: value => put(path, value),
      delete: () => put(path, null),
      onSnapshot: take => listen(take, () => all[path] ?? null, () => one(path)),
    }),
    collection: name => ({ onSnapshot: take => listen(take, () => under(name).map(k => [k, all[k]]), () => ({ docs: under(name).map(one), metadata })) }),
  };
  window.mirijangWeb = true; // ring.js가 "같은 계정으로"라는 안내를 뺍니다.
  window.claude = { use: async name => (name === "db" ? ((await where).db ? db : null) : ({ sample, downloads })[name] ?? null) };

  // call.js는 첫 번째 한국어 목소리로 읽습니다. 자연스러운 목소리가 앞에 오게 합니다.
  if (window.speechSynthesis) {
    const all = speechSynthesis.getVoices.bind(speechSynthesis);
    const rank = v => (/Google|Natural|Siri/i.test(v.name) ? 0 : /Yuna|유나/i.test(v.name) ? 1 : 2);
    speechSynthesis.getVoices = () => all().sort((a, b) => rank(a) - rank(b));
    all(); // 목소리 목록은 늦게 오므로 미리 부릅니다.
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("panel-call").append(Object.assign(document.createElement("p"), {
      className: "dim",
      textContent: "실제 이름, 주소, 전화번호는 말하지 마세요. 말로 통화하면 브라우저가 목소리를 글로 바꾸려고 외부 서버로 보낼 수 있습니다. 글자로만 통화할 수도 있습니다. 주문하는 말은 답을 받으려고 Google Gemini로 보내며, Google이 서비스 개선에 쓸 수 있습니다. 이 주소를 연 사람은 모두 같은 주문을 봅니다.",
    }));
    const now = Object.assign(document.createElement("p"), { id: "ai-now", className: "dim", textContent: "AI 연결을 확인하는 중입니다." });
    document.getElementById("panel-call").append(now);
    where.then(async a => {
      const h = await fetch(a.health, { cache: "no-store" }).then(r => r.json());
      if (!h.ok) throw 0;
      now.textContent = `AI 연결됨: ${a.name} 모델이 답합니다. 로그인하지 않아도 통화할 수 있습니다.`;
    }).catch(() => { now.textContent = "지금은 AI와 연결되지 않습니다. 지도와 싣기 목록은 그대로 보실 수 있습니다."; });
  });
}
