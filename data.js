// data.js : 두 사람이 같이 쓰는 자료와 가격 계산. 고치기 전에 서로 말하기.
// data/ 폴더의 CSV를 옮긴 것입니다. 가격 계산은 이 파일의 calcTotal 한 곳에만 둡니다.

// 품목표 70종. surveyed: true = 조사한 가격, false = 시연용으로 지어낸 가격
const ITEMS = [
  {"name": "대파", "unit": "단", "size": "1단(500~800g)", "price": 2590, "group": "채소", "surveyed": true},
  {"name": "양파", "unit": "망", "size": "1망(1.5kg)", "price": 3500, "group": "채소", "surveyed": true},
  {"name": "감자", "unit": "봉", "size": "1봉(1kg)", "price": 3990, "group": "채소", "surveyed": true},
  {"name": "고구마", "unit": "봉", "size": "1봉(1kg)", "price": 7670, "group": "채소", "surveyed": true},
  {"name": "무", "unit": "개", "size": "1개(1.5kg)", "price": 2500, "group": "채소", "surveyed": true},
  {"name": "배추", "unit": "포기", "size": "1포기(1.5~2kg)", "price": 4000, "group": "채소", "surveyed": true},
  {"name": "당근", "unit": "봉", "size": "1봉(500g)", "price": 2620, "group": "채소", "surveyed": true},
  {"name": "애호박", "unit": "개", "size": "1개", "price": 1680, "group": "채소", "surveyed": true},
  {"name": "오이", "unit": "봉", "size": "", "price": 3500, "group": "채소", "surveyed": false},
  {"name": "콩나물", "unit": "봉", "size": "1봉(380g)", "price": 1740, "group": "채소", "surveyed": true},
  {"name": "시금치", "unit": "단", "size": "1단(250~400g)", "price": 3980, "group": "채소", "surveyed": true},
  {"name": "마늘", "unit": "봉", "size": "1봉(깐마늘 200g)", "price": 3360, "group": "채소", "surveyed": true},
  {"name": "청양고추", "unit": "봉", "size": "", "price": 2500, "group": "채소", "surveyed": false},
  {"name": "버섯", "unit": "팩", "size": "1팩(느타리 200g)", "price": 3980, "group": "채소", "surveyed": true},
  {"name": "사과", "unit": "봉", "size": "", "price": 10000, "group": "과일", "surveyed": false},
  {"name": "배", "unit": "봉", "size": "", "price": 10000, "group": "과일", "surveyed": false},
  {"name": "귤", "unit": "봉", "size": "", "price": 8000, "group": "과일", "surveyed": false},
  {"name": "바나나", "unit": "송이", "size": "", "price": 5000, "group": "과일", "surveyed": false},
  {"name": "감", "unit": "봉", "size": "", "price": 8000, "group": "과일", "surveyed": false},
  {"name": "두부", "unit": "모", "size": "1모(300g)", "price": 1680, "group": "두부·달걀·유제품", "surveyed": true},
  {"name": "순두부", "unit": "봉", "size": "", "price": 2000, "group": "두부·달걀·유제품", "surveyed": false},
  {"name": "달걀", "unit": "판", "size": "", "price": 8000, "group": "두부·달걀·유제품", "surveyed": false},
  {"name": "우유", "unit": "팩", "size": "1팩(1L)", "price": 2970, "group": "두부·달걀·유제품", "surveyed": true},
  {"name": "요구르트", "unit": "묶음", "size": "1묶음(5개)", "price": 2480, "group": "두부·달걀·유제품", "surveyed": true},
  {"name": "두유", "unit": "상자", "size": "1상자(16팩)", "price": 15200, "group": "두부·달걀·유제품", "surveyed": true},
  {"name": "돼지고기 국거리", "unit": "팩", "size": "", "price": 8000, "group": "고기·생선", "surveyed": false},
  {"name": "돼지고기 구이용", "unit": "팩", "size": "1팩(삼겹살 500g)", "price": 16500, "group": "고기·생선", "surveyed": true},
  {"name": "소고기 국거리", "unit": "팩", "size": "", "price": 10000, "group": "고기·생선", "surveyed": false},
  {"name": "닭고기", "unit": "마리", "size": "", "price": 8000, "group": "고기·생선", "surveyed": false},
  {"name": "간고등어", "unit": "손", "size": "", "price": 8000, "group": "고기·생선", "surveyed": false},
  {"name": "동태", "unit": "마리", "size": "", "price": 5000, "group": "고기·생선", "surveyed": false},
  {"name": "오징어", "unit": "마리", "size": "1마리(냉동 200~300g)", "price": 3930, "group": "고기·생선", "surveyed": true},
  {"name": "멸치", "unit": "봉", "size": "", "price": 8000, "group": "고기·생선", "surveyed": false},
  {"name": "김", "unit": "묶음", "size": "1묶음(도시락김 12봉)", "price": 7480, "group": "고기·생선", "surveyed": true},
  {"name": "어묵", "unit": "봉", "size": "1봉(300g)", "price": 2980, "group": "고기·생선", "surveyed": true},
  {"name": "간장", "unit": "병", "size": "1병(860ml)", "price": 7200, "group": "양념·기름", "surveyed": true},
  {"name": "된장", "unit": "통", "size": "1통(1kg)", "price": 10670, "group": "양념·기름", "surveyed": true},
  {"name": "고추장", "unit": "통", "size": "1통(1kg)", "price": 22660, "group": "양념·기름", "surveyed": true},
  {"name": "소금", "unit": "봉", "size": "1봉(1kg)", "price": 2800, "group": "양념·기름", "surveyed": true},
  {"name": "설탕", "unit": "봉", "size": "1봉(1kg)", "price": 2280, "group": "양념·기름", "surveyed": true},
  {"name": "식초", "unit": "병", "size": "1병(900ml)", "price": 3780, "group": "양념·기름", "surveyed": true},
  {"name": "식용유", "unit": "병", "size": "1병(900ml)", "price": 5080, "group": "양념·기름", "surveyed": true},
  {"name": "참기름", "unit": "병", "size": "1병(320ml)", "price": 12980, "group": "양념·기름", "surveyed": true},
  {"name": "고춧가루", "unit": "봉", "size": "1봉(200g)", "price": 15380, "group": "양념·기름", "surveyed": true},
  {"name": "쌀", "unit": "포대", "size": "1포대(10kg)", "price": 45480, "group": "쌀·면·간편식", "surveyed": true},
  {"name": "찹쌀", "unit": "봉", "size": "", "price": 12000, "group": "쌀·면·간편식", "surveyed": false},
  {"name": "밀가루", "unit": "봉", "size": "1봉(1kg)", "price": 1710, "group": "쌀·면·간편식", "surveyed": true},
  {"name": "국수", "unit": "봉", "size": "1봉(900g)", "price": 4480, "group": "쌀·면·간편식", "surveyed": true},
  {"name": "라면", "unit": "묶음", "size": "1묶음(5개)", "price": 4150, "group": "쌀·면·간편식", "surveyed": true},
  {"name": "즉석밥", "unit": "묶음", "size": "1묶음(3개)", "price": 5800, "group": "쌀·면·간편식", "surveyed": true},
  {"name": "참치캔", "unit": "묶음", "size": "1묶음(4캔)", "price": 10280, "group": "쌀·면·간편식", "surveyed": true},
  {"name": "미역", "unit": "봉", "size": "1봉(100g)", "price": 4990, "group": "쌀·면·간편식", "surveyed": true},
  {"name": "떡국떡", "unit": "봉", "size": "", "price": 5000, "group": "쌀·면·간편식", "surveyed": false},
  {"name": "생수", "unit": "묶음", "size": "1묶음(2L 6병)", "price": 7140, "group": "간식·음료", "surveyed": true},
  {"name": "믹스커피", "unit": "상자", "size": "1상자(200개)", "price": 38100, "group": "간식·음료", "surveyed": true},
  {"name": "보리차", "unit": "상자", "size": "", "price": 6000, "group": "간식·음료", "surveyed": false},
  {"name": "식빵", "unit": "봉", "size": "1봉(420g)", "price": 3980, "group": "간식·음료", "surveyed": true},
  {"name": "카스텔라", "unit": "봉", "size": "", "price": 4000, "group": "간식·음료", "surveyed": false},
  {"name": "사탕", "unit": "봉", "size": "", "price": 4000, "group": "간식·음료", "surveyed": false},
  {"name": "두루마리과자", "unit": "봉", "size": "", "price": 5000, "group": "간식·음료", "surveyed": false},
  {"name": "두루마리휴지", "unit": "묶음", "size": "1묶음(30롤)", "price": 24400, "group": "생활용품", "surveyed": true},
  {"name": "물티슈", "unit": "팩", "size": "1팩(60매)", "price": 3050, "group": "생활용품", "surveyed": true},
  {"name": "주방세제", "unit": "통", "size": "1통(490ml)", "price": 5900, "group": "생활용품", "surveyed": true},
  {"name": "세탁세제", "unit": "통", "size": "1통(3kg)", "price": 12700, "group": "생활용품", "surveyed": true},
  {"name": "비누", "unit": "묶음", "size": "1묶음(4개)", "price": 5980, "group": "생활용품", "surveyed": true},
  {"name": "치약", "unit": "개", "size": "1개(120g)", "price": 2700, "group": "생활용품", "surveyed": true},
  {"name": "칫솔", "unit": "묶음", "size": "1묶음(4개)", "price": 12340, "group": "생활용품", "surveyed": true},
  {"name": "고무장갑", "unit": "켤레", "size": "", "price": 3000, "group": "생활용품", "surveyed": false},
  {"name": "건전지", "unit": "묶음", "size": "1묶음(AA 4개)", "price": 8200, "group": "생활용품", "surveyed": true},
  {"name": "쓰레기봉투", "unit": "묶음", "size": "", "price": 3000, "group": "생활용품", "surveyed": false},
];

