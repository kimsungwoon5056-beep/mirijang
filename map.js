// map.js : 마을 노선 지도 (통화 담당). 장터 담당자가 도는 순서를 정하고, 마을마다 내릴 물건과 예상 매출을 봅니다.
// 확정한 주문만 셉니다. 위치와 도로는 map-data.js, 금액은 data.js의 calcTotal을 씁니다.
// 주문은 list.js의 addOrder가 받아들인 것을 같이 받아 적습니다. list.js 다음에 불러야 합니다.
{
  const NS = "http://www.w3.org/2000/svg";
  // 이름표 자리: [가로, 세로, 어느 쪽 끝에서 선이 나오는지]
  const TAG = { 상운: [12, 20], 쌍암: [590, 20], 사양: [500, 318], 입석: [12, 330], 지천: [494, 520] }, TW = 290, TH = 100;
  const gave = new Set(); // 드린 주문 id
  const root = document.getElementById("map"), orders = [];
  let pick = VILLAGES[0].name, view = "route";
  let route = VILLAGES.map(v => v.name);  // 도는 순서. 처음에는 시연용 순서
  const spare = new Map();                // 여분으로 실을 물건 → 수량

  const won = n => n.toLocaleString("ko-KR") + "원";
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(k => k != null && k !== false)); return n; };
  const svg = (tag, at = {}, ...kids) => { const n = document.createElementNS(NS, tag); for (const k in at) n.setAttribute(k, at[k]); n.append(...kids); return n; };
  const km = m => (m / 1000).toFixed(1) + "km";
  const length = names => names.slice(1).reduce((sum, n, i) => sum + MAP.meters[names[i]][n], 0);
  const amount = l => `${l.item} ${l.qty}${findItem(l.item).unit}`;

  // 이름표에는 들어가는 만큼만 적습니다.
  const brief = lines => {
    if (!lines.length) return "주문 없음";
    const two = lines.slice(0, 2).map(amount).join(", "), text = two.length <= 16 ? two : amount(lines[0]), n = text === two ? Math.min(2, lines.length) : 1;
    return lines.length > n ? `${text} 등` : text;
  };
  const stops = () => route.map((name, i) => {
    const v = VILLAGES.find(x => x.name === name);
    const list = orders.filter(o => o.village === v.name).sort((a, b) => a.test - b.test), m = new Map();
    for (const o of list) for (const l of o.items) m.set(l.item, (m.get(l.item) || 0) + l.qty);
    const lines = ITEMS.filter(p => m.has(p.name)).map(p => ({ item: p.name, qty: m.get(p.name) })).sort((a, b) => b.qty - a.qty);
    return { no: i + 1, name: v.name, hall: v.hall, address: v.address, list, lines, total: calcTotal(lines), done: list.length > 0 && list.every(o => gave.has(o.id)) };
  });
  const small = matchMedia("(max-width:600px)"); // 휴대폰에서는 지도 글씨를 크게, 이름만 적습니다.
  const choose = name => { pick = name; view = "stop"; draw(); };

  // 첫 마을은 그대로 두고 가장 짧은 순서를 찾습니다. 마을이 5곳이라 모든 순서를 다 재 봅니다.
  function shortest(start, rest) {
    if (!rest.length) return [start];
    return rest.map(n => [start, ...shortest(n, rest.filter(x => x !== n))]).reduce((a, b) => (length(b) < length(a) ? b : a));
  }
  // 바뀐 것을 share.js에 알립니다. share.js가 없으면 아무 일도 일어나지 않습니다.
  const tell = (kind, value) => window.dispatchEvent(new CustomEvent("mirijang-out", { detail: { kind, value } }));
  function move(i, by) {
    [route[i], route[i + by]] = [route[i + by], route[i]];
    tell("route", [...route]);
    draw();
  }

  function mapView(all) {
    const s = svg("svg", { viewBox: `0 0 ${MAP.w} ${MAP.h}`, class: "mp-map", role: "group", "aria-label": "마을 노선 지도" },
      svg("path", { d: MAP.water, class: "water", "fill-rule": "evenodd" }), svg("path", { d: MAP.small, class: "small" }), svg("path", { d: MAP.big, class: "big" }),
      ...["case", "route"].flatMap(c => legs().map(l => svg("path", { d: l.d, class: c }))));
    const t = svg("text", { x: 120, y: 700, class: "lake" }, "옥정호"); s.append(t);
    const pins = svg("g");
    for (const v of all) {
      const [px, y] = MAP.spots[v.name], [tx, ty] = TAG[v.name], on = v.name === pick;
      const x = px + (small.matches ? { 상운: -20, 쌍암: 22 }[v.name] ?? 0 : 0); // 휴대폰에서 가까운 두 마을 번호가 겹치지 않게
      const g = svg("g", { class: `stop${on ? " on" : ""}${v.done ? " done" : ""}`, tabindex: 0, role: "button", id: `mp-${v.no}`, "aria-pressed": on, "aria-label": `${v.no}번째 ${v.name}, 물건 ${v.lines.length}가지, ${won(v.total)}` },
        svg("path", { d: `M${x} ${y}L${tx < x ? tx + TW : tx} ${ty + TH / 2}`, class: "lead" }),
        svg("rect", { x: tx, y: ty, width: TW, height: TH, rx: 8 }),
        svg("text", { x: tx + 16, y: ty + 40, class: "name" }, `${v.no} ${v.name}`),
        svg("text", { x: tx + TW - 16, y: ty + 40, class: "sum" }, v.done ? "다 드림" : `물건 ${v.lines.length}가지`),
        svg("text", { x: tx + 16, y: ty + 80, class: "what" }, brief(v.lines)));
      g.addEventListener("click", () => choose(v.name));
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(v.name); } });
      if (small.matches) {
        g.replaceChildren(svg("circle", { cx: x, cy: y, r: 60, class: "touch" }));
        const left = v.name === "상운" || v.name === "입석";
        pins.append(svg("text", { x: x + (left ? -46 : 46), y: y + 14, class: `where${left ? " left" : ""}` }, v.name));
      }
      s.append(g);
      pins.append(svg("g", { class: `pin${on ? " on" : ""}` }, svg("circle", { cx: x, cy: y, r: small.matches ? 32 : on ? 21 : 17 }), svg("text", { x, y: y + (small.matches ? 13 : 7) }, String(v.no))));
    }
    s.append(pins);
    return s;
  }

  // 두 마을 사이 도로는 한쪽 방향만 있어서, 반대로 갈 때는 back으로 표시합니다.
  const legs = () => route.slice(1).map((to, i) => {
    const from = route[i], d = MAP.legs[`${from}-${to}`];
    return d ? { d, back: false } : { d: MAP.legs[`${to}-${from}`], back: true };
  });
  function arrows(s) { // 가는 방향
    const first = s.querySelector(".stop"), drawn = [];
    s.querySelectorAll(".route").forEach((p, i) => {
      const len = p.getTotalLength(), back = legs()[i].back;
      for (let d = len < 190 ? len / 2 : 95; d < len - 20; d += 190) {
        const a = p.getPointAtLength(d - 4), b = p.getPointAtLength(d + 4), deg = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + (back ? 180 : 0);
        if (drawn.some(q => Math.hypot(q.x - a.x, q.y - a.y) < 40)) continue; // 왔던 길을 되돌아갈 때 겹치지 않게
        drawn.push(a);
        s.insertBefore(svg("path", { d: "M-5 -6L4 0L-5 6", class: "arrow", transform: `translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${deg})` }), first);
      }
    });
  }

  function routeView(all) {
    const best = shortest(route[0], route.slice(1)), more = length(route) - length(best);
    const button = (id, text, label, off, onclick) => { const b = el("button", { id, disabled: off, onclick }, text); b.setAttribute("aria-label", label); return b; };
    return el("section", { className: "mp-route" },
      el("ol", {}, ...all.map((v, i) => el("li", {},
        i > 0 && el("p", { className: "leg" }, `${km(MAP.meters[route[i - 1]][v.name])} 이동`),
        el("div", {}, el("b", { className: "no" }, String(v.no)),
          el("button", { id: `mp-go-${v.name}`, className: "go", onclick: () => choose(v.name) }, el("b", {}, v.name), el("span", {}, v.done ? "다 드림" : `물건 ${v.lines.length}가지, ${won(v.total)}`)),
          button(`mp-up-${v.name}`, "▲", `${v.name} 먼저 가기`, i === 0, () => move(i, -1)),
          button(`mp-down-${v.name}`, "▼", `${v.name} 나중에 가기`, i === all.length - 1, () => move(i, 1)))))),
      el("p", { className: "mp-more" }, more > 0 ? el("b", {}, `가장 짧은 길보다 ${km(more)} 더 갑니다.`) : `${route[0]}에서 시작하는 가장 짧은 길입니다.`),
      more > 0 && el("button", { id: "mp-short", className: "main", onclick: () => { route = best; tell("route", [...route]); draw(); } }, `짧은 길로 바꾸기 (${km(length(best))})`),
      el("p", { className: "dim" }, "거리는 첫 마을에서 마지막 마을까지 도로를 따라 잰 것입니다."));
  }

  // 예상 매출 = 주문받은 돈 + 여분이 다 팔렸을 때의 돈. 판매 기록이 없으므로 얼마나 팔릴지는 짐작하지 않습니다.
  const spareLines = () => [...spare].map(([item, qty]) => ({ item, qty }));
  function salesView(all, ordered) {
    const add = calcTotal(spareLines());
    const wanted = ITEMS.map(p => ({ p, at: all.filter(v => v.lines.some(l => l.item === p.name)).length, qty: all.reduce((n, v) => n + (v.lines.find(l => l.item === p.name)?.qty ?? 0), 0) }))
      .filter(x => x.at > 1).sort((a, b) => b.at - a.at || b.qty - a.qty).slice(0, 5);
    const change = (item, by) => { const n = (spare.get(item) ?? 0) + by; n > 0 ? spare.set(item, n) : spare.delete(item); draw(); };
    const row = (p, why) => {
      const n = spare.get(p.name) ?? 0, i = ITEMS.indexOf(p);
      const button = (id, text, label, by, off) => { const b = el("button", { id, disabled: off, onclick: () => change(p.name, by) }, text); b.setAttribute("aria-label", label); return b; };
      return el("li", {}, el("div", {}, el("b", {}, p.name), el("span", {}, `${why}${why ? ", " : ""}${p.unit}당 ${won(p.price)}${p.surveyed ? "" : " (시연용 가격)"}`)),
        button(`mp-less-${i}`, "−", `${p.name} 여분 줄이기`, -1, n === 0), el("b", { className: "n" }, `${n}${p.unit}`), button(`mp-more-${i}`, "+", `${p.name} 여분 늘리기`, 1, false));
    };
    const others = [...spare.keys()].filter(n => !wanted.some(x => x.p.name === n)).map(findItem);
    const choice = el("select", { id: "mp-add", onchange: () => { if (choice.value) change(choice.value, 1); } }, el("option", { value: "" }, "물건 고르기"),
      ...ITEMS.filter(p => !spare.has(p.name) && !wanted.some(x => x.p === p)).map(p => el("option", { value: p.name }, p.name)));
    return el("section", { className: "mp-sales" },
      el("dl", {}, el("dt", {}, "주문받은 돈"), el("dd", {}, won(ordered)), el("dt", {}, "여분이 다 팔리면"), el("dd", {}, `+ ${won(add)}`), el("dt", { className: "sum" }, "모두 팔리면"), el("dd", { className: "sum" }, won(ordered + add))),
      el("p", { className: "dim" }, "지난 판매 기록이 없어 얼마나 팔릴지는 예측하지 않습니다. 가격은 마트 조사 가격이나 시연용 가격이며, 실제 이동장터 가격이 아닙니다."),
      el("h3", {}, "여분으로 더 실을 물건"),
      wanted.length > 0 ? el("p", {}, "여러 마을에서 주문한 물건입니다.") : el("p", {}, "여러 마을에서 주문한 물건이 생기면 여기에 추천합니다."),
      el("ul", { className: "spare" }, ...wanted.map(x => row(x.p, `마을 ${x.at}곳에서 주문`)), ...others.map(p => row(p, ""))),
      el("label", { className: "add" }, "다른 물건 더하기", choice),
      el("p", { className: "dim" }, "여분은 싣기 목록에 나오지 않습니다."));
  }

  function stopView(v, all) {
    const next = all[v.no], [lat, lng] = MAP.place[v.name];
    return el("section", { className: "mp-stop" },
      el("div", { className: "jump" }, ...all.map(x => {
        const b = el("button", { id: `mp-j-${x.name}`, onclick: () => choose(x.name) }, `${x.done ? "✓" : x.no} ${x.name}`);
        b.setAttribute("aria-label", `${x.no}번째 ${x.name}${x.done ? ", 다 드림" : ""}`); b.setAttribute("aria-pressed", x === v);
        return b;
      })),
      el("h2", {}, `${v.no}. ${v.name}`), el("p", { className: "dim" }, `${v.hall}, ${v.address}`),
      el("a", { className: "main", href: `https://map.kakao.com/link/to/${encodeURIComponent(v.hall)},${lat},${lng}`, target: "_blank", rel: "noopener" }, "길 안내 (카카오맵)"),
      el("p", { className: "money" }, `받을 돈 `, el("b", {}, won(v.total))),
      el("h3", {}, "내릴 물건"), v.lines.length ? el("ul", { className: "goods" }, ...v.lines.map(l => el("li", {}, l.item, el("b", {}, `${l.qty}${findItem(l.item).unit}`)))) : el("p", {}, "확정된 주문이 없습니다."),
      v.list.length > 0 && el("h3", {}, "어르신별"),
      el("ul", { className: "people" }, ...v.list.map(o => {
        const box = el("input", { type: "checkbox", id: `mp-c-${o.id}`, checked: gave.has(o.id), onchange: () => { box.checked ? gave.add(o.id) : gave.delete(o.id); tell("gave", { id: o.id, on: box.checked }); draw(); } });
        return el("li", { className: gave.has(o.id) ? "done" : "" }, el("div", {}, el("b", {}, o.person, !o.test && el("em", {}, "전화 주문")), el("span", {}, o.items.map(amount).join(", "))), el("b", { className: "won" }, won(calcTotal(o.items))), el("label", {}, box, "드렸음"));
      })),
      next && el("button", { id: "mp-next", className: "main", onclick: () => { choose(next.name); root.querySelector(".mp-views").scrollIntoView(); } }, `다음 마을 ${next.name}, ${km(MAP.meters[v.name][next.name])}`));
  }

  function viewPicker() {
    return el("div", { className: "mp-views" }, ...[["route", "노선 정하기"], ["stop", "마을별 물건"], ["sales", "예상 매출"]].map(([id, name]) => {
      const b = el("button", { id: `mp-v-${id}`, onclick: () => { view = id; draw(); } }, name);
      b.setAttribute("aria-pressed", view === id);
      return b;
    }));
  }

  function draw() {
    const id = root.contains(document.activeElement) ? document.activeElement.id : "", all = stops(), sum = all.reduce((n, v) => n + v.total, 0), s = mapView(all);
    root.dataset.view = view;
    root.replaceChildren(...[
      el("div", { className: "mp-top" }, el("p", {}, "마을 ", el("b", {}, `${all.length}곳`)), el("p", {}, "도는 길 ", el("b", {}, km(length(route)))), el("p", {}, "주문받은 돈 ", el("b", {}, won(sum))), spare.size > 0 && el("p", {}, "모두 팔리면 ", el("b", {}, won(sum + calcTotal(spareLines()))))),
      el("p", { className: "mp-note" }, "시연용 노선입니다. 마을 위치와 도로는 실제이고, 처음 순서는 가상입니다.", orders.some(o => o.test) && el("b", {}, " 시연 데이터가 들어 있습니다.")),
      !orders.length && el("p", { className: "mp-empty" }, "아직 확정된 주문이 없습니다. 어르신 전화 체험에서 주문을 확정하면 지도에 나타납니다.", el("button", { id: "mp-test", onclick: () => document.getElementById("sl-test")?.click() }, "시연 데이터 불러오기")),
      el("div", { className: "mp-body" }, viewPicker(), el("div", { className: "mp-area" }, s, el("p", { className: "dim" }, "지도: © OpenStreetMap 기여자 (openstreetmap.org/copyright)")), el("div", { className: "mp-side" }, view === "route" ? routeView(all) : view === "sales" ? salesView(all, sum) : stopView(all.find(v => v.name === pick), all))),
    ].filter(Boolean));
    arrows(s);
    if (id) document.getElementById(id)?.focus({ preventScroll: true });
  }

  const keep = o => { if (o.status === "confirmed" && !orders.some(x => x.id === o.id)) orders.push(structuredClone(o)); };

  // 통화가 끝나면 목록이 받은 주문을 지도에도 더하고, 그 마을을 펼쳐 둡니다.
  const add = window.addOrder;
  if (add) window.addOrder = (order, quiet) => { // quiet: 다른 기기에서 온 주문이라 보던 화면을 바꾸지 않습니다.
    const ok = add(order);
    if (ok && order.status === "confirmed") { keep(order); quiet ? draw() : choose(order.village); }
    return ok;
  };

  // "시연 데이터 불러오기"와 "모두 지우기"는 list.js 안에서만 일어나므로 같은 버튼을 보고 따라 합니다.
  document.addEventListener("click", e => {
    if (e.target.id === "sl-test") {
      const n = {};
      for (const t of TEST_ORDERS.filter(t => t.answer.length)) {
        n[t.village] = (n[t.village] || 0) + 1;
        keep({ id: `test-${t.no}`, village: t.village, person: `${n[t.village]}번 어르신`, status: "confirmed", items: t.answer, test: true });
      }
    } else if (e.target.id === "sl-yes") { orders.length = 0; gave.clear(); spare.clear(); } else return;
    draw();
  });

  // 다른 기기에서 바뀐 노선과 "드렸음"
  window.addEventListener("mirijang-in", ({ detail: { kind, value } }) => {
    if (kind === "route" && value.length === route.length && route.every(n => value.includes(n))) route = [...value];
    if (kind === "gave") { gave.clear(); value.forEach(id => gave.add(id)); }
    draw();
  });

  small.addEventListener("change", draw);
  draw();
}
