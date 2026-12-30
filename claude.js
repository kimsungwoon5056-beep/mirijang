// claude.js : 로그인 없는 웹에서만 씁니다. 아티팩트의 window.claude 자리를 채워 앱 파일을 고치지 않고 돌립니다.
// AI는 ai.json에 적힌 곳에 묻고, 목소리와 듣기는 브라우저 것을 씁니다. 기기 잇기(db)는 없습니다.
{
  // 화면은 고정 주소에 있고, AI 주소는 ai.json에 적습니다. 없으면 이 화면을 내보낸 노트북에 묻습니다.
  const where = fetch("ai.json?" + Date.now(), { cache: "no-store" }).then(r => (r.ok ? r.json() : null)).catch(() => null)
    .then(a => (a?.ask ? a : { ask: "ask", health: "health", name: "노트북에서 도는 Gemma 4" }));

  // 확정은 AI에게 맡기지 않습니다. 분명한 대답은 여기서 정하고, 분명하지 않으면 확정하지 않고 다시 읽어 드립니다.
  const YES = /^(?:응|엉|잉|이잉|네|예|그려|그려요|그래|그래요|그라제|그러제|그렇지|그럼|맞아|맞어|맞네|맞소|맞지|맞아요|맞어요|맞네요|맞습니다|좋아|좋아요|좋소|그렇게|그대로|이대로|해|해요|해줘|해줘요|해주쇼|해주소|해주세요|갖다줘|갖다주쇼|갖다주소|갖다주세요)+$/;
  const END = /^(?:응|잉|네|예|아니|아니요|아녀|인자|이제|더|다|그거면|그것만|그만|필요한거|필요한건|거|건|없어|없어요|없네|없소|없당게|없습니다|됐어|됐어요|됐네|됐소|되었어|끝|끝이여|돼)+$/;
  function settle(prompt) {
    const line = name => prompt.match(new RegExp(`^\\[${name}\\] (.*)$`, "gm"))?.at(-1).split("] ")[1].trim();
    const checking = line("현재 상태") === "확인하는 중", order = line("현재 주문");
    let word = "";
    try { word = (JSON.parse(prompt.trimEnd().split("\n").at(-1))["어르신"] ?? "").replace(/[\s.,!?~…]/g, ""); } catch { /* 어르신 말이 아님 */ }
    const quick = (say, next) => ({ say, changes: [], missing: [], unclear: [], next });
    if (checking && YES.test(word)) return { known: quick("네, 주문 잘 받았어요.", "confirm"), checking };
    if (checking && word.includes("얼마") && word.length <= 8) return { known: quick("다시 읽어 드릴게요.", "read_back"), checking };
    if (!checking && order && order !== "없음" && /없|됐|되었|끝|그만/.test(word) && END.test(word)) return { known: quick("주문 읽어 드릴게요.", "read_back"), checking };
    return { known: null, checking };
  }

  const sample = {
    async json(prompt, { signal } = {}) {
      const { known, checking } = settle(prompt);
      if (known) return known;
      const { ask } = await where, late = new AbortController(), off = { code: "offline", message: "AI와 연결이 끊겼습니다." };
      const stop = () => late.abort();
      signal?.addEventListener("abort", stop, { once: true });
      const once = async () => {
        const r = await fetch(ask, { method: "POST", headers: { "Content-Type": "text/plain" }, body: prompt, signal: late.signal });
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
  window.claude = { use: async name => ({ sample, downloads })[name] ?? null };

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
      textContent: "실제 이름, 주소, 전화번호는 말하지 마세요. 말로 통화하면 브라우저가 목소리를 글로 바꾸려고 외부 서버로 보낼 수 있습니다. 글자로만 통화할 수도 있습니다. 주문하는 말은 답을 받으려고 Google Gemini로 보내며, Google이 서비스 개선에 쓸 수 있습니다.",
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
