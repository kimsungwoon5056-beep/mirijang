// claude.js : 노트북 웹에서만 씁니다. 아티팩트의 window.claude 자리를 채워 앱 파일을 고치지 않고 돌립니다.
// AI는 노트북 모델에게 묻고, 목소리와 듣기는 브라우저 것을 씁니다. 기기 잇기(db)는 없습니다.
{
  // 화면은 고정 주소에 있고 AI는 노트북에 있습니다. ai.json에 적힌 노트북 주소로 묻습니다. 없으면 같은 주소로 묻습니다.
  let base = null;
  async function find(again) {
    if (base === null || again) {
      const a = await fetch("ai.json?" + Date.now(), { cache: "no-store" }).then(r => (r.ok ? r.json() : {})).catch(() => ({}));
      base = typeof a.url === "string" ? a.url + "/" : "";
    }
    return base;
  }
  const OFF = { code: "offline", message: "AI가 도는 노트북과 연결이 끊겼습니다." };
  const sample = {
    async json(prompt, { signal } = {}) {
      const post = async again => fetch(await find(again) + "ask", { method: "POST", headers: { "Content-Type": "text/plain" }, body: prompt, signal });
      let r = await post(false).catch(e => { if (signal?.aborted) throw e; return null; });
      if (!r || r.status >= 520) r = await post(true).catch(e => { if (signal?.aborted) throw e; throw OFF; }); // 노트북 주소가 바뀌었을 수 있어 한 번만 다시 찾습니다.
      const a = await r.json().catch(() => ({ error: OFF }));
      if (a?.error) throw a.error;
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
      textContent: "실제 이름, 주소, 전화번호는 말하지 마세요. 말로 통화하면 브라우저가 목소리를 글로 바꾸려고 외부 서버로 보낼 수 있습니다. 글자로만 통화할 수도 있습니다.",
    }));
    const now = Object.assign(document.createElement("p"), { id: "ai-now", className: "dim", textContent: "AI 연결을 확인하는 중입니다." });
    document.getElementById("panel-call").append(now);
    find().then(b => fetch(b + "health", { cache: "no-store" })).then(r => { if (!r.ok) throw 0; now.textContent = "AI 연결됨: 저희 노트북에서 도는 공개 모델 Gemma 4가 답합니다."; })
      .catch(() => { now.textContent = "지금은 AI 노트북과 연결되지 않습니다. 지도와 싣기 목록은 그대로 보실 수 있습니다."; });
  });
}
