// list.js : 싣기 목록 (목록 담당)
// 바깥에 내놓는 것은 addOrder(order) 하나입니다. 확정한 주문만 더하고, 같은 id는 한 번만 받습니다.
// 품목표, 마을, 가격 계산(calcTotal)은 data.js 것을 그대로 씁니다.
// 그림 저장에는 아티팩트의 downloads 기능이 필요합니다. 없으면 버튼이 나오지 않습니다.
{
  const MOUNT_ID = "list";
  // no_order(통화는 했지만 주문 없음)는 README의 제안입니다. 아직 정하지 않았지만 들어와도 버리지 않습니다.
  const STATUS = ["confirmed", "no_answer", "no_order"];

  // 종류와 순서는 data.js의 group에 나오는 그대로입니다.
  const GROUPS = [...new Set(ITEMS.map(p => p.group))];
  // 물건 그림: 70가지를 하나씩 직접 그렸습니다. 같은 그림을 두 물건에 쓰지 않습니다. 칸은 48×48입니다.
  // 비슷한 물건은 모양이나 포장 글씨로 가릅니다. 예: 국거리는 돼지와 소 얼굴, 쌀과 찹쌀은 글씨
  // 색은 index.html의 변수를 섞어 만듭니다(아래 .sl-icon). S: 테두리 있는 모양, F: 테두리 없는 색, L: 선, O: 동그라미 길, T: 포장 글씨
  const S = (color, d) => `<path fill="var(--${color})" d="${d}"/>`;
  const F = (color, d) => `<path fill="var(--${color})" stroke="none" d="${d}"/>`;
  const L = (color, width, d) => `<path fill="none" stroke="var(--${color})" stroke-width="${width}" d="${d}"/>`;
  const O = (x, y, rx, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0z`;
  const T = (color, text, x, y, size) => `<text x="${x}" y="${y}" font-size="${size}" fill="var(--${color})" stroke="none" text-anchor="middle" font-weight="700">${text}</text>`;
  const R = (deg, body) => `<g transform="rotate(${deg} 24 24)">${body}</g>`;
  const dots = (color, r, ...at) => F(color, at.map(([x, y]) => O(x, y, r)).join(""));
  const bag = color => S(color, "M10 8h28l-2 5 3 27q0 4-4 4H13q-4 0-4-4l3-27z") + L("i", 1.5, "M12 13h24");
  const tub = color => S(color, "M7 17h34l-3 24q0 3-3 3H13q-3 0-3-3z") + S(color, "M5 10h38v8H5z");
  const cubes = (color, fat) => S(color, "M7 31l9-4 9 4v9l-9 4-9-4zM24 29l9-4 10 4v10l-10 5-9-5z") + L(fat, 2, "M8 32l8 3 8-3M16 35v8M25 30l8 4 9-4M33 34v9");
  const chili = color => S(color, "M31 11c6 3 7 10 2 18-5 7-14 13-26 14 9-7 13-12 15-20 1-6 4-12 9-12z");
  const ICONS = {
    대파: L("b", 1.5, "M20 42l-3 4M24 42v5M28 42l3 4") + S("G", "M21 24C15 17 12 11 11 3c6 4 10 11 12 19zM27 24c6-7 9-13 10-21-6 4-10 11-12 19z") + S("g", "M20 26V9l4-7 4 7v17z") + S("w", "M19 25h10v14q0 4-5 4t-5-4z") + L("q", 1.5, "M24 28v12") + L("r", 3, "M18 29h12"),
    양파: S("n", "M24 6c1 8 18 9 18 21 0 9-8 14-18 14S6 36 6 27C6 15 23 14 24 6z") + L("b", 1.8, "M24 13c-11 7-11 20-4 27M24 13c11 7 11 20 4 27M24 13v28") + L("b", 1.5, "M20 42l-2 3M24 42v4M28 42l2 3"),
    감자: S("n", "M12 14c8-8 21-6 27 3s5 21-8 23S5 38 5 28c0-6 3-10 7-14z") + dots("b", 1.7, [16, 21], [26, 16], [33, 25], [22, 30], [13, 30], [31, 34]),
    고구마: S("m", "M3 37C5 20 22 8 45 8c-2 18-17 33-33 34-4 0-8-1-9-5z") + S("y", O(13, 34, 7, 8)) + L("o", 1.5, O(13, 34, 3, 4)) + L("p", 1.5, "M25 20l5-3M30 27l4-3M36 16l3-2"),
    무: S("g", "M22 14C12 13 9 7 10 3c6 0 11 4 13 9 0-5 1-9 4-11 3 4 3 8 1 12 3-4 7-6 11-5 0 5-6 8-13 7z") + S("w", "M13 19c0-7 22-7 22 0 1 12-4 21-10 27h-2c-6-6-11-15-10-27z") + F("v", "M14 19c0-6 20-6 20 0v4q-10 4-20 0z") + L("q", 1.5, "M17 29h5M25 34h5"),
    배추: S("g", "M24 3c12 0 18 9 17 22-1 12-8 19-17 19S8 37 7 25C6 12 12 3 24 3z") + S("v", "M24 9c8 3 11 11 10 21-1 9-5 14-10 14s-9-5-10-14C13 20 16 12 24 9z") + S("w", "M24 21c4 5 5 11 4 16-1 5-2 7-4 7s-3-2-4-7c-1-5 0-11 4-16z") + L("G", 1.5, "M24 21V10M19 25l-3-7M29 25l3-7M12 28L9 18M36 28l3-10"),
    당근: S("g", "M22 15C13 13 11 8 12 3c5 1 9 4 11 8 0-5 1-8 3-10 3 4 3 7 1 11 3-4 6-5 10-4-1 5-5 7-11 7z") + S("o", "M13 17c4-4 18-4 22 0 1 11-5 23-11 30C18 40 12 28 13 17z") + L("m", 1.5, "M14 23h6M34 28h-6M18 34h5"),
    애호박: R(-40, S("v", "M4 17h29q9 0 9 8t-9 8H4q-5-8 0-16z") + S("G", "M42 22h5v6h-5z") + L("g", 1.8, "M8 22h24M12 28h20")) + S("k", O(35, 35, 10)) + L("g", 2, O(35, 35, 7.6)) + dots("n", 1.2, [32, 34], [38, 34], [35, 38]),
    오이: S("G", "M5 32c2-3 5-3 8-2 12 0 19-7 23-18 1-4 7-5 9-1 2 6-6 18-14 24-8 6-18 8-24 5-3-2-4-5-2-8z") + L("v", 1.5, "M15 35c12-2 19-8 24-18") + dots("v", 1.4, [13, 34], [22, 36], [25, 28], [31, 31], [33, 22], [40, 21]) + S("y", "M42 8l4-4 1 5z"),
    콩나물: L("i", 6.5, "M14 13c-6 9 6 15 0 31M25 11c-5 10 5 18 1 33M36 14c-5 9 5 14 0 29") + L("w", 3.2, "M14 13c-6 9 6 15 0 30.5M25 11c-5 10 5 18 1 32.5M36 14c-5 9 5 14 0 28.5") + S("y", O(16, 10, 6.5, 5) + O(27, 7, 6.5, 5) + O(38, 11, 6.5, 5)) + L("i", 1.3, "M11 10h9M22 7h9M33 11h9"),
    시금치: S("G", "M22 32C8 33 3 25 5 14c9 0 15 6 17 16zM26 32c14 1 19-7 17-18-9 0-15 6-17 16z") + S("g", "M24 33C13 24 14 9 24 3c10 6 11 21 0 30z") + L("v", 1.8, "M24 10v26M9 18l13 16M39 18L26 34") + S("p", "M20 33h8l-2 11h-4z"),
    마늘: S("w", "M22 4h4c0 8 17 12 17 25 0 9-8 14-19 14S5 38 5 29C5 16 22 12 22 4z") + L("d", 1.6, "M23 12c-10 9-11 21-5 30M25 12c10 9 11 21 5 30M24 12v31") + L("b", 1.5, "M20 44h8"),
    청양고추: chili("g") + S("G", "M29 12q4-3 8 2l-4 2q-3-2-6 0z") + L("G", 3, "M34 12q1-6 6-8") + L("v", 2, "M27 19c-1 7-4 12-9 17"),
    버섯: S("w", "M12 20l5 24h15l5-24h-7l-1 9-3-13h-6l-2 13-3-9z") + L("q", 1.5, "M22 32v9M27 32v9") + S("d", O(12, 17, 9, 6) + O(36, 18, 9, 6)) + S("d", O(24, 11, 12, 7)) + L("q", 1.5, "M17 9q6-3 11-1M7 16q3-2 6-2"),
    사과: S("r", "M24 14c7-5 19-2 19 11 0 11-8 20-14 20-3 0-3-1-5-1s-2 1-5 1C13 45 5 36 5 25 5 12 17 9 24 14z") + L("b", 3, "M24 15q0-7 4-11") + S("g", "M27 9q6-7 13-4-3 7-13 4z") + L("p", 2.5, "M11 26q0-7 5-9"),
    배: S("n", O(24, 28, 19, 17)) + L("b", 3, "M24 13q0-6 4-10") + F("b", "M18 13q6 4 12 0-6-3-12 0z") + dots("b", 1, [14, 24], [20, 31], [28, 22], [34, 29], [15, 34], [27, 37], [36, 22], [22, 21]),
    귤: S("o", O(19, 26, 16, 14)) + S("g", "M18 13q5-9 14-7-3 8-14 7z") + S("k", O(34, 33, 11.5)) + S("o", O(34, 33, 9)) + L("k", 1.5, "M34 24v18M25 33h18M28 27l12 12M40 27L28 39") + dots("y", 1.1, [11, 24], [15, 31], [20, 23]),
    바나나: S("y", "M33 5c10 14 5 32-13 38-6 2-13 0-15-4 12 0 21-9 21-30z") + S("y", "M29 6c1 14-7 26-23 27-3-1-3-4-1-6C16 25 22 18 24 7z") + S("b", "M23 3h10l1 6-10 1z") + L("b", 1.5, "M26 13c-1 8-5 13-11 17M34 14c4 10-1 20-12 25"),
    감: S("o", "M24 13c13-3 20 5 20 14 0 11-9 17-20 17S4 38 4 27c0-9 7-17 20-14z") + S("G", "M24 17c-4 5-10 5-14 1 3-1 5-3 6-6-2-1-2-3-1-5 4 0 7 1 9 4 2-3 5-4 9-4 1 2 1 4-1 5 1 3 3 5 6 6-4 4-10 4-14-1z") + L("b", 3, "M24 11V4") + L("y", 2.5, "M9 29q0 6 5 9"),
    두부: S("w", "M4 19l19-9 21 7-18 10z") + S("k", "M4 19l22 8v15L4 33z") + S("q", "M26 27l18-10v14L26 42z"),
    순두부: S("w", "M14 8h20q4 4 4 16t-4 16H14q-4-4-4-16t4-16z") + S("r", "M12 17h24v14H12z") + F("w", O(24, 24, 8, 4.5)) + L("i", 2.5, "M17 8q7 3 14 0M17 40q7-3 14 0") + S("q", "M18 7l-3-5h18l-3 5zM18 41l-3 5h18l-3-5z"),
    달걀: S("n", "M16 27c0-9 4-18 8-18s8 9 8 18z") + S("n", "M5 28c0-8 4-15 8-15s8 7 8 15z") + S("n", "M27 28c0-8 4-15 8-15s8 7 8 15z") + S("q", "M3 25q5 5 10 2 5 5 11 1 6 4 11-1 5 3 10-2l-3 17H6z") + L("d", 1.5, "M16 32l1 8M32 32l-1 8"),
    우유: S("w", "M11 19l6-11h14l6 11v25H11z") + S("a", "M15 3h18v6H15z") + F("t", "M12 28q6-5 12 0t12 0v15H12z") + L("i", 1.8, "M11 19h26M17 9l-1 10M31 9l1 10"),
    요구르트: S("n", "M6 11h14l-1 8q3 5 1 10t1 15H5q3-10 1-15t1-10zM28 11h14l-1 8q3 5 1 10t1 15H27q3-10 1-15t1-10z") + S("r", "M4 6h18v6H4zM26 6h18v6H26z") + F("w", "M7 32h12v6H7zM29 32h12v6H29z"),
    두유: S("k", "M10 13h28v31H10z") + S("n", "M10 13l5-6h28l-5 6z") + S("n", "M38 13l5-6v31l-5 6z") + L("t", 2.5, "M30 10V2h7") + S("y", O(19, 28, 6, 4.5) + O(28, 34, 6, 4.5)) + L("b", 1.5, "M17 27h4M26 33h4") + F("g", "M12 16h24v5H12z"),
    "돼지고기 국거리": cubes("p", "w") + S("p", "M10 3l7 4h8l7-4-1 9q2 12-10 12T11 12z") + S("w", O(21, 17, 5.5, 3.8)) + dots("i", 1.2, [19, 17], [23, 17]) + dots("i", 1.4, [16, 11], [26, 11]),
    "돼지고기 구이용": R(-14, [3, 18, 33].map(y => S("p", `M4 ${y}q10-4 20 0t20 0v11q-10 4-20 0t-20 0z`) + L("w", 2.6, `M6 ${y + 3.6}q9-3.4 18 0t18 0`) + L("r", 2.2, `M6 ${y + 7.6}q9-3.4 18 0t18 0`)).join("")),
    "소고기 국거리": cubes("r", "p") + S("w", "M12 9L4 7q1 6 8 7 0 11 9 11t9-11q7-1 8-7l-8 2-2-3H14z") + S("n", "M14 6q-5 0-5-5 6 0 8 5zM28 6q5 0 5-5-6 0-8 5z") + F("b", "M24 7h5l1 7q-6 1-6-7z") + S("p", O(21, 20, 6, 4)) + dots("i", 1.2, [19, 20], [23, 20]) + dots("i", 1.4, [16.5, 12.5], [25.5, 12.5]),
    닭고기: S("k", "M24 12c11 0 17 8 17 17s-8 14-17 14S7 38 7 29s6-17 17-17z") + S("k", "M13 40C3 38 4 26 11 21c6-1 9 5 7 10s-4 6-5 9zM35 40c10-2 9-14 2-19-6-1-9 5-7 10s4 6 5 9z") + S("w", "M11 22L5 11q-4-1-3-4t4-1q1-3 3-1t0 5l7 11zM37 22l6-11q4-1 3-4t-4-1q-1-3-3-1t0 5l-7 11z") + L("n", 2, "M24 17v14"),
    간고등어: [0, 21].map(y => S("w", `M3 ${13 + y}q8-9 20-9 9 0 14 7l8-6q-3 8 0 16l-8-6q-5 6-14 6-12 0-20-8z`) + F("t", `M5 ${12 + y}q8-7 18-7 8 0 13 7-6 3-13 1-9-3-18-1z`) + L("w", 1.3, `M16 ${7 + y}l2 4M22 ${6 + y}l2 5M28 ${7 + y}l2 4`) + dots("i", 1.4, [10, 14 + y])).join(""),
    동태: S("d", "M3 31q7-10 18-11 12-1 18 7l7-6q-3 9 0 17l-8-6q-7 8-18 7-12-1-17-8z") + F("w", "M6 32q8 1 14 1t16-2q-7 7-16 6-9-1-14-5z") + S("d", "M18 20l5-5 4 5zM29 21l5-3 2 6z") + dots("i", 1.5, [11, 28]) + L("t", 2, "M35 2v13M29.4 5.2l11.2 6.6M40.6 5.2L29.4 11.8"),
    오징어: S("p", "M24 2l12 12-4 2v12H16V16l-4-2z") + S("p", "M15 28h18v7H15z") + L("i", 5, "M17 35q-1 6-8 8M21 36q0 6-3 9M27 36q0 6 3 9M31 35q1 6 8 8") + L("p", 2.2, "M17 34q-1 7-7.5 9M21 35q0 7-2.7 9.4M27 35q0 7 2.7 9.4M31 34q1 7 7.5 9") + dots("i", 1.6, [20, 31], [28, 31]) + dots("m", 1.1, [21, 14], [27, 18], [22, 22]),
    멸치: [[6, 4], [0, 17], [7, 30]].map(([x, y]) => S("a", `M${x} ${y + 6}q8-6 17-5 8 0 12 5l6-4-1 9-5-4q-5 4-12 4-9 0-17-5z`) + L("t", 2, `M${x + 8} ${y + 4}q10-2 19 2`) + dots("i", 1.4, [x + 5, y + 6])).join(""),
    김: S("G", "M9 5h34v30H9z") + S("i", "M5 11h34v32H5z") + L("g", 1.5, "M10 17h8M23 16h11M9 23h13M27 24h8M11 30h7M22 31h12M9 37h11M25 38h9"),
    어묵: S("b", "M22 2h4v44h-4z") + L("i", 11, "M13 10h20q5 0 5 6t-5 6H15q-5 0-5 6t5 6h20") + L("n", 7.6, "M13 10h20q5 0 5 6t-5 6H15q-5 0-5 6t5 6h20") + L("o", 1.6, "M15 9h14M18 21h12M17 33h14"),
    간장: S("r", "M19 2h10v7H19z") + S("i", "M19 9h10l1 6q7 3 7 9v18q0 3-3 3H14q-3 0-3-3V24q0-6 7-9z") + S("w", "M12 25h24v13H12z") + T("i", "간장", 24, 35.3, 10.5),
    된장: tub("b") + S("w", "M12 23h24v14H12z") + T("i", "된장", 24, 34, 11),
    고추장: tub("r") + S("w", "M9 23h30l-2 14H11z") + T("r", "고추장", 24, 33.3, 8.6),
    소금: bag("w") + F("a", "M13 31q11-9 22 0l1 11H12z") + T("t", "소금", 24, 26, 12) + dots("w", 1.3, [18, 34], [24, 32], [30, 35], [21, 39], [27, 39]),
    설탕: bag("w") + T("r", "설탕", 24, 26, 12) + S("k", "M15 31h9v9h-9zM24 31h9v9h-9z"),
    식초: S("g", "M19 2h10v7H19z") + S("k", "M19 9h10v6q7 4 7 11v16q0 3-3 3H15q-3 0-3-3V26q0-7 7-11z") + S("w", "M13 26h22v12H13z") + T("G", "식초", 24, 35.5, 10),
    식용유: S("r", "M14 2h10v6H14z") + S("y", "M14 8h10q3 6 12 8 4 2 4 7v19q0 3-3 3H11q-3 0-3-3V19q0-5 6-11z") + S("w", "M28 21h7v11h-7z") + S("k", "M17 20q6 8 6 12a6 6 0 0 1-12 0q0-4 6-12z"),
    참기름: S("y", "M20 1h8v7h-8z") + S("b", "M21 8h6v8q6 3 6 10v17q0 2-2 2H17q-2 0-2-2V26q0-7 6-10z") + S("k", "M16 25h16v15H16z") + F("n", O(21, 30, 1.6, 2.4) + O(27, 30, 1.6, 2.4) + O(24, 35.5, 1.6, 2.4)),
    고춧가루: bag("w") + F("r", "M12 26q12-7 24 0l2 16H10z") + dots("o", 1.2, [16, 31], [22, 36], [31, 31], [34, 38], [15, 39], [27, 40]) + `<g transform="translate(14 13) scale(.44)">${chili("r")}${L("G", 5, "M33 12q1-6 6-8")}</g>`,
    쌀: S("k", "M8 9q16-4 32 0 4 18 0 34-16 3-32 0-4-16 0-34z") + L("r", 2.5, "M9 14q15-4 30 0M9 39q15 3 30 0") + T("i", "쌀", 24, 34, 20),
    찹쌀: bag("v") + S("w", O(24, 28, 12, 10.5)) + T("G", "찹쌀", 24, 31.7, 10),
    밀가루: S("w", "M10 10h28v34H10z") + S("n", "M10 4h28v7H10z") + L("o", 2.2, "M24 41V18") + S("y", "M24 24q-7 0-7-6 6 0 7 6zM24 24q7 0 7-6-6 0-7 6zM24 31q-7 0-7-6 6 0 7 6zM24 31q7 0 7-6-6 0-7 6zM24 38q-7 0-7-6 6 0 7 6zM24 38q7 0 7-6-6 0-7 6z"),
    국수: S("k", "M12 3h24l-5 21 5 21H12l5-21z") + L("n", 1.6, "M17 4l4 20-4 20M22 4l1 20-1 20M26 4l-1 20 1 20M31 4l-4 20 4 20") + S("t", "M15 19h18v10H15z"),
    라면: S("r", "M6 6l3 2 3-2 3 2 3-2 3 2 3-2 3 2 3-2 3 2 3-2 3 2 3-2v36l-3-2-3 2-3-2-3 2-3-2-3 2-3-2-3 2-3-2-3 2-3-2-3 2z") + S("y", "M11 14h26v20H11z") + L("b", 1.8, "M13 19q3-4 6 0t6 0 6 0 5 0M13 25q3-4 6 0t6 0 6 0 5 0M13 31q3-4 6 0t6 0 6 0 5 0"),
    즉석밥: S("w", "M6 21q-1-7 6-8 4-6 11-4 7-3 12 4 8 1 7 8z") + dots("q", 1.2, [15, 17], [22, 13], [29, 16], [35, 18], [21, 18]) + S("w", "M2 20h44v5H2z") + S("q", "M5 25h38l-5 16q-1 3-4 3H14q-3 0-4-3z") + S("r", "M14 27h20v14H14z") + T("w", "밥", 24, 38.5, 13),
    참치캔: S("a", "M4 17v19q0 7 20 7t20-7V17z") + S("q", O(24, 16, 20, 8)) + S("q", O(24, 15, 5, 2.5)) + S("t", "M11 34q8-7 17-2l6-4v9l-6-3q-9 5-17 0z") + dots("w", 1.2, [16, 33]),
    미역: S("G", "M20 45c-2-7-9-7-9-13s6-6 4-11-8-7-5-13 9-6 12-3 0 9 3 13 9 3 10 9-6 8-6 12 2 4 2 6z") + S("g", "M27 45c0-7 5-8 3-14s-7-7-6-13 6-6 7-10 7-6 10-1-3 8-2 13 5 7 3 13-8 6-8 12z") + L("v", 1.6, "M18 9c1 8 5 12 4 18s-2 10 0 16M36 10c-2 6-4 8-2 14s0 12-3 19"),
    떡국떡: [[15, 13], [33, 14], [24, 25], [13, 35], [34, 36]].map(([x, y]) => `<g transform="rotate(-28 ${x} ${y})">${S("q", O(x, y + 2, 11, 6.5))}${S("w", O(x, y, 11, 6.5))}</g>`).join(""),
    생수: S("t", "M19 2h10v6H19z") + S("a", "M19 8h10q0 5 5 8 2 2 2 5v21q0 3-3 3H15q-3 0-3-3V21q0-3 2-5 5-3 5-8z") + S("w", "M12 23h24v11H12z") + F("t", "M24 24q4 4 4 6a4 4 0 0 1-8 0q0-2 4-6z") + L("t", 1.4, "M15 38h18M15 41h18"),
    믹스커피: [[-16, -7], [0, 0], [16, 7]].map(([deg, x]) => `<g transform="rotate(${deg} 24 44) translate(${x} 0)">${S("y", "M18 4h12v40H18z")}${F("b", "M19 24h10v14H19z")}${L("i", 1.4, "M18 9h12")}</g>`).join(""),
    보리차: L("i", 1.8, "M24 15Q26 4 38 7") + S("y", "M33 4h11v9H33z") + S("w", "M12 20l6-7h12l6 7v24H12z") + F("n", "M14 30h20v12H14z") + L("b", 2, "M24 42V26M24 32l-5-4M24 32l5-4M24 38l-5-4M24 38l5-4"),
    식빵: S("o", "M11 44V24Q3 21 5 13 8 5 24 5t19 8q2 8-6 11v20z") + F("k", "M15 40V21q-7-2-6-7 3-5 15-5t15 5q1 5-6 7v19z"),
    카스텔라: S("b", "M4 18l17-9 23 7-17 10z") + S("y", "M4 18l23 8v15L4 32z") + S("o", "M27 26l17-10v14L27 41z") + F("b", "M5 18.500l22 7.800v4L5 22.500zM28 26l15-9v4L28 30z") + dots("n", 1.1, [10, 27], [16, 31], [22, 32], [13, 33]),
    사탕: S("y", "M14 24L3 14l1 10-2 8zM34 24l11-10-1 10 2 8z") + S("r", O(24, 24, 12)) + L("w", 3, "M17 18q8 4 5 16M25 13q8 8 5 21"),
    두루마리과자: [[4, 6], [-1, 20], [6, 33]].map(([x, y]) => S("n", `M${x + 7} ${y - 1}h30q4 5 0 12h-30z`) + L("b", 1.8, `M${x + 19} ${y - 1}l-5 12M${x + 27} ${y - 1}l-5 12M${x + 35} ${y - 1}l-5 12`) + S("k", O(x + 7, y + 5, 5, 6)) + L("b", 1.6, `M${x + 7} ${y + 5}q2-2 2 1t-4 0 2-4`)).join(""),
    두루마리휴지: S("w", "M7 15v22q0 6 13 7h22V21z") + S("w", O(20, 15, 14, 9)) + S("n", O(20, 15, 5, 3.2)) + L("q", 1.8, "M34 24v20M12 30v8") + L("d", 1.4, "M34 26v3M34 32v3M34 38v3"),
    물티슈: S("a", "M3 20h42v22q0 3-3 3H6q-3 0-3-3z") + S("w", "M14 22q0-8 5-12-1-4 3-8 4 5 9 4-2 5 2 8 2 4 0 8z") + S("t", "M10 22h28v9H10z") + F("w", O(24, 38, 2.500, 3) + O(16, 38, 1.8, 2.200) + O(32, 38, 1.8, 2.200)),
    주방세제: S("t", "M20 9V3h12v4h-6v4z") + S("t", "M17 10h12v6H17z") + S("y", "M16 16h14q6 4 6 11v14q0 4-4 4H14q-4 0-4-4V27q0-7 6-11z") + S("w", O(23, 32, 9)) + L("t", 1.6, O(23, 32, 5)) + S("w", O(39, 14, 4) + O(43, 23, 2.6)),
    세탁세제: S("w", "M12 3h12v8H12z") + `<path fill="var(--t)" fill-rule="evenodd" d="M10 11h22q11 2 11 12v18q0 4-4 4H9q-4 0-4-4V19q0-6 5-8zM31 17v8h7q0-7-7-8z"/>` + S("w", "M17 25l-6 4 2 5 3-1v8h13v-8l3 1 2-5-6-4q-5 4-11 0z"),
    비누: S("p", "M5 27q0-6 7-6h25q7 0 7 6v8q0 7-7 7H12q-7 0-7-7z") + S("w", O(24, 28, 13, 4.500)) + S("a", O(13, 11, 6) + O(26, 8, 4) + O(35, 13, 5)) + L("w", 1.6, "M10 10q1-3 4-3M33 12q1-2 3-2"),
    치약: R(-35, S("w", "M8 15l26 3v12L8 33z") + S("r", "M2 13h7v22H2z") + S("t", "M34 19h8v10h-8z") + F("r", "M12 21h20v2.500H12z") + F("t", "M12 25h20v2.500H12z")) + S("a", "M38 12q-2-5 3-8 5 1 5 6-3 4-8 2z"),
    칫솔: R(-45, S("t", "M-4 24h36q8 0 16-1 3 3 0 6-8 1-17 1H-4q-4-3 0-6z") + S("w", "M33 14h16v9H33z") + L("a", 2, "M37 15v7M41 15v7M45 15v7")),
    고무장갑: S("r", "M14 46V31L5 23q-2-4 2-5 3 0 8 5V7q0-3 3-3t3 3V4q0-3 3-3t3 3v3q0-3 3-3t3 3v4q0-3 3-3t3 3v20q0 5-3 8v7z") + L("i", 1.6, "M21 7v13M27 7v13M33 11v9") + F("p", "M15 38h20v3H15z"),
    건전지: [6, 26].map(x => S("q", `M${x + 5} 3h6v5h-6z`) + S("i", `M${x} 8h16v36H${x}z`) + F("y", `M${x + 1} 9h14v12H${x + 1}z`) + L("i", 2, `M${x + 5} 15h6M${x + 8} 12v6`)).join(""),
    쓰레기봉투: S("a", "M19 15C6 18 3 30 6 41q2 4 18 4t18-4c3-11 0-23-13-26z") + S("a", "M19 15L12 4l8 2 4-3 4 3 8-2-7 11z") + L("r", 3, "M18 15h12") + F("t", "M22 22h4v2h7v3H15v-3h7zM17 28h14l-2 12H19z") + L("w", 1.5, "M22 31l.5 6M26 31l-.5 6"),
  };

  const orders = new Map(); // id → order
  const loaded = new Map(); // 품목 → 실은 수량
  const open = new Set();   // 마을별 수량을 펼친 품목
  let byVillage = false, asking = false, downloads = null, note = "";

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const won = n => (Number.isFinite(n) ? n.toLocaleString("ko-KR") + "원" : "계산할 수 없음");
  const unit = name => findItem(name).unit;
  const groupOf = name => findItem(name).group;
  const icon = name => `<svg class="sl-icon" viewBox="0 0 48 48" aria-hidden="true">${ICONS[name] || S("n", "M6 14h36v28H6zM6 14l5-8h26l5 8M24 6v16")}</svg>`;
  const place = v => (VILLAGES.findIndex(x => x.name === v) + 1) || 99; // 방문 순서

  function addOrder(order) {
    if (!order || !order.id || !STATUS.includes(order.status)) {
      console.warn("싣기 목록: 모양이 약속과 달라 넣지 않았습니다.", order);
      return false;
    }
    if (orders.has(order.id)) return false;
    orders.set(order.id, structuredClone(order));
    note = "";
    render();
    return true;
  }

  // 시연 데이터: 시험 주문 30건의 정답. AI가 받은 주문이 아니라서 "시연 데이터"라고 표시합니다.
  function addTest() {
    const n = {};
    for (const t of TEST_ORDERS.filter(t => t.answer.length)) {
      n[t.village] = (n[t.village] || 0) + 1;
      addOrder({ id: `test-${t.no}`, village: t.village, person: `${n[t.village]}번 어르신`, status: "confirmed", items: t.answer, missing: [], unclear: [], test: true });
    }
  }

  // 품목별로 더해 종류 순서로, 같은 종류 안에서는 수량이 많은 순서로 돌려줍니다. 품목표와 맞지 않는 줄은 더하지 않고 bad에 담습니다.
  function sum(list) {
    const qty = new Map(), bad = [];
    for (const o of list) if (o.status === "confirmed") for (const l of o.items || []) {
      if (findItem(l.item) && Number.isInteger(l.qty) && l.qty > 0) qty.set(l.item, (qty.get(l.item) || 0) + l.qty);
      else bad.push([o, `${l.item} ${l.qty}`, "품목표와 맞지 않아 합계에서 뺌"]);
    }
    const lines = ITEMS.filter(p => qty.has(p.name)).map(p => ({ item: p.name, qty: qty.get(p.name) }))
      .sort((a, b) => GROUPS.indexOf(groupOf(a.item)) - GROUPS.indexOf(groupOf(b.item)) || b.qty - a.qty);
    return { lines, bad };
  }

  function data() {
    const all = [...orders.values()], { lines, bad } = sum(all);
    const villages = [...new Set(all.map(o => o.village))].sort((a, b) => place(a) - place(b))
      .map(name => ({ name, lines: sum(all.filter(o => o.village === name)).lines, count: all.filter(o => o.village === name && o.status === "confirmed").length }));
    const count = new Map();
    for (const t of all.flatMap(o => o.missing || [])) count.set(t, (count.get(t) || 0) + 1);
    const later = o => all.some(x => x.status !== "no_answer" && !x.test === !o.test && x.village === o.village && x.person === o.person);
    // 같은 분이 두 번 확정하면 둘 다 더합니다. 고친 것인지 더 시킨 것인지는 담당자가 정합니다. 시연 데이터와는 견주지 않습니다.
    const same = new Map();
    for (const o of all) if (o.status === "confirmed" && !o.test) { const k = JSON.stringify([o.village, o.person]); same.set(k, [...(same.get(k) || []), o]); }
    const twice = [...same.values()].filter(a => a.length > 1);
    const items = o => sum([o]).lines.map(l => `${l.item} ${l.qty}${unit(l.item)}`).join(", ");
    const todo = [
      ...twice.map(a => [a[0], `주문을 ${a.length}번 확정함`, `${a.map((o, i) => `${i + 1}번째: ${items(o)}`).join(" / ")}. 모두 합계에 들어 있습니다. 고친 주문인지 더 시킨 주문인지 확인해 주세요.`]),
      ...all.filter(o => o.status === "no_answer" && !later(o)).map(o => [o, "전화 안 받은 분", ""]),
      ...all.flatMap(o => (o.unclear || []).map(t => [o, `“${t}”`, "두 번 되물어도 모호했던 말"])),
      ...bad,
    ];
    return { all, lines, villages, todo, missing: [...count].sort((a, b) => b[1] - a[1]),
      orderCount: all.filter(o => o.status === "confirmed").length, testCount: all.filter(o => o.test).length };
  }

  function render() {
    const el = document.getElementById(MOUNT_ID);
    if (!el) return;
    const d = data(), focus = el.contains(document.activeElement) ? document.activeElement.id : "";
    el.classList.add("sl");
    el.innerHTML = `
      <div class="sl-top"><p>주문 <b>${d.orderCount}</b>건</p><p>물건 <b>${d.lines.length}</b>가지</p><p>합계 <b>${won(calcTotal(d.lines))}</b></p></div>
      <div class="sl-act">
        ${d.lines.length ? `<button id="sl-mode" aria-pressed="${byVillage}">마을별로 보기</button>` : ""}
        ${downloads && d.lines.length ? `<button id="sl-save">인쇄용으로 저장</button>` : ""}
        ${d.testCount ? "" : `<button id="sl-test">시연 데이터 불러오기</button>`}
      </div>
      <p class="sl-note" role="status">${esc(note)}</p>
      ${d.testCount ? `<p class="sl-istest"><b>시연 데이터</b> ${d.testCount}건이 들어 있습니다. 실제 주문이 아닙니다.</p>` : ""}
      ${d.lines.length ? `<section class="sl-money"><h3>마을별 금액</h3><div>${d.villages.filter(v => v.lines.length).map(v =>
        `<button id="sl-v${place(v.name)}" data-village="${place(v.name)}"><span>${esc(v.name)}</span><b>${won(calcTotal(v.lines))}</b><small>주문 ${v.count}건</small></button>`).join("")}</div></section>` : ""}
      ${!d.lines.length ? `<p class="sl-empty">아직 확정된 주문이 없습니다. 통화에서 주문을 확정하면 여기에 더해집니다.</p>` : byVillage ? villageView(d) : table(d)}
      ${d.todo.length ? `<section class="sl-todo"><h3>확인할 것</h3><ul>${d.todo.map(([o, what, why]) =>
        `<li><b>${esc(o.village)} ${esc(o.person)}</b> ${esc(what)}${why ? ` <small>${esc(why)}</small>` : ""}</li>`).join("")}</ul></section>` : ""}
      ${d.missing.length ? `<section class="sl-gone"><h3>없는 물건 요청</h3><ul>${d.missing.map(([t, n]) => `<li><b>${esc(t)}</b> ${n}번</li>`).join("")}</ul></section>` : ""}
      ${asking ? `<div class="sl-end sl-ask">주문을 모두 지울까요? <button id="sl-yes">모두 지우기</button><button id="sl-no">그대로 두기</button></div>`
        : d.all.length ? `<div class="sl-end"><button id="sl-reset">주문 모두 지우기</button></div>` : ""}`;
    if (focus) document.getElementById(focus)?.focus();
  }

  function row(d, l) {
    const i = ITEMS.findIndex(p => p.name === l.item), have = loaded.get(l.item) || 0, done = have >= l.qty, isOpen = open.has(l.item);
    const where = d.villages.flatMap(v => v.lines.filter(x => x.item === l.item).map(x => `<span>${esc(v.name)} <b>${x.qty}${esc(unit(l.item))}</b></span>`));
    return `<tr class="${done ? "done" : ""}"><td><button id="sl-o${i}" data-open="${esc(l.item)}" aria-expanded="${isOpen}">${icon(l.item)}<span>${esc(l.item)}</span></button>
      ${have && !done ? `<small>실은 뒤 ${l.qty - have}${esc(unit(l.item))} 늘어남</small>` : ""}</td>
      <td data-open="${esc(l.item)}">${l.qty}${esc(unit(l.item))}</td>
      <td><label><input type="checkbox" id="sl-c${i}" data-item="${esc(l.item)}" data-qty="${l.qty}" aria-label="${esc(l.item)} 실었음" ${done ? "checked" : ""}></label></td></tr>
      ${isOpen ? `<tr class="sl-where"><td colspan="3">${where.join("")}</td></tr>` : ""}`;
  }

  function table(d) {
    return `<table><thead><tr><th>물건</th><th>실을 수량</th><th>실었음</th></tr></thead>${GROUPS.map(g => {
      const lines = d.lines.filter(l => groupOf(l.item) === g), done = lines.filter(l => (loaded.get(l.item) || 0) >= l.qty).length;
      return lines.length ? `<tbody><tr class="sl-group"><th colspan="3" scope="rowgroup"><div><h3>${esc(g)}</h3><span>${lines.length}가지 중 ${done}가지 실음</span></div></th></tr>${lines.map(l => row(d, l)).join("")}</tbody>` : "";
    }).join("")}</table>`;
  }

  function villageView(d) {
    return `<div class="sl-villages">${d.villages.filter(v => v.lines.length).map(v => `<section id="sl-s${place(v.name)}"><h3><span>${esc(v.name)}</span><b>${won(calcTotal(v.lines))}</b></h3>${v.lines.map(l =>
      `<p><span>${icon(l.item)}${esc(l.item)}</span><b>${l.qty}${esc(unit(l.item))}</b><small>${won(calcTotal([l]))}</small></p>`).join("")}</section>`).join("")}</div>`;
  }

  // 마을별 목록을 A4 세로 한 장 그림으로 그립니다. 다 들어갈 때까지 글씨를 줄이고, 그래도 안 되면 null.
  function drawA4() {
    const W = 1240, H = 1754, M = 80, d = data();
    const canvas = Object.assign(document.createElement("canvas"), { width: W * 2, height: H * 2 });
    const c = canvas.getContext("2d");
    c.scale(2, 2);
    const font = (px, bold) => { c.font = `${bold ? "bold " : ""}${px}px "Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif`; };
    const wrap = (text, px, width) => {
      font(px);
      const out = [""];
      for (const word of text.split(" ")) {
        const next = out.at(-1) ? `${out.at(-1)} ${word}` : word;
        if (c.measureText(next).width <= width || !out.at(-1)) out[out.length - 1] = next; else out.push(word);
      }
      return out;
    };
    const extra = [
      ["확인할 것", d.todo.map(([o, what]) => `${o.village} ${o.person}: ${what}`).join(", ")],
      ["없는 물건 요청", d.missing.map(([t, n]) => `${t} ${n}번`).join(", ")],
    ].filter(x => x[1]);

    const paint = (px, cols, real) => {
      const row = px * 1.65, colW = (W - 2 * M) / cols;
      const text = (s, x, y, size, bold, align = "left") => { font(size, bold); c.textAlign = align; if (real) c.fillText(s, x, y); return c.measureText(s).width; };
      let y = M + 40, fits = true;
      c.fillStyle = "#10203c";
      text("마을별 싣기 목록", M, y, 44, true);
      text(`주문 ${d.orderCount}건, 물건 ${d.lines.length}가지, ${won(calcTotal(d.lines))}`, W - M, y, 24, false, "right");
      if (d.testCount) { y += 38; text(`시연 데이터 ${d.testCount}건 포함. 실제 주문이 아닙니다.`, M, y, 22, true); }
      for (const v of d.villages.filter(v => v.lines.length)) {
        y += px * 2.3;
        text(v.name, M, y, px * 1.3, true);
        if (real) c.fillRect(M, y + px * 0.45, W - 2 * M, 2);
        y += px * 0.6;
        const rows = Math.ceil(v.lines.length / cols);
        v.lines.forEach((l, i) => {
          const x = M + Math.floor(i / rows) * colW, ly = y + ((i % rows) + 1) * row;
          if (real) { c.strokeStyle = "#10203c"; c.lineWidth = 1.5; c.strokeRect(x, ly - px * 0.8, px * 0.85, px * 0.85); }
          const a = text(l.item, x + px * 1.3, ly, px), b = text(`${l.qty}${unit(l.item)}`, x + colW - px * 1.2, ly, px, true, "right");
          if (a + b + px * 2.8 > colW) fits = false;
        });
        y += rows * row;
      }
      for (const [title, body] of extra) {
        y += px * 2.2;
        text(title, M, y, px * 1.1, true);
        for (const line of wrap(body, px, W - 2 * M)) { y += row; text(line, M, y, px); }
      }
      return fits && y <= H - M;
    };
    for (let px = 32; px >= 14; px--) for (const cols of [2, 3, 4]) if (paint(px, cols, false)) {
      c.fillStyle = "#fff";
      c.fillRect(0, 0, W, H);
      paint(px, cols, true);
      return canvas;
    }
    return null;
  }

  async function save() {
    const canvas = drawA4();
    if (!canvas) { note = "물건이 너무 많아 한 장에 다 들어가지 않습니다."; return render(); }
    try {
      const blob = await new Promise(r => canvas.toBlob(r, "image/png"));
      await downloads.save({ filename: "마을별_싣기목록.png", data: blob });
      note = "그림으로 저장했습니다.";
    } catch (e) { note = `저장하지 못했습니다. (${e?.code || e?.message || "알 수 없는 까닭"})`; }
    render();
  }

  document.addEventListener("click", e => {
    const el = document.getElementById(MOUNT_ID);
    if (!el?.contains(e.target)) return;
    const name = e.target.closest("[data-open]")?.dataset.open;
    if (name) { open.has(name) ? open.delete(name) : open.add(name); return render(); }
    const village = e.target.closest("[data-village]")?.dataset.village; // 금액을 누르면 그 마을의 물건과 금액으로 갑니다
    if (village) { byVillage = true; render(); return document.getElementById(`sl-s${village}`)?.scrollIntoView({ block: "start" }); }
    switch (e.target.id) {
      case "sl-mode": byVillage = !byVillage; return render();
      case "sl-save": return save();
      case "sl-test": return addTest();
      case "sl-reset": asking = true; render(); return document.getElementById("sl-no").focus({ preventScroll: true });
      case "sl-no": asking = false; return render();
      case "sl-yes": orders.clear(); loaded.clear(); open.clear(); asking = byVillage = false; note = ""; return render();
    }
  });
  document.addEventListener("change", e => {
    const t = e.target;
    if (!t.matches?.(".sl input[data-item]")) return;
    t.checked ? loaded.set(t.dataset.item, Number(t.dataset.qty)) : loaded.delete(t.dataset.item);
    render();
  });

  document.head.appendChild(document.createElement("style")).textContent = `
  .sl{--b:var(--truck,#1550b5);--i:var(--ink,#10203c);--d:var(--dim,#52607a);--l:var(--line,#d5dce8);--y:var(--check,#ffd84d);background:#fff;color:var(--i);word-break:keep-all}
  .sl *{box-sizing:border-box;min-width:0}.sl h3,.sl p,.sl ul{margin:0;padding:0}.sl ul{list-style:none}.sl h3{font-size:24px}.sl small{font-size:16px;color:var(--d)}
  .sl button{min-height:48px;padding:0 18px;border:2px solid var(--b);border-radius:6px;background:#fff;color:var(--b);font:inherit;font-weight:700;cursor:pointer}
  .sl button[aria-pressed=true]{background:var(--b);color:#fff}
  .sl-top{display:flex;flex-wrap:wrap;gap:4px 40px;padding:18px 20px;background:var(--b);color:#fff}
  .sl-top b{font-size:clamp(32px,6vw,48px);line-height:1.15;font-variant-numeric:tabular-nums}
  .sl-act{display:flex;flex-wrap:wrap;gap:8px;padding:16px 0 8px}.sl-ask{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-weight:700}
  .sl-act:not(:has(button)){display:none}.sl-end{margin-top:32px;padding-top:20px;border-top:1px solid var(--l)}.sl .sl-end>#sl-reset,.sl .sl-end>#sl-yes{border-color:var(--red,#c92a22);color:var(--red,#c92a22)}
  .sl-note:empty{display:none}.sl-empty{padding:40px 0!important;color:var(--d)}
  .sl table{width:100%;border-collapse:collapse;margin-top:8px}
  .sl th{padding:8px 0;text-align:left;font-size:16px;color:var(--d);border-bottom:2px solid var(--i)}
  .sl th:nth-child(n+2),.sl td:nth-child(n+2){text-align:right;white-space:nowrap;padding-left:12px}
  .sl .sl-group th{padding:28px 0 8px;color:var(--i);white-space:normal}.sl-group div{display:flex;flex-wrap:wrap;gap:2px 14px;align-items:baseline}.sl-group span{font-size:18px;color:var(--d)}
  .sl td button>span:last-child{overflow-wrap:anywhere}
  .sl-icon{flex:none;width:1.6em;height:1.6em;margin-right:.35em;vertical-align:middle;overflow:visible;stroke:var(--i);stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round;
    --w:#fff;--t:var(--truck,#1550b5);--r:var(--red,#c92a22);--y:var(--yellow,#ffcf33);--q:var(--l);--a:color-mix(in srgb,var(--t) 32%,#fff);--k:color-mix(in srgb,var(--y) 24%,#fff);
    --g:color-mix(in oklch,var(--t) 45%,var(--y));--G:color-mix(in srgb,var(--g) 60%,var(--i));--v:color-mix(in srgb,var(--g) 45%,#fff);--o:color-mix(in oklch,var(--r) 38%,var(--y));
    --m:color-mix(in srgb,var(--r) 62%,var(--i));--b:color-mix(in srgb,var(--o) 48%,var(--i));--n:color-mix(in srgb,var(--o) 45%,#fff);--p:color-mix(in srgb,var(--r) 36%,#fff)}
  .sl td{border-bottom:1px solid var(--l);font-size:28px;font-weight:700;line-height:1.3}
  .sl td:nth-child(2){font-variant-numeric:tabular-nums;cursor:pointer}
  .sl td button{display:flex;align-items:center;width:100%;min-height:56px;padding:0 4px 0 0;border:0;color:var(--i);font-size:28px;text-align:left}
  .sl td button::after{content:"";flex:none;width:9px;height:9px;margin:0 0 6px 12px;border:solid var(--d);border-width:0 3px 3px 0;transform:rotate(45deg)}
  .sl td button[aria-expanded=true]::after{margin-bottom:0;transform:rotate(225deg)}
  .sl td small{display:block;padding-bottom:8px;font-weight:400}
  .sl td label{display:inline-grid;place-items:center;width:56px;height:56px;cursor:pointer}.sl td input{width:36px;height:36px;accent-color:var(--b)}
  .sl tr.done td:nth-child(-n+2),.sl tr.done td button{color:var(--d);text-decoration:line-through}
  .sl tr.sl-where td{padding:10px 0 14px;font-size:20px;font-weight:400;text-align:left;white-space:normal}.sl-where span{display:inline-block;margin-right:24px}
  .sl-villages{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:28px 36px;padding:16px 0}
  .sl-villages h3{padding-bottom:6px;border-bottom:2px solid var(--i)}
  .sl-villages h3{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:0 12px}.sl-villages h3 b{font-family:"IBM Plex Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif}.sl-villages h3 b,.sl-money b{font-variant-numeric:tabular-nums;white-space:nowrap}
  .sl-money{padding:12px 0 4px}.sl-money div{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;padding-top:8px}
  .sl .sl-money button{display:grid;gap:2px;padding:10px 12px;border:1px solid var(--l);color:var(--i);font-weight:400;text-align:left}.sl-money button span{font-size:18px}.sl-money button b{font-size:22px;color:var(--b)}
  .sl-villages p small{flex:none;width:5.2em;text-align:right;font-variant-numeric:tabular-nums}.sl-villages p>span{display:flex;align-items:center;flex:1}
  .sl-villages p{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--l);font-size:22px}.sl-villages p b{white-space:nowrap}
  .sl-todo{margin-top:28px;padding:18px 20px;background:var(--y)}.sl-todo small{color:var(--i)}.sl-gone{margin-top:28px}
  .sl-todo li,.sl-gone li{padding:6px 0;font-size:20px}
  @media(max-width:480px){.sl-money div{grid-template-columns:1fr;gap:0}.sl .sl-money button{grid-template-columns:1fr auto 7.6em;align-items:baseline;padding:8px 0;border-width:0 0 1px;border-radius:0}.sl-money button b{grid-area:1/3;text-align:right}.sl-money button small{grid-area:1/2}
    .sl td,.sl td button{font-size:24px}.sl td label{width:52px}.sl th:nth-child(n+2),.sl td:nth-child(n+2){padding-left:8px}.sl td button::after{margin-left:8px}}
  @media(max-width:360px){.sl-villages p{gap:8px;font-size:19px}.sl-villages p small{width:4.4em;font-size:15px}.sl td,.sl td button{font-size:21px}}`;

  window.addOrder = addOrder;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
  window.claude?.use?.("downloads").then(d => { downloads = d; render(); }).catch(() => {});
}