// 시연 마을 5곳. 주문의 village에는 name을 그대로 씁니다.
const VILLAGES = [
  {"name": "지천", "hall": "지천경로당", "city": "임실군", "town": "운암면", "address": "임실군 운암면 지천길 373"},
  {"name": "사양", "hall": "사양경로당", "city": "임실군", "town": "운암면", "address": "임실군 운암면 사양내길 183"},
  {"name": "쌍암", "hall": "쌍암경로당", "city": "임실군", "town": "운암면", "address": "임실군 운암면 쌍암길 19"},
  {"name": "상운", "hall": "상운경로당", "city": "임실군", "town": "운암면", "address": "임실군 운암면 임운로 1869"},
  {"name": "입석", "hall": "입석경로당", "city": "임실군", "town": "운암면", "address": "임실군 운암면 입석2길 36"},
];

// 시험 주문 40건. say = 어르신 말, reply = AI가 되물으면 할 답.
// answer와 total은 정답이므로 AI에게 보내지 않습니다. 말은 모두 지어낸 것입니다.
const TEST_ORDERS = [
  {"no": 1, "village": "지천", "kind": "바로 주문", "say": "두부 두 모허고 대파 한 단 갖다줘.", "reply": "", "answer": [{"item": "두부", "qty": 2}, {"item": "대파", "qty": 1}], "total": 5950},
  {"no": 2, "village": "사양", "kind": "바로 주문", "say": "달걀 한 판만 주쇼.", "reply": "", "answer": [{"item": "달걀", "qty": 1}], "total": 8000},
  {"no": 3, "village": "쌍암", "kind": "되묻기", "say": "간고등어 하나 있으면 줘.", "reply": "한 손이요, 두 마리 묶은 거.", "answer": [{"item": "간고등어", "qty": 1}], "total": 8000},
  {"no": 4, "village": "상운", "kind": "바로 주문", "say": "쌀 한 포대허고 소금 한 봉 부탁혀.", "reply": "", "answer": [{"item": "쌀", "qty": 1}, {"item": "소금", "qty": 1}], "total": 48280},
  {"no": 5, "village": "입석", "kind": "바로 주문", "say": "두부 두 모, 아니 하나만 혀.", "reply": "", "answer": [{"item": "두부", "qty": 1}], "total": 1680},
  {"no": 6, "village": "지천", "kind": "바로 주문", "say": "라면 두 묶음이랑 즉석밥 한 묶음.", "reply": "", "answer": [{"item": "라면", "qty": 2}, {"item": "즉석밥", "qty": 1}], "total": 14100},
  {"no": 7, "village": "사양", "kind": "되묻기", "say": "무시 두 개 갖다주쇼.", "reply": "무 두 개 맞어.", "answer": [{"item": "무", "qty": 2}], "total": 5000},
  {"no": 8, "village": "쌍암", "kind": "바로 주문", "say": "거시기, 국 끓일 돼지고기 두 팩.", "reply": "", "answer": [{"item": "돼지고기 국거리", "qty": 2}], "total": 16000},
  {"no": 9, "village": "상운", "kind": "되묻기", "say": "고기 한 팩만 갖다줘.", "reply": "소고기로, 국 끓일라고.", "answer": [{"item": "소고기 국거리", "qty": 1}], "total": 10000},
  {"no": 10, "village": "입석", "kind": "바로 주문", "say": "우유 세 팩, 식빵 하나.", "reply": "", "answer": [{"item": "우유", "qty": 3}, {"item": "식빵", "qty": 1}], "total": 12890},
  {"no": 11, "village": "지천", "kind": "바로 주문", "say": "사과 한 봉허고 배도 한 봉. 아, 배는 빼.", "reply": "", "answer": [{"item": "사과", "qty": 1}], "total": 10000},
  {"no": 12, "village": "사양", "kind": "바로 주문", "say": "간장 한 병, 식초 한 병, 식용유 한 병.", "reply": "", "answer": [{"item": "간장", "qty": 1}, {"item": "식초", "qty": 1}, {"item": "식용유", "qty": 1}], "total": 16060},
  {"no": 13, "village": "쌍암", "kind": "바로 주문", "say": "휴지 떨어졌어. 한 묶음 줘.", "reply": "", "answer": [{"item": "두루마리휴지", "qty": 1}], "total": 24400},
  {"no": 14, "village": "상운", "kind": "바로 주문", "say": "커피 한 상자 갖다줘, 타 먹는 놈으로.", "reply": "", "answer": [{"item": "믹스커피", "qty": 1}], "total": 38100},
  {"no": 15, "village": "입석", "kind": "되묻기", "say": "콩나물 좀 줘.", "reply": "두 봉.", "answer": [{"item": "콩나물", "qty": 2}], "total": 3480},
  {"no": 16, "village": "지천", "kind": "바로 주문", "say": "된장 하나 고추장 하나.", "reply": "", "answer": [{"item": "된장", "qty": 1}, {"item": "고추장", "qty": 1}], "total": 33330},
  {"no": 17, "village": "사양", "kind": "되묻기", "say": "물 두 묶음만 부탁허네.", "reply": "응, 마시는 생수.", "answer": [{"item": "생수", "qty": 2}], "total": 14280},
  {"no": 18, "village": "쌍암", "kind": "바로 주문", "say": "달걀 두 판. 아니 많네, 한 판만.", "reply": "", "answer": [{"item": "달걀", "qty": 1}], "total": 8000},
  {"no": 19, "village": "상운", "kind": "바로 주문", "say": "동태 두 마리허고 무 하나.", "reply": "", "answer": [{"item": "동태", "qty": 2}, {"item": "무", "qty": 1}], "total": 12500},
  {"no": 20, "village": "입석", "kind": "바로 주문", "say": "귤 한 봉, 바나나 한 송이, 카스텔라 두 봉.", "reply": "", "answer": [{"item": "귤", "qty": 1}, {"item": "바나나", "qty": 1}, {"item": "카스텔라", "qty": 2}], "total": 21000},
  {"no": 21, "village": "지천", "kind": "되묻기", "say": "세제 하나 줘.", "reply": "빨래허는 거.", "answer": [{"item": "세탁세제", "qty": 1}], "total": 12700},
  {"no": 22, "village": "사양", "kind": "바로 주문", "say": "참기름 한 병이랑 깨끗헌 고춧가루 한 봉.", "reply": "", "answer": [{"item": "참기름", "qty": 1}, {"item": "고춧가루", "qty": 1}], "total": 28360},
  {"no": 23, "village": "쌍암", "kind": "바로 주문", "say": "떡국떡 두 봉, 소고기 국거리 한 팩.", "reply": "", "answer": [{"item": "떡국떡", "qty": 2}, {"item": "소고기 국거리", "qty": 1}], "total": 20000},
  {"no": 24, "village": "상운", "kind": "바로 주문", "say": "건전지 한 묶음, 고무장갑 두 켤레.", "reply": "", "answer": [{"item": "건전지", "qty": 1}, {"item": "고무장갑", "qty": 2}], "total": 14200},
  {"no": 25, "village": "입석", "kind": "바로 주문", "say": "감자 한 봉, 양파 한 망, 당근 한 봉.", "reply": "", "answer": [{"item": "감자", "qty": 1}, {"item": "양파", "qty": 1}, {"item": "당근", "qty": 1}], "total": 10110},
  {"no": 26, "village": "지천", "kind": "바로 주문", "say": "두유 한 상자허고 요구르트 두 묶음.", "reply": "", "answer": [{"item": "두유", "qty": 1}, {"item": "요구르트", "qty": 2}], "total": 20160},
  {"no": 27, "village": "사양", "kind": "바로 주문", "say": "배추 세 포기 줘. 김치 담글랑게 다섯 포기로 혀.", "reply": "", "answer": [{"item": "배추", "qty": 5}], "total": 20000},
  {"no": 28, "village": "쌍암", "kind": "바로 주문", "say": "닭 한 마리, 찹쌀 한 봉, 마늘 한 봉.", "reply": "", "answer": [{"item": "닭고기", "qty": 1}, {"item": "찹쌀", "qty": 1}, {"item": "마늘", "qty": 1}], "total": 23360},
  {"no": 29, "village": "상운", "kind": "바로 주문", "say": "미역 한 봉허고 멸치 한 봉, 김 한 묶음.", "reply": "", "answer": [{"item": "미역", "qty": 1}, {"item": "멸치", "qty": 1}, {"item": "김", "qty": 1}], "total": 20470},
  {"no": 30, "village": "입석", "kind": "바로 주문", "say": "이번엔 살 거 없어. 아 참, 치약 하나만.", "reply": "", "answer": [{"item": "치약", "qty": 1}], "total": 2700},
  {"no": 31, "village": "지천", "kind": "없는 물건", "say": "홍어 한 마리 있는가?", "reply": "", "answer": [], "total": 0},
  {"no": 32, "village": "사양", "kind": "없는 물건", "say": "막걸리 두 병 갖다줘.", "reply": "", "answer": [], "total": 0},
  {"no": 33, "village": "쌍암", "kind": "없는 물건", "say": "모기향 하나 줘.", "reply": "", "answer": [], "total": 0},
  {"no": 34, "village": "상운", "kind": "없는 물건", "say": "수박 한 덩이.", "reply": "", "answer": [], "total": 0},
  {"no": 35, "village": "입석", "kind": "없는 물건", "say": "꽃게 세 마리만.", "reply": "", "answer": [], "total": 0},
  {"no": 36, "village": "지천", "kind": "없는 물건", "say": "감기약 하나 사다 줘.", "reply": "", "answer": [], "total": 0},
  {"no": 37, "village": "사양", "kind": "없는 물건", "say": "고추 모종 열 개.", "reply": "", "answer": [], "total": 0},
  {"no": 38, "village": "쌍암", "kind": "없는 물건", "say": "전구 두 개 부탁혀.", "reply": "", "answer": [], "total": 0},
  {"no": 39, "village": "상운", "kind": "없는 물건", "say": "장화 한 켤레.", "reply": "", "answer": [], "total": 0},
  {"no": 40, "village": "입석", "kind": "없는 물건", "say": "담배 한 갑.", "reply": "", "answer": [], "total": 0},
];

// 화면에 보여 줄 출처와 기준일
const SOURCES = [
  "가격: 한국소비자원 생필품 가격 정보, 2026-11-06·11-20 조사 (70개 중 47개. 나머지 23개는 시연용 가격)",
  "마을: 전북특별자치도 노인복지관련시설, 2026-09-30 기준",
];

const findItem = name => ITEMS.find(p => p.name === name);

// [{ item, qty }] → 합계(원). 품목표에 없는 이름이나 잘못된 수량이 하나라도 있으면 null.
function calcTotal(lines) {
  let total = 0;
  for (const { item, qty } of lines) {
    const p = findItem(item);
    if (!p || !Number.isInteger(qty) || qty < 1) return null;
    total += p.price * qty;
  }
  return total;
}
