
/* ---- test stubs ---- */
var __out = [];
var console = { log:function(x){ __out.push(String(x)); } };
function elStub(){
  return {
    addEventListener:function(){}, removeEventListener:function(){},
    classList:{add:function(){},remove:function(){},toggle:function(){},contains:function(){return false;}},
    style:{}, dataset:{}, value:"", checked:false, textContent:"", innerHTML:"", hidden:false, open:false,
    setAttribute:function(){}, getAttribute:function(){return null;}, appendChild:function(){}, remove:function(){},
    focus:function(){}, querySelectorAll:function(){return [];}, querySelector:function(){return null;},
    click:function(){}, files:[], insertAdjacentHTML:function(){}
  };
}
var __els = {};
var crypto = { randomUUID:function(){ return "id-" + (Math.floor(Math.random()*1e9)); } };
var window = { crypto:crypto, addEventListener:function(){}, location:{href:""},
               matchMedia:function(){return {matches:false,addEventListener:function(){}};} };
var document = {
  getElementById:function(id){ return __els[id] || (__els[id] = elStub()); },
  querySelectorAll:function(){ return []; },
  querySelector:function(){ return elStub(); },
  createElement:function(){ return elStub(); },
  addEventListener:function(){},
  body:{ classList:{add:function(){},remove:function(){},toggle:function(){},contains:function(){return false;}}, appendChild:function(){} }
};
var localStorage = { _d:{}, getItem:function(k){ return this._d[k]===undefined?null:this._d[k]; },
  setItem:function(k,v){ this._d[k]=v; }, removeItem:function(k){ delete this._d[k]; } };
var navigator = { userAgent:"test" };
function confirm(){ return true; }
function alert(){}
(function(){
  "use strict";

  /* ─────────── 설정 ─────────── */
  const MOVE_DATE = "2026-12-17";
  const STORAGE_KEY = "moving-dashboard-v1";
  const DATA_VERSION = 29;

  /* 성윤 님이 직접 말씀하신(이미 정해 둔) 항목 — 나머지 기본 항목은 '💡 추천 제안'으로 구분한다. */
  const OWN_TITLES = [
    "줄눈", "거실 무타공 TV", "사전점검", "입주청소", "인터넷 이전설치", "음식물처리기", "쾌존",
    "커튼·블라인드 시공", "라라그레이 중문·커튼 실측", "중문 설치 (라라그레이)",
    "탄성코트 (프리미엄 실리카 — 안방발코니·세탁실·실외기실·대피실)", "LG 정수기 설치",
    "거실 실링팬 · 도배 (루씨에어 코타라 IoT)",
    "세탁기·건조기 설치", "홈카페 아일랜드 세팅", "커피머신 (웬두지 리타 BA)", "가구 (소파·식탁·침대)",
    "조명 — 아르떼미데 톨로메오 메가 플로어",
    "밥솥", "에어프라이기", "수건", "서율방 매트리스 커버", "안방 TV 이동형 거치대",
    "LG U+ 단말 6개 챙기기 (이사 당일 지참)",
    "전세 보증금 2억 원 수령",
    "중도금 가상계좌 발급 전화 (상도중앙새마을금고)",
    "중도금대출 원금·이자 상환 (상도중앙새마을금고)", "중도금 완납 증명서 발급",
    "주택담보(잔금)대출 은행 비교·선정 및 실행", "분양대금·옵션·기타입주비용·관리비예치금 납부",
    "소유권보존등기 서류 6종 준비 (법률사무소 가온)", "소유권보존등기 접수 (법률사무소 가온)",
    "취득세 신고·납부 (84A, 예상 2,200만)",
    "[주담대 서류] 계약·조합 서류 및 부동산실거래신고필증",
    "[주담대 서류] 주민센터 방문 발급 (인감증명서·전입세대열람내역서)",
    "[주담대 서류] 정부24 온라인 발급 (등본·초본·가족관계·납세증명서)",
    "[주담대 서류] 직장인 소득서류 (원천징수영수증 회사직인 필수)",
    "[주담대 서류] 은행 방문 지참물 (신분증·인감도장)",
    "이삿짐 업체 최종 확인", "엘리베이터 예약 15:00~18:00 재확인"
  ];
  /* 실제 시공·설치 전인데 예약만 끝난 항목 — 완료 체크 대신 '예약완료'로 표시 */
  const RESERVED_TITLES = ["줄눈", "거실 무타공 TV", "입주청소", "인터넷 이전설치", "음식물처리기",
    "커튼·블라인드 시공", "라라그레이 중문·커튼 실측", "중문 설치 (라라그레이)", "LG 정수기 설치",
    "탄성코트 (프리미엄 실리카 — 안방발코니·세탁실·실외기실·대피실)",
    "거실 실링팬 · 도배 (루씨에어 코타라 IoT)"];
  /* 결제만 끝나고 아직 배송·설치 전인 항목 — ✅ 완료로 올리지 않고 '💳 결제완료'로 표시 */
  const PAID_TITLES = ["조명 — 아르떼미데 톨로메오 메가 플로어"];
  function paidPending(it){ return PAID_TITLES.indexOf(it.title) !== -1 && !it.done; }

  const CATS = [
    { id:"vendor",  icon:"🔧", name:"업체·시공·설치", hint:"업체 통해 예약·진행한 항목과 추가 시공" },
    { id:"admin",   icon:"📄", name:"행정·서류",       hint:"이사 후 14일·30일·60일 기한을 놓치지 않게" },
    { id:"finance", icon:"💰", name:"대출·세금·금융",  hint:"12/17 보증금 수령 → 주담대 실행 → 중도금 상환 → 잔금·기타 납부 → 취득세·등기" },
    { id:"buy",     icon:"🛒", name:"살 것들·가전·가구", hint:"필요한 것만 추가하고 예산을 함께 적어두기" },
    { id:"day",     icon:"📦", name:"이사 당일·직전",  hint:"전날·당일 아침에 한 번에 훑어보기" }
  ];

  /* ─────────── LG U+ 이전설치 · 챙길 단말 6개 (2026-11-27 LG유플러스 홈서비스 알림톡 캡처) ─────────── */
  const NET_MEMO = "📌 예약 완료 · 설치 전 · 📡 LG U+ · 🗓 12/18(금) 오전 10시 설치 확정 (오후 거실 무타공 TV 시공 전 완료) · 🧳 챙길 단말 6개: 셋탑박스 UHD3 2대 · WiFi폰 Dock OTT 리모컨(임대·오성전자) 2개 · 유선홈GW HGWD-1G 1대 · 기가 Wi-Fi GAPM-7100 1대 · ※ 유선홈GW는 분실 주의(세대 단자함·벽면 매립함 확인) · 도착지에서 설치 확인";
  /* ─────────── 12/19(토) 거실 실링팬 · 도배 — 바람나라 (2026-12-12 성윤 님 문자 캡처) ─────────── */
  const FAN_MEMO = "📌 예약 완료 · 시공 전 · 🌀 루씨에어 코타라 IoT 실링팬 + 도배 · 코타라 IoT 89만 + 도배 25만 + 추가 3만 + 출장비 2만 = 총 1,190,000원 (12/12 45만 송금 완료 · 잔금 74만) · 12/19(토) 시공 + 도배 예약 완료 · ⏰ 방문 시간은 미정(업체에 확인) · 잔금 74만 원은 시공 후 지급";
  /* ─────────── 12/18(금) LG 정수기 설치 · 르위켄 조명 배송·설치 (2026-12-12 성윤 님) ─────────── */
  const WP_MEMO = "📌 예약 완료 · 설치 전 · 💧 LG 정수기 · 🗓 12/18(금) 설치 (시간 미정 — 전날 12/17 해피콜 전화 옴) · 💳 LG 정수기 제휴카드 신청 완료 — 전월 실적 40만 원 채우면 2만 원 할인, 월 9천 원대 납부 예정 (정확한 금액은 첫 청구서에서 확인) · 설치 끝나면 체크";
  const LIGHT_1218_NOTE = "🗓 12/18(금) 배송·설치 예정 (르위켄 Q&A '해당 날짜로 설치 시공 예정') · 설치 후 르위켄 채팅/1:1문의로 구매확정 요청 시 적립금 30만 원 지급";
  const UPLUS_MEMO = "📡 LG U+ 이전설치 · 이사할 때 챙길 단말 6개 — 셋탑박스 UHD3 2대 · WiFi폰 Dock OTT 리모컨(임대·오성전자) 2개 · 유선홈GW HGWD-1G 1대 · 기가 Wi-Fi GAPM-7100 1대 · ※ 유선홈GW는 분실하기 쉬움 — 세대 단자함·벽면 매립함까지 확인 · 12/18(금) 이전설치 때 새 집에서 연결";

  /* ─────────── 소유권보존등기·취득세 (법률사무소 가온 안내문 · 84A 기준) ─────────── */
  const GAON_DOC_MEMO = "발급일 3개월 이내 ① 주민등록초본 1통 (주민등록번호 전체공개 · 주소변동사항 5년 포함) ② 도장 (막도장 가능) ③ 신분증 사본 ④ 분양대금 완납증명서 ⑤ 조합원 분양계약서·옵션계약서 원본 ⑥ 전매세대는 매매계약서 원본 + 거래신고필증 · 등기우편 또는 방문 제출";
  const GAON_REG_MEMO = "접수 기간 2026.11.27(금) ~ 등기완료 시 · 최초 보존등기 접수예정일 12/21(월), 이후 매주 화·금 2회 접수 · 서초구 서초대로 93, 2층 (내방역 5번 출구) · 등기우편 또는 방문접수, 평일 09:30~17:30 (점심 12:00~13:00) · ☎ 끝 0041 / 0811 / 1983";
  const GAON_TAX_MEMO = "84A 기준 취득세 포함 예상 법무비용 약 2,200만 원 (45형 1,200만 · 50형 1,300만 · 59형 1,600만 · 84A·84B·84C 2,200만) · 취득세 신고·납부 기한: 준공·임시사용승인일부터 60일 이내, 미신고 시 가산세 · 법률사무소 가온 안내문 기준";

  /* ─────────── 실제 계약금·잔금 내역 (기본 체크리스트에 반영) ─────────── */
  const COSTS = {
    "줄눈": { vendor:"제우스디자인(줄눈)", paidAmount:65000, remainingAmount:585000,
      memo:"총 65만 원 (계약금 65,000 / 잔금 585,000) · 🗓 12/14(월) 11:00 ~ 17:00 시공 예정 · 시공 범위: 패키지A 벽(샤워부스 안 벽 3면 폴리) + 패키지B 바닥(욕실 2바닥 에폭시)·벽(욕조 위 벽 3면 폴리) + 실리콘 오염방지(욕조·젠다이·샤워부스·변기 후면코너·주방상판) · 현금/현금영수증 · A/S 2년 · 잔금 보름 전 연락 · ☎ 끝 2554 / 6669" },
    "거실 무타공 TV": { vendor:"윙티비", paidAmount:0, remainingAmount:240000,
      memo:"무타공 설치 총 24만 원 · 📌 예약 완료 · ☎ 끝자리 6409 · 🗓 12/18(금) 오후 방문 시공 (당일 아침 기사 배정 후 연락) · 이사·TV배송·인터넷설치 완료 후 시공 · AI셋탑·원커넥터·게임기 등 추가장비는 비용 추가 · 70인치 이상 TV 탈부착 시 도움 필요" },
    "입주청소": { paidAmount:50000, remainingAmount:350000,
      memo:"총 40만 원 (선입금 5만 원 납부 · 잔금 35만) · ☎ 끝자리 4129 · 🗓 12/16(수) 시공 예정" },
    "세탁기·건조기 설치": { paidAmount:0, remainingAmount:3700000,
      memo:"총 370만 원 · 미구매 (LG 25kg+25kg, 임직원 등급/임직원몰 구매 예정)" },
    "이삿짐 업체 최종 확인": { vendor:"한미", paidAmount:100000, remainingAmount:1700000,
      memo:"6톤, 사다리차 29만 원 포함 (총 180만) · ☎ 끝자리 2482 · 방문 시간·추가 요금 통화 확인" },
    "쾌존": { vendor:"㈜보강에스티(쾌존)", paidAmount:50000, remainingAmount:1200000,
      memo:"총 125만 원 (계약금 5만 / 잔금 120만) · QZ-022+ 음식물처리기 (정상가 151만 → 125만) · 설치비 무료 · 사은품 바스켓(약 5만 원 상당) · 배출러버패킹 3개 · 품질보증 1년 (모터 10년) · 계약일 2026-10-24 · 설치희망일 미정 · 판매처 ☎ 끝 1646 · 고객센터 끝 2093" },
    "가구 (소파·식탁·침대)": { vendor:"린다데코", paidAmount:1000000, remainingAmount:5500000,
      memo:"총 650만 원 (계약금 100만 / 잔금 550만 현금 결제 — 12/11 포천사랑상품권 대신 현금으로 결정, 금액 변동 없음 · 12/17 오전 5,500,000원 현금 준비) · 🗓 12/17(목) 오전 배송·설치 확정 (오후 15:00~18:00 이삿짐·엘리베이터보다 먼저) · 품목: 이즈라 4인 소파(헤드 3) · 노븐 1800 식탁 + 르브 의자 4 · 씰금 King 침대(조명사각) + 나이트오너 5000 K 1EA + 방수커버 K 2EA + 기능베개 3EA + 기모보조(베이지) + 리프트 S/T 1EA · 계약일 2026-11-02 · A/S 1년 무상 · 계약서 원본상 납품일 12/14 기재이나 12/17 오전으로 조정·확정" },
    "커튼·블라인드 시공": { vendor:"라라그레이(Lala gray)", paidAmount:100000, remainingAmount:550000,
      memo:"총 65만 원 (선금 100,000 / 잔금 550,000) · 📌 계약 완료, 실측 후 시공 · 내역: 앞 화이트 주름(밴드) · 안방 I.V 주름(암막·시접) · 중간방·입구방 아텐 I.V · ☎ 끝 8462 · 계약서 하단 '상기 금액은 부가세 별도임' 표기 · 시공·납품일 미정" },
    "중문 설치 (라라그레이)": { vendor:"라라그레이(Lala gray)", paidAmount:50000, remainingAmount:750000,
      memo:"총 80만 원 (계약금 50,000 / 잔금 750,000) · 📌 계약 완료, 실측 후 시공 · ☎ 끝 8462 · 시공일 미정" },
    "라라그레이 중문·커튼 실측": { vendor:"라라그레이(Lala gray)", paidAmount:0, remainingAmount:0,
      memo:"오전 10시 중문·커튼 실측 · 같은 날 줄눈 시공(11:00~17:00) 전에 먼저 진행 · 실측 뒤 시공일 협의 · ☎ 끝 8462" },
    "탄성코트 (프리미엄 실리카 — 안방발코니·세탁실·실외기실·대피실)": { paidAmount:50000, remainingAmount:300000,
      memo:"총 350,000원 (계약금 5만 납부 · 잔금 30만 · 계약서상 부가세 별도 표기) · 프리미엄 실리카 · 안방발코니·세탁실·실외기실·대피실 (실외기실 입실 불가 시 제외 가능) · 12/12 계약, 12/15 요청(작업자 상의)" },
    "LG 정수기 설치": { vendor:"LG전자", paidAmount:0, remainingAmount:0,
      memo:WP_MEMO },
    "거실 실링팬 · 도배 (루씨에어 코타라 IoT)": { vendor:"바람나라", paidAmount:450000, remainingAmount:740000,
      memo:FAN_MEMO },
    "조명 — 아르떼미데 톨로메오 메가 플로어": { vendor:"르위켄", paidAmount:1663000, remainingAmount:0,
      memo:"💳 결제 완료 · 배송·설치 전 · 아르떼미데 톨로메오 메가 장스탠드 플로어조명 크림 42cm · 12/7(월) 하나MASTER 1,663,000원 (정가 1,683,000 − 쿠폰 20,000 · 배송비 0) · 구매 적립금 300,000원 예정 · 네시노 조명 증정 · 무료설치 · 오늘의집 주문(1,610,000원·카카오페이)은 취소하고 르위켄으로 다시 결제 · 🗓 12/18(금) 배송·설치 예정 (르위켄 Q&A '해당 날짜로 설치 시공 예정') · 설치 후 르위켄 채팅/1:1문의로 구매확정 요청 시 적립금 30만 원 지급" },
    "커피머신 (웬두지 리타 BA)": { paidAmount:2150000, remainingAmount:0,
      memo:"215만 원 결제 완료" }
  };
  /* ─────────── 12/17 입주 자금 계획 (억 단위 — 시공·이사 비용 합계와 분리) ─────────── */
  const FUND = {
    deposit: 200000000,   /* 본동삼성래미안 전세 보증금 */
    loan: 900000000,      /* 주택담보(잔금)대출 예정 */
    tax: 22000000,        /* 취득세·등기·법무비용 (84A 기준 예상 · 법률사무소 가온 안내문) */
    midPay: 384559590,    /* 중도금 확정 상환액 — 원금 383,910,000 + 12/1~17 이자 649,590 (12/7 확인, 이자 포함) */
    midPrincipal: 383910000,
    midInterest: 649590,
    inflow: [
      { t:"본동삼성래미안 전세 보증금", k:"deposit", src:"💬 직접 입력 · 본동삼성래미안 12/17 수령" },
      { t:"주택담보(잔금)대출 (예정)",  k:"loan",    src:"💬 직접 입력 · 은행 미정" }
    ],
    /* 각 항목의 출처 — 서류명과 항목 번호만 적는다(서류 원본은 공개 저장소에 올리지 않음) */
    out: [
      { t:"분양대금",            where:"현대건설 입주지원센터 · 끝 0528",  amt:465130000,
        src:"📄 분양금 납부 안내서(26.12.01 기준) #1" },
      { t:"옵션대금 잔금 (80%)",  where:"현대건설 입주지원센터 · 끝 0528",  amt:8432000,
        src:"📄 분양금 납부 안내서 #3 · 변경신고서 선택비용 1,054만 중 잔금 80%" },
      { t:"중도금 상환 (원금 + 12/17까지 이자)", where:"상도중앙새마을금고 · 3.86% · 끝 3888 · 12/17 오전 전화해 가상계좌 발급 후 상환", amt:384559590,
        src:"📄 분양금 납부 안내서 #2(중도금은행 안내) · 12/7 확인 확정 상환액 — 원금 383,910,000 + 12/1~17 이자 649,590" },
      { t:"기타 입주비용",       where:"㈜무궁화신탁",                amt:54810000,
        src:"📄 납부 안내서 #4 · 조합 정산표 #2(개별분담금 5,320만 + 발코니부가세 161만)" },
      { t:"중도금 대납 이자 (26.12.01 기준 예상)", where:"㈜무궁화신탁 · 업무대행사 끝 8090",        amt:57834879,
        src:"📄 납부 안내서 #5(금리변동 반영 · 추후 정산 · 정산표 #2 5,768만 갱신)" },
      { t:"관리비예치금",        where:"관리사무소 · 끝 0995",                amt:614000,
        src:"📄 분양금 납부 안내서 #6" },
      { t:"취득세·등기·법무비용 (84A, 예상)", where:"법률사무소 가온 · 구청",             amt:22000000, est:true,
        src:"📄 소유권보존등기·취득세 안내(법률사무소 가온) · 84A 기준 취득세 포함 약 2,200만" }
    ],
    day: [
      { t:"가구 잔금 (12/17 오전 배송·설치)", amt:5500000 },
      { t:"이사 잔금 (한미 6톤·사다리차)",     amt:1700000 }
    ]
  };

  /* 이미 저장된 예전 데이터에 새로 더해 줄 항목 (사용자가 지운 항목은 되살리지 않음) */
  const SEED_V3_ADD = ["쾌존", "가구 (소파·식탁·침대)", "커피머신 (웬두지 리타 BA)"];
  /* 업체명 정정 — 이미 저장된 항목에도 반영 */
  const VENDOR_FIX = { "리안데코": "린다데코" };

  /* 성윤 님이 직접 말씀한 확정 일정 — 이 5건 외에는 어떤 날짜도 임의로 적지 않는다. */
  const CONFIRMED_DUE = {
    "줄눈": "2026-12-14",
    /* 12-05 성윤 님 말씀: "실측은 12월14일 10시에 하기로 함" */
    "라라그레이 중문·커튼 실측": "2026-12-14",
    /* 12/12 성윤 님 계약서: 요청일 12/15(화) — 계약서 '작업자 상의' 칸에 손글씨로 12/15 기재 */
    "탄성코트 (프리미엄 실리카 — 안방발코니·세탁실·실외기실·대피실)": "2026-12-15",
    "입주청소": "2026-12-16",
    "가구 (소파·식탁·침대)": "2026-12-17",
    "이삿짐 업체 최종 확인": "2026-12-17",
    "엘리베이터 예약 15:00~18:00 재확인": "2026-12-17",
    /* 12/17 입주 안내문·성윤 님 지시로 확정된 자금 일정 */
    "전세 보증금 2억 원 수령": "2026-12-17",
    "주택담보(잔금)대출 은행 비교·선정 및 실행": "2026-12-17",
    "중도금대출 원금·이자 상환 (상도중앙새마을금고)": "2026-12-17",
    "중도금 완납 증명서 발급": "2026-12-17",
    "분양대금·옵션·기타입주비용·관리비예치금 납부": "2026-12-17",
    /* 12/18 — 윙티비 문자로 확정: 오전 인터넷 연결(성윤 님 지정 오전 10시), 오후 무타공 TV 방문 시공 */
    "거실 무타공 TV": "2026-12-18",
    "인터넷 이전설치": "2026-12-18",
    /* 12/12 — 성윤 님: LG 정수기 설치(전날 해피콜) · 르위켄 조명 배송·설치 모두 12/18(금) */
    "LG 정수기 설치": "2026-12-18",
    "조명 — 아르떼미데 톨로메오 메가 플로어": "2026-12-18",
    /* 12/12 문자 — 바람나라: "12월 19일 토요일 시공" · "도배 예약 했고 스케줄 잡았습니다" */
    "거실 실링팬 · 도배 (루씨에어 코타라 IoT)": "2026-12-19",
    /* 12/17 이사 당일 구 집에서 챙길 LG U+ 임대 단말 6개 */
    "LG U+ 단말 6개 챙기기 (이사 당일 지참)": "2026-12-17"
  };
  /* v8까지 기본값으로 넣어 두었던 날짜 — 저장값에 남아 있으면 비운다(성윤 님이 말씀한 적 없음). */
  const V8_SEED_DUE = {
    "줄눈": "2026-12-14", "거실 무타공 TV": "", "사전점검": "", "입주청소": "2026-12-16",
    "인터넷 이전설치": "", "음식물처리기": "", "쾌존": "",
    "에어컨 이전설치 예약": "2026-12-10", "세탁기·건조기 설치": "2026-12-18",
    "커튼·블라인드 시공": "2026-12-05", "도어락 교체": "2026-12-16", "정수기·비데 이전설치": "2026-12-12",
    "전입신고": "2026-12-18", "확정일자 받기": "2026-12-18", "임대차 신고": "2027-01-16",
    "우편물 주소 이전": "2026-12-10", "구 집 관리비 정산": "2026-12-17",
    "도시가스 해지·승계": "2026-12-16", "전기 해지·승계": "2026-12-16", "수도 해지·승계": "2026-12-16",
    "자동차 주소 변경": "2026-12-24", "자동차 보험 주소 변경": "2026-12-18", "건강보험 주소 변경": "2026-12-24",
    "서율이 전학 절차": "2026-12-18", "은행·카드사 주소 변경": "2026-12-31",
    "온라인 쇼핑 배송지 변경": "2026-12-14", "새 집 주차 등록": "2026-12-17",
    "잔금 이체 한도 상향 신청": "2026-12-08", "중도금 이자 상환": "", "중도금 완납 증명서 발급": "",
    "주택담보(잔금)대출 은행 비교·선정 및 실행": "2026-12-17", "조합 잔금 납부 및 추가 납부금 확인": "2026-12-17",
    "취득세·지방교육세 신고·납부": "2027-02-15", "등기 접수 · 법무사 비용": "2026-12-17",
    "중개수수료(복비) 지급": "", "장기수선충당금 정산": "2026-12-17", "관리비 예치금·선수관리비": "2026-12-17",
    "근저당 설정 확인": "2026-12-22", "주택화재보험 가입": "2026-12-16",
    "홈카페 아일랜드 세팅": "2026-12-10", "커피머신 (웬두지 리타 BA)": "",
    "가구 (소파·식탁·침대)": "2026-12-17", "조명 — 아르떼미데 톨로메오 메가 플로어": "",
    "밥솥": "", "에어프라이기": "", "수건": "", "서율방 매트리스 커버": "",
    "욕실 환풍기(휴젠뜨 대체)": "2026-12-12", "분리수거함": "2026-12-12",
    "현관 신발장·수납 정리용품": "2026-12-12", "청소·생활용품": "2026-12-16",
    "이삿짐 업체 최종 확인": "2026-12-16", "엘리베이터 예약 15:00~18:00 재확인": "2026-12-17",
    "출발지 엘리베이터·주차 자리": "2026-12-16", "공과금 계량기 사진 촬영": "2026-12-17",
    "열쇠·카드키·음식물카드 반납": "2026-12-17", "도어락 비밀번호 변경": "2026-12-17",
    "귀중품·서류 따로 챙기기": "2026-12-17", "냉장고 비우기·해동": "2026-12-16",
    "세탁기 물 빼기": "2026-12-17", "공유기·셋톱박스 반납": "2026-12-17",
    "짐 검수·파손 확인": "2026-12-17", "새 집 하자 사진 남기기": "2026-12-17"
  };

  /* 메모 문구가 바뀐 항목의 예전 기본 메모 — 사용자가 직접 고친 메모는 덮어쓰지 않기 위해 */
  const OLD_MEMO = {
    "커튼·블라인드 시공": ["거실·안방·서율이 방 창 치수 실측 후 주문"],
    "줄눈": ["업체 통해 완료", "욕실 바닥 에폭시·벽면 3면 폴리·주방 실리콘 패키지 (총 65만, 잔금 보름 전 연락)", "욕실 바닥 에폭시·벽면 3면 폴리·주방 실리콘 패키지 (총 65만) · 📌 예약 완료, 잔금 보름 전 연락", "욕실 바닥 에폭시·벽면 3면 폴리·주방 실리콘 패키지 (총 65만, 잔금 보름 전 연락) · 🗓 12/14(월) 11:00 ~ 17:00 시공 예정"],
    "거실 무타공 TV": ["업체 통해 완료", "무타공 설치 총 24만 원", "무타공 설치 총 24만 원 · ☎ 끝자리 6409", "무타공 설치 총 24만 원 · 📌 예약 완료 · ☎ 끝자리 6409"],
    "입주청소": ["업체 통해 완료", "총 40만 원 (업체 통해 완료)", "총 40만 원 · ☎ 끝자리 4129", "총 40만 원 · 📌 예약 완료 · ☎ 끝자리 4129", "총 40만 원 · ☎ 끝자리 4129 · 🗓 12/16(수) 시공 예정", "총 40만 원 (업체 통해 완료) · ☎ 끝자리 4129"],
    "인터넷 이전설치": ["업체 통해 완료", "예약 완료 · 설치 전(도착지에서 확인)",
      "예약 완료 · 설치 전 · 🗓 12/18(금) 오전 연결 (오후 무타공 TV 시공 전 완료) · 도착지에서 설치 확인",
      "예약 완료 · 설치 전(도착지에서 확인) · 🗓 12/18(금) 오전 연결",
      "업체 통해 완료 · 🗓 12/18(금) 오전 연결",
      "📌 예약 완료 · 설치 전 · 🗓 12/18(금) 설치 확정 · 오전 연결 (오후 거실 무타공 TV 시공 전 완료) · 도착지에서 설치 확인",
      "📌 예약 완료 · 설치 전 · 🗓 12/18(금) 오전 10시 설치 확정 (오후 거실 무타공 TV 시공 전 완료) · 도착지에서 설치 확인"],
    "음식물처리기": ["업체 통해 완료"],
    "세탁기·건조기 설치": [
      "도착지 배수·전원 위치 확인, 설치 기사 방문 시간 조율",
      "총 370만 원 — 워시타워 (결제 완료·잔금 구분 필요 시 수정)",
      "총 370만 원 · 미구매 (LG 25kg+25kg, 임직원 등급/임직원몰 구매 예정)",
      "총 370만 원 · 미구매 (LG 25kg+25kg, 임직원 등급/임직원몰 구매 예정) · 🗓 12/18(금) 설치 예정"
    ],
    "쾌존": ["총 125만 원 (선입금 5만 / 잔금 120만)"],
    "가구 (소파·식탁·침대)": [
      "쇼파 250 · 식탁 149 · 침대 269 (총 717만 → 650만 할인)",
      "쇼파 250 · 식탁 149 · 침대 269 (총 717만 → 650만 할인) · 🗓 12/17(목) 오전 배송·설치 예정 (오후 15:00~18:00 이삿짐·엘리베이터보다 먼저)"
    ],
    "이삿짐 업체 최종 확인": [
      "방문 시간·짐 목록·추가 요금 없는지 통화로 확인",
      "6톤, 사다리차 29만 원 포함 (총 180만) · 방문 시간·짐 목록·추가 요금 통화 확인"
    ],
    "공유기·셋톱박스 반납": [
      "구 집 통신 장비 반납, 새 집 설치 일정 확인",
      "구 집 통신 장비 반납, 새 집 설치 일정 확인 (LG U+는 이전설치로 단말을 새 집에 그대로 가져갑니다)"
    ]
  };

  /* ─────────── 기본 체크리스트 ─────────── */
  function defaults(){
    const d = (cat,title,memo,amount,due,done,opt) => Object.assign({
      id:uid(), cat, title, memo:memo||"",
      vendor:"", paidAmount:0, remainingAmount:0,
      due:due||"", done:!!done,
      reserved: RESERVED_TITLES.indexOf(title) !== -1,
      suggested: OWN_TITLES.indexOf(title) === -1,
      doneAt:done?new Date().toISOString():""
    }, COSTS[title] || {}, opt || {});
    return [
      /* 업체·시공·설치 — 예약만 끝났고 시공 전(체크는 시공 후) */
      d("vendor","줄눈","예약 완료 · 시공 전",0,"2026-12-14",false),
      d("vendor","거실 무타공 TV","예약 완료 · 설치 전",0,"2026-12-18",false),
      d("vendor","사전점검","업체 통해 완료",0,"",true),
      d("vendor","입주청소","예약 완료 · 청소 전",0,"2026-12-16",false),
      d("vendor","인터넷 이전설치",NET_MEMO,0,"2026-12-18",false),
      d("vendor","LG 정수기 설치","",0,"2026-12-18",false),
      d("vendor","음식물처리기","예약 완료 · 설치 전",0,"",false),
      d("vendor","쾌존","",0,"",false),
      /* 업체·시공·설치 — 추가로 챙길 것 */
      d("vendor","에어컨 이전설치 예약","이전 설치비·배관 길이 추가 요금 미리 확인",0,""),
      d("vendor","세탁기·건조기 설치","도착지 배수·전원 위치 확인, 설치 기사 방문 시간 조율",0,""),
      d("vendor","커튼·블라인드 시공","",0,""),
      d("vendor","라라그레이 중문·커튼 실측","",0,"2026-12-14"),
      d("vendor","중문 설치 (라라그레이)","",0,""),
      d("vendor","탄성코트 (프리미엄 실리카 — 안방발코니·세탁실·실외기실·대피실)","",0,"2026-12-15",false),
      d("vendor","거실 실링팬 · 도배 (루씨에어 코타라 IoT)","",0,"2026-12-19",false),
      d("vendor","도어락 교체","시공 가능 여부·비밀번호 변경까지 함께",0,""),

      /* 행정·서류 */
      d("admin","전입신고","이사 후 14일 이내 · 정부24 또는 동주민센터",0,""),
      d("admin","확정일자 받기","전세·월세 계약인 경우에만 (조합 분양이면 해당 없음)",0,""),
      d("admin","임대차 신고","전세·월세 계약인 경우에만 · 보증금·월세 조건에 따라 30일 이내 신고 대상 확인",0,""),
      d("admin","우편물 주소 이전","인터넷우체국 주소이전서비스 신청 (약 7일 소요)",0,""),
      d("admin","구 집 관리비 정산","이사 당일 검침 후 관리사무소 정산",0,""),
      d("admin","도시가스 해지·승계","구 집 해지 / 새 집 승계 신청, 전출·전입 검침일 확인",0,""),
      d("admin","전기 해지·승계","한전 123 또는 앱에서 이사일 검침 예약",0,""),
      d("admin","수도 해지·승계","상하수도사업소에 이사일 검침 신청",0,""),
      d("admin","자동차 주소 변경","자동차등록증 · 30일 이내 미이행 시 과태료",0,""),
      d("admin","자동차 보험 주소 변경","보험사 앱 또는 콜센터, 주차 위치 변경도 함께",0,""),
      d("admin","건강보험 주소 변경","건강보험공단 1577-1000 또는 The건강보험 앱",0,""),
      d("admin","서율이 전학 절차","새 학교 배정·전입학 서류, 겨울방학 일정 함께 확인",0,""),
      d("admin","은행·카드사 주소 변경","우편물 수령 주소 위주로 정리",0,""),
      d("admin","온라인 쇼핑 배송지 변경","쿠팡·마켓컬리 등 기본 배송지, 이사 당일 주문 중지",0,""),
      d("admin","새 집 주차 등록","관리사무소에 차량 등록·주차 스티커 신청",0,""),

      /* 대출·세금·금융 — 12/17 입주 자금 순서(보증금 수령 → 주담대 → 중도금 상환 → 잔금·기타) */
      d("finance","전세 보증금 2억 원 수령","본동삼성래미안 · 12/17 당일 1순위로 수령 (+200,000,000원)",0,"2026-12-17"),
      d("finance","잔금 이체 한도 상향 신청","약 9억 원 이체 대비 · 은행 1일 이체한도와 창구 사전 예약 확인",0,""),
      d("finance","주택담보(잔금)대출 은행 비교·선정 및 실행","약 9억 원 예정 · 기업은행 서류 준비 중 · 보증금 수령 후 2순위 실행 · 2026.12.02 기준 기업은행 5년 주기형 4.667%(중금채 5년 4.0270% + 가산 0.64%) / 국민은행 5년 고정 4.652%(금융채 5년 4.0515% + 가산 0.60%) · 9억 원 원리금균등 40년 월 4,143,183원(기업) vs 4,134,419원(국민) — 월 8,764원 차이 · 12/16 두 종가 최종 비교 후 확정",0,"2026-12-17"),
      /* 기업은행 주담대 준비서류 — 성윤 님이 사진으로 주신 체크리스트를 방문·발급 경로별로 나눔 */
      d("finance","[주담대 서류] 계약·조합 서류 및 부동산실거래신고필증","분양계약서 · 발코니/옵션계약서 · 조합계약서(조합계약일 확인용) · 부동산실거래신고필증(국토부 부동산실거래시스템 > 이력조회 > 계약일 입력 출력)",0,""),
      d("finance","[주담대 서류] 주민센터 방문 발급 (인감증명서·전입세대열람내역서)","인터넷 발급 불가! ① 인감증명서 2부 ② 입주아파트(시그니쳐) 전입세대열람내역서(공실확인용 · 구주소로 발급) · ※ 모든 서류 주민등록번호 공개 · 공동명의 시 배우자 인감증명서 2부 추가",0,""),
      d("finance","[주담대 서류] 정부24 온라인 발급 (등본·초본·가족관계·납세증명서)","모두 주민등록번호 공개! ① 주민등록등본(상세) 2부 ② 가족관계증명서(상세) 2부 ③ 주민등록초본(과거 5년 이력 포함 · 상세) 1부 ④ 국세·지방세 납세증명서(정부24) · 공동명의 시 배우자 초본(5년 이력)·납세증명서 추가",0,""),
      d("finance","[주담대 서류] 직장인 소득서류 (원천징수영수증 회사직인 필수)","① 건강보험자격득실확인서(정부24/건보공단) ② 2024.12 이전 재직: 근로소득원천징수영수증 2024·2025년(회사 직인 날인 필수 · 홈택스 발급분은 불가) / 2025.01 이후 재직: 재직시점~현재 갑종근로소득원천징수영수증·근로소득원천징수부(회사/세무사 발급)",0,""),
      d("finance","[주담대 서류] 은행 방문 지참물 (신분증·인감도장)","대출자 신분증 · 인감도장 (공동명의인 경우 담보제공자 동반 내점 · 신분증 · 인감도장 필수)",0,""),
      d("finance","중도금 가상계좌 발급 전화 (상도중앙새마을금고)","⏰ 12/17 오전 상도중앙새마을금고(끝 3888)에 전화해 가상계좌 발급 → 384,559,590원 입금해야 상환됩니다 (계좌 이체 아님 · 가상계좌 없이는 상환 불가)",0,"2026-12-17"),
      d("finance","중도금대출 원금·이자 상환 (상도중앙새마을금고)","상환액 384,559,590원 (원금 383,910,000 + 12/1~17 이자 649,590 · 12/7 확인 확정액) · 금리 3.86% · ⏰ 12/17 오전 상도중앙새마을금고(끝 3888)에 전화해 가상계좌 발급 후 상환(계좌 이체 아님) · 전액 상환 또는 담보대출 전환 · 26.12.01부터 발생하는 중도금대출 이자는 본인이 해당 지점은행에 직접 납부 · 대납이자 57,834,879원은 26.12.01 납부기준 예상액으로 추후 정산",0,"2026-12-17"),
      d("finance","중도금 완납 증명서 발급","상도중앙새마을금고 상환 후 수령",0,"2026-12-17"),
      d("finance","분양대금·옵션·기타입주비용·관리비예치금 납부","26.12.01 납부기준 · ① 분양대금 465,130,000 (현대건설 입주지원센터 ☎ 끝 0528) ② 중도금은행 상도중앙새마을금고(끝 3888) — 12/17 오전 전화해 가상계좌 발급 후 384,559,590원(12/17까지 이자 포함) 전액상환 또는 담보대출 전환 필수 ③ 옵션대금 8,432,000 (현대건설 ☎ 끝 0528) ④ 기타 입주비용 54,810,000 (㈜무궁화신탁) ⑤ 중도금 대납이자 57,834,879 (㈜무궁화신탁 · 업무대행사 끝 8090) ⑥ 관리비예치금 614,000 (관리사무소 끝 0995) · 합계 586,820,879원",0,"2026-12-17"),
      /* 소유권보존등기·취득세 — 법률사무소 가온 안내문(84A 기준). 날짜는 안내문의 접수 기간·예정일만 메모에 적고 일정으로는 잡지 않는다. */
      d("finance","소유권보존등기 서류 6종 준비 (법률사무소 가온)",GAON_DOC_MEMO,0,"",false,{vendor:"법률사무소 가온"}),
      d("finance","소유권보존등기 접수 (법률사무소 가온)",GAON_REG_MEMO,0,"",false,{vendor:"법률사무소 가온"}),
      d("finance","취득세 신고·납부 (84A, 예상 2,200만)",GAON_TAX_MEMO,0,"",false,{vendor:"법률사무소 가온 · 구청"}),
      d("finance","중개수수료(복비) 지급","부동산 중개로 계약한 경우에만 해당 (조합 분양이면 없음)",0,""),
      d("finance","장기수선충당금 정산","조합 정산 내역과 입주 시 부과분 확인",0,""),
      d("finance","관리비 예치금·선수관리비","입주 시 납부 항목과 금액 확인",0,""),
      d("finance","근저당 설정 확인","대출 실행 후 등기부에 설정 여부 확인",0,""),
      d("finance","주택화재보험 가입","대출 조건이면 필수, 보장 범위 비교",0,""),

      /* 살 것들·가전·가구 */
      d("buy","홈카페 아일랜드 세팅","리타 BA 자리·콘센트 위치, 60×210 아일랜드 기준 배치",0,""),
      d("buy","커피머신 (웬두지 리타 BA)","",0,"",true),
      d("buy","가구 (소파·식탁·침대)","",0,"2026-12-17",false),
      d("buy","조명 — 아르떼미데 톨로메오 메가 플로어","",0,"2026-12-18",false),
      d("buy","밥솥","미구매",0,"",false),
      d("buy","에어프라이기","미구매",0,"",false),
      d("buy","수건","미구매",0,"",false),
      d("buy","서율방 매트리스 커버","미구매",0,"",false),
      d("buy","안방 TV 이동형 거치대","미구매",0,"",false),
      d("buy","욕실 환풍기(휴젠뜨 대체)","샤오미 욕바 등 후보 비교, 설치 방식 확인",0,""),
      d("buy","분리수거함","스테인레스 3구, 주방 동선에 맞는 크기",0,""),
      d("buy","현관 신발장·수납 정리용품","새 집 치수 실측 후 주문",0,""),
      d("buy","청소·생활용품","세제·걸레·쓰레기봉투·건전지 등 첫날 필요한 것",0,""),

      /* 이사 당일·직전 */
      d("day","이삿짐 업체 최종 확인","방문 시간·짐 목록·추가 요금 없는지 통화로 확인",0,"2026-12-17"),
      d("day","엘리베이터 예약 15:00~18:00 재확인","도착지 관리사무소에 전날·당일 아침 두 번 확인",0,"2026-12-17"),
      d("day","출발지 엘리베이터·주차 자리","구 집 관리사무소에 사용 시간 미리 알리기",0,""),
      d("day","공과금 계량기 사진 촬영","전기·수도·가스 계량기, 이사 직전에 찍어 두기",0,""),
      d("day","열쇠·카드키·음식물카드 반납","구 집 반납 / 새 집 수령 목록 확인",0,""),
      d("day","도어락 비밀번호 변경","입주 직후 바로 변경",0,""),
      d("day","귀중품·서류 따로 챙기기","계약서·등기·여권·현금은 직접 들고 이동",0,""),
      d("day","냉장고 비우기·해동","전날 밤에 음식 정리, 문 열어 두고 이동",0,""),
      d("day","세탁기 물 빼기","잔수 제거 후 이동, 호스 분리",0,""),
      d("day","공유기·셋톱박스 반납","구 집 통신 장비 반납(타사 장비만) · LG U+ 단말은 이전설치로 새 집에 그대로 가져갑니다 · 새 집 설치 일정 확인",0,""),
      d("day","LG U+ 단말 6개 챙기기 (이사 당일 지참)",UPLUS_MEMO,0,"2026-12-17",false),
      d("day","짐 검수·파손 확인","이삿짐 목록과 대조, 파손은 당일 사진 남기기",0,""),
      d("day","새 집 하자 사진 남기기","입주 직후 벽·바닥·수전 상태 촬영",0,"")
    ];
  }

  function uid(){
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "i" + Math.random().toString(36).slice(2,10) + Date.now().toString(36);
  }

  /* ─────────── 상태 ─────────── */
  let state = { v:DATA_VERSION, items:[] };
  const ui = { q:"", cat:"all", owner:"all", onlyTodo:false, view:"list" };

  function load(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      if(raw){
        const p = JSON.parse(raw);
        if(p && Array.isArray(p.items)){
          const version = Number(p.v) || 1;
          const items = p.items.map(normalize);
          if(version < DATA_VERSION) applyUpgrade(items);
          state = { v:DATA_VERSION, items:items };
          if(version < DATA_VERSION) save();
          return;
        }
      }
    }catch(e){ /* 손상된 저장값은 기본값으로 대체 */ }
    state = { v:DATA_VERSION, items:defaults() };
    save();
  }

  /* 예전 저장값에 실제 계약금·잔금·업체명을 채워 넣는다.
     사용자가 직접 넣은 값(업체명·금액·고친 메모)은 건드리지 않는다. */
  function applyCostSeed(items){
    const seed = defaults();
    const seedByTitle = {};
    seed.forEach(s=>{ seedByTitle[s.title] = s; });

    items.forEach(it=>{
      const fixed = VENDOR_FIX[it.vendor];
      if(fixed) it.vendor = fixed;
    });

    items.forEach(it=>{
      const s = seedByTitle[it.title];
      if(!s) return;
      const untouched = !it.vendor && !it.paidAmount && !it.remainingAmount;
      if(untouched){
        it.vendor = s.vendor || "";
        it.paidAmount = s.paidAmount || 0;
        it.remainingAmount = s.remainingAmount || 0;
      }
      const olds = OLD_MEMO[it.title] || [];
      if(s.memo && (!it.memo || olds.indexOf(it.memo) !== -1)) it.memo = s.memo;
    });

    SEED_V3_ADD.forEach(title=>{
      if(items.some(i=>i.title === title)) return;
      const s = seedByTitle[title];
      if(!s) return;
      items.unshift({ id:uid(), cat:s.cat, title:s.title, vendor:s.vendor||"", memo:s.memo||"",
        paidAmount:s.paidAmount||0, remainingAmount:s.remainingAmount||0, due:s.due||"",
        done:!!s.done, reserved:!!s.reserved, suggested:!!s.suggested,
        doneAt:s.done?new Date().toISOString():"" });
    });
  }

  /* 예전 저장값 업그레이드(→ v9) */
  function applyUpgrade(items){
    applyCostSeed(items);
    applyDepositFix(items);
    applyReservedFix(items);
    applySuggestedFix(items);
    applyDueCleanup(items);
    applySchedule1218(items);
    applyUplusDevices(items);
    applyLightFix(items);
    applyBuyFix(items);
    applyFundPlan(items);
    applyLoanDocs(items);
    applyLoanIncomeMemoFix(items);
    applyGaonNotice(items);
    applyLoanRate(items);
    applyLalaGray(items);
    applyLightOrder(items);
    applyLightWeekend(items);
    applyMidPay(items);
    applyLindaCash(items);
    applyWaterLight1218(items);
    applyTensionCoatContract(items);
    applyCeilingFan(items);
  }

  /* v29 — 2026-12-12 성윤 님: 거실 실링팬·도배 업체(바람나라)와 12/19(토) 시공을 확정하고
     계약금 45만 원을 송금했다. 루씨에어 코타라 IoT 실링팬 + 도배, 총 1,190,000원
     (코타라 IoT 89만 + 도배 25만 + 추가 3만 + 출장비 2만) / 잔금 74만.
     기존에 '거실 실링팬' 계열 제안 항목이 있으면 그 자리를 그대로 내 항목으로 바꾸고(중복 없이),
     없으면 12/19 일정 자리에 새로 넣는다. 성윤 님이 고친 메모·체크는 그대로 둔다. */
  const FAN_TITLE = "거실 실링팬 · 도배 (루씨에어 코타라 IoT)";
  const FAN_OLD_TITLES = ["실링팬", "거실 실링팬", "거실 실링팬·조명", "거실 실링팬 · 조명", "거실 실링팬 · 다운라이트", "실링팬·조명 시공"];
  function applyCeilingFan(items){
    const seed = defaults().filter(i=>i.title === FAN_TITLE)[0];
    if(!seed) return;
    let it = items.filter(i=>i.title === FAN_TITLE)[0];
    const strays = items.filter(i=>FAN_OLD_TITLES.indexOf(i.title) !== -1);
    /* 새 이름 항목이 아직 없으면 옛 제안 항목 하나를 그 자리에서 바꿔 쓴다 */
    if(!it && strays.length){
      it = strays.shift();
      it.title = FAN_TITLE;
      it.cat = "vendor";
      it.vendor = seed.vendor;
      if(!(it.paidAmount||0) && !(it.remainingAmount||0)){
        it.paidAmount = seed.paidAmount;
        it.remainingAmount = seed.remainingAmount;
      }
      it.memo = seed.memo;
    }
    if(it){
      it.cat = "vendor";
      it.due = "2026-12-19";
      it.suggested = false;
      if(!it.done) it.reserved = true;
      if(!it.vendor) it.vendor = seed.vendor;
      return;
    }
    const fresh = Object.assign({}, seed, { id:uid(), done:false, doneAt:"" });
    const at = items.map(i=>i.title).indexOf("탄성코트 (프리미엄 실리카 — 안방발코니·세탁실·실외기실·대피실)");
    if(at >= 0) items.splice(at + 1, 0, fresh); else items.push(fresh);
  }

  /* v28 — 2026-12-12 성윤 님: 탄성코트 업체가 바뀌어 새 계약서를 받았다(계약일 12/12).
     최고급 탄성코트 · 프리미엄 실리카 · 안방발코니·세탁실·실외기실·대피실 · 총 350,000원
     (계약금 50,000원 납부 완료 / 잔금 300,000원 · 계약서상 부가세 별도) · 요청일 12/15(작업자 상의).
     계약서에 업체명·연락처가 없어 옛 '라라그레이 소개 업체' 표기와 전화번호는 지우고,
     계약이 끝났으므로 📌 예약완료로 올린다. 성윤 님이 고친 메모·체크는 그대로 둔다. */
  const TENSION_TITLE = "탄성코트 (프리미엄 실리카 — 안방발코니·세탁실·실외기실·대피실)";
  const TENSION_OLD_TITLES = ["탄성코트 (실리카 — 세탁실·발코니·실외기실)", "탄성코트 (세탁실·발코니·실외기실)", "탄성코트"];
  const TENSION_OLD_VENDORS = ["라라그레이 소개 업체"];
  function applyTensionCoatContract(items){
    const seed = defaults().filter(i=>i.title === TENSION_TITLE)[0];
    if(!seed) return;
    let it = items.filter(i=>i.title === TENSION_TITLE)[0];
    const strays = items.filter(i=>TENSION_OLD_TITLES.indexOf(i.title) !== -1);
    if(!it && strays.length){ it = strays.shift(); it.title = TENSION_TITLE; }
    /* 새 이름 항목이 이미 있으면 같은 일을 가리키는 옛 이름 항목만 정리한다
       (체크·직접 적은 메모·직접 넣은 금액이 있는 항목은 그대로 둔다) */
    strays.forEach(s=>{
      const oldMemoish = !s.memo || String(s.memo).indexOf("8669") !== -1 || String(s.memo).indexOf("라라그레이(커튼 업체)") !== -1;
      const removable = !s.done && !(s.paidAmount||0) && !(s.remainingAmount||0) && oldMemoish;
      if(removable) items.splice(items.indexOf(s), 1);
    });
    if(it){
      it.cat = "vendor";
      it.due = "2026-12-15";
      it.suggested = false;
      if(!it.done) it.reserved = true;
      if(TENSION_OLD_VENDORS.indexOf(it.vendor) !== -1) it.vendor = "";
      const oldAmount = !(it.paidAmount||0) && (it.remainingAmount||0) === 350000;
      const noAmount = !(it.paidAmount||0) && !(it.remainingAmount||0);
      if(oldAmount || noAmount){ it.paidAmount = seed.paidAmount; it.remainingAmount = seed.remainingAmount; }
      const oldMemo = !it.memo || String(it.memo).indexOf("8669") !== -1 || String(it.memo).indexOf("라라그레이(커튼 업체)") !== -1;
      if(oldMemo) it.memo = seed.memo;
      return;
    }
    const fresh = Object.assign({}, seed, { id:uid(), done:false, doneAt:"" });
    const at = items.map(i=>i.title).indexOf("중문 설치 (라라그레이)");
    if(at >= 0) items.splice(at + 1, 0, fresh); else items.push(fresh);
  }

  /* v26 — 2026-12-12 성윤 님: 이사 다음 날 12/18(금)에 LG 정수기 설치(전날 해피콜 · 제휴카드 할인)와
     르위켄 조명 배송·설치가 함께 확정됐다.
     정수기는 예전 제안 항목 '정수기·비데 이전설치' 자리를 그대로 내 항목(LG 정수기 설치)으로 바꾸고,
     조명은 💳 결제완료(설치 전) 상태를 유지한 채 날짜와 12/18 안내만 보탠다
     — 성윤 님이 직접 고친 메모 본문은 지우지 않고 덧붙이기만 한다. */
  const WP_TITLE = "LG 정수기 설치";
  const WP_OLD_TITLES = ["정수기·비데 이전설치", "정수기 이전설치", "비데 이전설치"];
  function applyWaterLight1218(items){
    const seed = defaults();
    const wpSeed = seed.filter(i=>i.title === WP_TITLE)[0];
    if(wpSeed){
      let target = items.filter(i=>WP_OLD_TITLES.indexOf(i.title) !== -1)[0];
      if(!target) target = items.filter(i=>i.title === WP_TITLE)[0];
      if(target){
        if(WP_OLD_TITLES.indexOf(target.title) !== -1){
          target.title = WP_TITLE;
          target.cat = "vendor";
          target.vendor = wpSeed.vendor || "";
          target.memo = wpSeed.memo || "";
          target.done = false;
          target.doneAt = "";
        }else if(!target.memo || String(target.memo).indexOf("해피콜") === -1){
          target.memo = wpSeed.memo || target.memo;
        }
        target.due = "2026-12-18";
        target.reserved = true;
        target.suggested = false;
      }else{
        const fresh = Object.assign({}, wpSeed, { id:uid(), done:false, doneAt:"" });
        const at = items.map(i=>i.title).indexOf("인터넷 이전설치");
        if(at >= 0) items.splice(at + 1, 0, fresh); else items.push(fresh);
      }
    }
    const light = items.filter(i=>i.title === LIGHT_TITLE)[0];
    if(light){
      light.due = "2026-12-18";
      if(String(light.memo||"").indexOf("12/18") === -1){
        light.memo = (light.memo ? light.memo + " · " : "") + LIGHT_1218_NOTE;
      }
      light.done = false;
      light.doneAt = "";
    }
  }

  /* v25 — 12/11 성윤 님 결정: 린다데코 잔금 5,500,000원은 포천사랑상품권 대신 현금으로 결제한다(금액 변동 없음).
     예전 기본 메모('잔금 550만 카드')나 상품권 계획이 적힌 메모일 때만 새 안내로 바꾸고,
     성윤 님이 직접 고친 메모는 덮어쓰지 않는다. 금액(낸 돈 100만 / 잔금 550만)은 그대로 둔다. */
  const LINDA_TITLE = "가구 (소파·식탁·침대)";
  function applyLindaCash(items){
    const s = defaults().filter(i=>i.title === LINDA_TITLE)[0];
    if(!s) return;
    const it = items.filter(i=>i.title === LINDA_TITLE)[0];
    if(!it) return;
    const memo = String(it.memo || "");
    if(memo.indexOf("현금 결제") !== -1) return;
    const stale = !memo || memo.indexOf("잔금 550만 카드") !== -1 || memo.indexOf("상품권") !== -1;
    if(stale) it.memo = s.memo;
  }

  /* v23 — 12/7 확인: 중도금 상환액이 원금 383,910,000원 + 12/1~17 이자 649,590원 = 384,559,590원(12/17까지 이자 포함 확정액)으로 바뀌었고,
     이 금액은 12/17 오전 상도중앙새마을금고에 전화해 가상계좌를 발급받아야 입금할 수 있다.
     예전 메모(383,910,000원 기준)일 때만 새 안내로 바꾸고, 성윤 님이 직접 고친 메모는 그대로 둔다. */
  const MID_ACCOUNT_TITLE = "중도금 가상계좌 발급 전화 (상도중앙새마을금고)";
  const MID_MEMO_TITLES = ["중도금대출 원금·이자 상환 (상도중앙새마을금고)", "분양대금·옵션·기타입주비용·관리비예치금 납부"];
  function applyMidPay(items){
    const seed = defaults();
    MID_MEMO_TITLES.forEach(title=>{
      const s = seed.filter(i=>i.title===title)[0];
      const it = items.filter(i=>i.title===title)[0];
      if(!s || !it) return;
      /* 예전 기본 메모(가상계좌 안내가 없는 메모)만 바꾼다. 전화번호가 전체 번호로 바뀐 비공개 앱 저장값도 같게 처리되도록
         금액·항목 문구로 판단한다. */
      const stale = !it.memo || (it.memo.indexOf("가상계좌") === -1 &&
        (it.memo.indexOf("383,910,000원") !== -1 || it.memo.indexOf("② 중도금은행 상도중앙새마을금고") !== -1));
      if(stale) it.memo = s.memo;
    });
    if(items.some(i=>i.title===MID_ACCOUNT_TITLE)) return;
    const s = seed.filter(i=>i.title===MID_ACCOUNT_TITLE)[0];
    if(!s) return;
    const fresh = Object.assign({}, s, { id:uid(), done:false, doneAt:"" });
    const at = items.map(i=>i.title).indexOf("중도금대출 원금·이자 상환 (상도중앙새마을금고)");
    if(at >= 0) items.splice(at, 0, fresh); else items.unshift(fresh);
  }

  /* v22 — 12/7 르위켄 결제: 오늘의집 주문(1,610,000원)을 취소하고 르위켄에서
     정가 1,683,000 − 쿠폰 20,000 = 1,663,000원을 하나MASTER로 결제(적립금 300,000원 예정·네시노 증정·무료설치).
     v21까지 저장된 오늘의집 금액·메모일 때만 바꾸고, 설치 전이라 완료 체크는 하지 않는다. */
  function applyLightWeekend(items){
    const s = defaults().filter(i=>i.title === LIGHT_TITLE)[0];
    if(!s) return;
    const it = items.filter(i=>i.title === LIGHT_TITLE)[0];
    if(!it) return;
    const wasOhouse = String(it.vendor||"").indexOf("오늘의집") === 0 || (it.paidAmount||0) === 1610000;
    if(!wasOhouse) return;
    it.vendor = s.vendor;
    it.paidAmount = s.paidAmount;
    it.remainingAmount = s.remainingAmount;
    it.memo = s.memo;
    it.done = false;
    it.doneAt = "";
  }

  /* v21 — 2026-12-06 05:55 오늘의집 주문 확인 메일: 조명(아르떼미데 톨로메오 메가 42cm 크림)을
     카카오페이 1,610,000원에 결제 완료(18만 포인트 + 네시노 조명 증정).
     코오롱몰 직원할인 미구매 금액(1,865,600원)과 예전 기본 메모만 실제 결제 내역으로 바꾸고,
     성윤 님이 직접 고친 금액·메모는 그대로 둔다. 설치 전이라 완료 체크는 하지 않는다. */
  const LIGHT_OLD_MEMO = ["파치먼트 페이퍼 420 · IVORY · 직원할인가 (미구매)"];
  function applyLightOrder(items){
    const s = defaults().filter(i=>i.title === LIGHT_TITLE)[0];
    if(!s) return;
    const it = items.filter(i=>i.title === LIGHT_TITLE)[0];
    if(!it) return;
    const oldAmount = !(it.paidAmount||0) && (it.remainingAmount||0) === 1865600;
    const oldMemo = !it.memo || LIGHT_OLD_MEMO.indexOf(it.memo) !== -1;
    if(oldAmount){
      it.paidAmount = s.paidAmount;
      it.remainingAmount = s.remainingAmount;
    }
    if(oldMemo) it.memo = s.memo;
    if(oldAmount || oldMemo) it.vendor = s.vendor;
    it.done = false;
    it.doneAt = "";
  }

  /* v20 — 2026-12-05 라라그레이 커튼·블라인드(65만)·중문(80만) 계약과 12/14 10:00 실측.
     기존 '커튼·블라인드 시공'은 추천 제안 → 내 항목 · 예약완료로 올리고(금액·업체·메모는 COSTS에서 자동 반영),
     중문 계약과 실측 일정은 저장값에 없으면 커튼 항목 뒤에 넣는다(이미 있으면 건드리지 않음). */
  const LALAGRAY_SEED = ["라라그레이 중문·커튼 실측", "중문 설치 (라라그레이)"];
  function applyLalaGray(items){
    const seed = defaults();
    const byTitle = {};
    seed.forEach(function(s){ byTitle[s.title] = s; });
    const anchor = items.filter(function(i){ return i.title === "커튼·블라인드 시공"; })[0];
    let at = anchor ? items.indexOf(anchor) + 1 : -1;
    LALAGRAY_SEED.forEach(function(title){
      if(items.some(function(i){ return i.title === title; })) return;
      const s = byTitle[title];
      if(!s) return;
      const add = Object.assign({}, s, { id:uid(), done:false, doneAt:"" });
      if(at >= 0){ items.splice(at, 0, add); at++; }
      else items.push(add);
    });
  }

  /* v18 — 2026-12-02 성윤 님이 보내신 기준금리 표 반영(기업은행 5년 주기형 4.667% / 국민은행 5년 고정 4.652%).
     예전 기본 메모일 때만 새 문구로 바꾸고, 성윤 님이 직접 고친 메모는 그대로 둔다. */
  const LOAN_RATE_OLD_MEMO = [
    "약 9억 원 예정 · 은행 미정 · 보증금 수령 후 2순위 실행",
    "약 9억 원 예정 · 기업은행 서류 준비 중 · 보증금 수령 후 2순위 실행 · 금리 5년 주기 변동 연 4.665%(가산금리 0.64%, 전일 종가 기준 산정) · 9억 원 원리금균등 월 상환액 약 465만 원(30년) / 약 414만 원(40년)"
  ];
  function applyLoanRate(items){
    const s = defaults().filter(i=>i.title === LOAN_MAIN_TITLE)[0];
    if(!s) return;
    items.forEach(function(it){
      if(it.title !== LOAN_MAIN_TITLE) return;
      const cur = String(it.memo||"");
      if(cur === s.memo) return;
      if(!cur || LOAN_RATE_OLD_MEMO.indexOf(cur) !== -1) it.memo = s.memo;
    });
  }

  /* v13 — 기업은행 서류 사진 원문을 다시 확대해 확인: 소득서류의 홈택스 발급분은 인정되지 않는다("홈택스발급분은 안 됨").
     v12에서 잘못 적힌 문구만 바로잡고, 사용자가 그 밖에 고친 메모는 건드리지 않는다. */
  const LOAN_INCOME_WRONG = "홈택스 발급분도 인정";
  const LOAN_INCOME_RIGHT = "홈택스 발급분은 불가";
  function applyLoanIncomeMemoFix(items){
    items.forEach(it=>{
      if(it.title.indexOf("[주담대 서류] 직장인") !== 0) return;
      const memo = String(it.memo||"");
      if(memo.indexOf(LOAN_INCOME_WRONG) === -1) return;
      it.memo = memo.split(LOAN_INCOME_WRONG).join(LOAN_INCOME_RIGHT);
    });
  }

  /* v17 — 성윤 님이 보내신 서류 5장 반영.
     · 법률사무소 가온 '소유권보존등기 및 취득세 납부 안내' → 등기·취득세 항목을 내 항목으로 올리고
       안내문 기준(84A · 취득세 포함 약 2,200만 원)으로 메모를 보강, '서류 6종 준비' 항목을 새로 넣는다.
     · 분양금 납부 안내(26.12.01 기준) → 자금 계획의 문의처(끝 4자리)와 대납이자 '추후 정산' 안내 보강.
     · 제우스디자인·쾌존·린다데코 계약서 → 시공 범위·품목·A/S 세부를 메모에 반영.
     성윤 님이 직접 고친 메모·금액·날짜는 덮어쓰지 않는다. */
  const GAON_RENAME = {
    "등기 접수 · 법무사 비용": "소유권보존등기 접수 (법률사무소 가온)",
    "취득세·지방교육세 신고·납부": "취득세 신고·납부 (84A, 예상 2,200만)"
  };
  const GAON_DOC_TITLE = "소유권보존등기 서류 6종 준비 (법률사무소 가온)";
  const GAON_REG_TITLE = "소유권보존등기 접수 (법률사무소 가온)";
  const GAON_TITLES = [GAON_DOC_TITLE, GAON_REG_TITLE, "취득세 신고·납부 (84A, 예상 2,200만)"];
  const GAON_OLD_DUE = {
    "소유권보존등기 접수 (법률사무소 가온)": "2026-12-17",
    "취득세 신고·납부 (84A, 예상 2,200만)": "2027-02-15"
  };
  const GAON_OLD_MEMO = {
    "소유권보존등기 접수 (법률사무소 가온)": ["잔금일 접수, 등기필증 수령 방법 확인"],
    "취득세 신고·납부 (84A, 예상 2,200만)": ["취득일부터 60일 이내 · 위택스 또는 구청, 조합 분양 취득가액 기준"]
  };
  /* 계약서에 적힌 업체명 — 비어 있거나 예전 기본값일 때만 채운다. */
  const VENDOR_V17 = {
    "줄눈": { from:["", "업체"], to:"제우스디자인(줄눈)" },
    "쾌존": { from:["", "쾌존"], to:"㈜보강에스티(쾌존)" }
  };
  function applyGaonNotice(items){
    const seed = defaults();
    const seedByTitle = {};
    seed.forEach(s=>{ seedByTitle[s.title] = s; });

    /* 1) 항목명 변경 — 같은 이름이 이미 있으면 건드리지 않은 예전 항목만 정리 */
    Object.keys(GAON_RENAME).forEach(function(oldTitle){
      const newTitle = GAON_RENAME[oldTitle];
      items.slice().forEach(function(it){
        if(it.title !== oldTitle) return;
        const dup = items.filter(function(x){ return x.title === newTitle && x !== it; })[0];
        if(dup){
          const olds = GAON_OLD_MEMO[newTitle] || [];
          const untouched = !it.done && !(it.paidAmount||0) && !(it.remainingAmount||0)
            && (!it.memo || olds.indexOf(it.memo) !== -1);
          if(untouched) items.splice(items.indexOf(it), 1);
          return;
        }
        it.title = newTitle;
        it.cat = "finance";
        it.suggested = false;
      });
    });

    /* 2) 안내문 기준 메모·업체·내 항목 표시 — 직접 고친 메모는 그대로 둔다 */
    GAON_TITLES.forEach(function(title){
      const s = seedByTitle[title];
      if(!s) return;
      const it = items.filter(function(x){ return x.title === title; })[0];
      if(!it){
        const anchor = items.filter(function(x){ return x.title === GAON_REG_TITLE; })[0];
        const at = anchor ? items.indexOf(anchor) : items.length;
        items.splice(at, 0, Object.assign({}, s, { id:uid(), done:false, doneAt:"" }));
        return;
      }
      it.cat = "finance";
      it.suggested = false;
      if(s.vendor && !it.vendor) it.vendor = s.vendor;
      const olds = GAON_OLD_MEMO[title] || [];
      if(s.memo && (!it.memo || olds.indexOf(it.memo) !== -1)) it.memo = s.memo;
      const oldDue = GAON_OLD_DUE[title];
      if(oldDue && it.due === oldDue) it.due = "";
    });

    /* 3) 계약서 업체명 보강 */
    Object.keys(VENDOR_V17).forEach(function(title){
      const v = VENDOR_V17[title];
      items.forEach(function(it){
        if(it.title !== title) return;
        if(v.from.indexOf(String(it.vendor||"")) !== -1) it.vendor = v.to;
      });
    });
  }

  /* v12 — 기업은행 주담대 준비서류 5건(성윤 님이 사진으로 주신 체크리스트).
     서류 항목은 방문·발급 경로별로 묶고, 날짜는 성윤 님이 말씀한 적이 없으므로 넣지 않는다. */
  const LOAN_MAIN_TITLE = "주택담보(잔금)대출 은행 비교·선정 및 실행";
  const LOAN_MAIN_OLD_MEMO = [
    "약 9억 원 예정 · 은행 미정 · 보증금 수령 후 2순위 실행"
  ];
  function applyLoanDocs(items){
    const seed = defaults();
    const seedMain = seed.filter(i=>i.title === LOAN_MAIN_TITLE)[0];

    /* 1) 서류 항목 — 저장값에 없으면 주담대 항목 바로 뒤에 넣는다(이미 있는 항목은 건드리지 않음). */
    const missing = seed
      .filter(i=>i.title.indexOf("[주담대 서류] ") === 0)
      .filter(s=>!items.some(i=>i.title === s.title))
      .map(s=>Object.assign({}, s, { id:uid(), done:false, doneAt:"", due:"" }));
    const main = items.filter(i=>i.title === LOAN_MAIN_TITLE)[0];
    const at = main ? items.indexOf(main) + 1 : 0;
    missing.forEach((it,k)=>{ items.splice(at + k, 0, it); });

    /* 2) 주담대 항목 메모에 '기업은행 서류 준비' 맥락만 보강 — 직접 고친 메모는 그대로 둔다. */
    if(main && seedMain){
      const cur = String(main.memo||"");
      if(cur.indexOf("기업은행") === -1
        && (!cur || cur === seedMain.memo || LOAN_MAIN_OLD_MEMO.indexOf(cur) !== -1)){
        main.memo = seedMain.memo;
      }
    }
  }

  /* v10 — 12/17 입주 자금 계획(분양대금·중도금 상환·전세 보증금·주담대).
     억 단위 자금은 '낸 돈/앞으로 낼 돈'에 넣지 않는다(시공·이사 비용 1,975만 원 합계를 흔들지 않게).
     항목명이 바뀐 두 항목은 새 이름으로 받고, 같은 이름이 이미 있으면 하나로 합진다. */
  const FUND_RENAME = {
    "중도금 이자 상환": "중도금대출 원금·이자 상환 (상도중앙새마을금고)",
    "조합 잔금 납부 및 추가 납부금 확인": "분양대금·옵션·기타입주비용·관리비예치금 납부"
  };
  const FUND_OLD_MEMO = {
    "중도금대출 원금·이자 상환 (상도중앙새마을금고)": ["새마을금고 상도중앙본점 (금액 체크 필요)", "원금 383,910,000원 · 금리 3.86% · 12월 추가이자 약 65~110만 원(11/20 납입 이후 정산 확인)"],
    "중도금 완납 증명서 발급": ["새마을금고 상도중앙본점 중도금·이자 상환 후 수령"],
    "주택담보(잔금)대출 은행 비교·선정 및 실행": ["약 9억 원 규모 예정, 은행 미정 · 금리·한도·인지세·근저당 조건 비교", "약 9억 원 예정, 은행 미정 · 금리·한도·인지세·근저당 조건 비교"],
    "분양대금·옵션·기타입주비용·관리비예치금 납부": ["조합 잔금 및 추가 납부 금액 확인 필요", "분양대금 465,130,000 + 옵션잔금 8,432,000(현대건설) / 기타입주비용 54,810,000 + 대납이자 57,834,879(무궁화신탁) / 관리비예치금 614,000(관리사무소) · 총 586,820,879원"]
  };
  const FUND_TITLES = [
    "전세 보증금 2억 원 수령",
    "주택담보(잔금)대출 은행 비교·선정 및 실행",
    "중도금대출 원금·이자 상환 (상도중앙새마을금고)",
    "중도금 완납 증명서 발급",
    "분양대금·옵션·기타입주비용·관리비예치금 납부"
  ];
  function applyFundPlan(items){
    const seed = defaults();
    const seedByTitle = {};
    seed.forEach(s=>{ seedByTitle[s.title] = s; });

    /* 1) 항목명 변경 — 같은 이름이 이미 있으면 중복 없이 하나만 남긴다. */
    Object.keys(FUND_RENAME).forEach(oldTitle=>{
      const newTitle = FUND_RENAME[oldTitle];
      items.slice().forEach(it=>{
        if(it.title !== oldTitle) return;
        const dup = items.filter(x=>x.title === newTitle && x !== it)[0];
        if(dup){
          /* 이미 새 이름 항목이 있으면, 건드리지 않은 예전 항목만 정리하고
             성윤 님이 직접 고치거나 체크한 항목은 그대로 둔다. */
          const oldMemo = FUND_OLD_MEMO[newTitle] || [];
          const untouched = !it.done && !(it.paidAmount||0) && !(it.remainingAmount||0)
            && (!it.memo || oldMemo.indexOf(it.memo) !== -1);
          if(untouched) items.splice(items.indexOf(it), 1);
          return;
        }
        it.title = newTitle;
        it.cat = "finance";
        it.suggested = false;
      });
    });

    /* 2) 12/17 확정 일정·메모·내 항목 표시 — 성윤 님이 고친 메모는 덮지 않는다. */
    FUND_TITLES.forEach(title=>{
      const s = seedByTitle[title];
      if(!s) return;
      let it = items.filter(i=>i.title === title)[0];
      if(!it){
        items.unshift(Object.assign({}, s, { id:uid(), done:false, doneAt:"" }));
        return;
      }
      it.cat = "finance";
      it.due = s.due || it.due;
      it.suggested = false;
      it.paidAmount = 0;
      it.remainingAmount = 0;
      const olds = FUND_OLD_MEMO[title] || [];
      if(s.memo && (!it.memo || olds.indexOf(it.memo) !== -1)) it.memo = s.memo;
    });
  }

  /* 성윤 님이 '살 것들'로 말한 추가 품목 — 저장값에 없으면 넣는다. */
  const BUY_ADD = ["밥솥", "에어프라이기", "수건", "서율방 매트리스 커버", "안방 TV 이동형 거치대"];
  function applyBuyFix(items){
    const seed = defaults();
    BUY_ADD.forEach(title=>{
      if(items.some(i=>i.title === title)) return;
      const s = seed.filter(i=>i.title === title)[0];
      if(!s) return;
      items.unshift(Object.assign({}, s, { id:uid(), done:false, doneAt:"" }));
    });
  }

  /* 성윤 님이 정한 조명(아르떼미데 톨로메오 메가 플로어, 코오롱몰 장바구니) —
     예전 제안 항목 '조명 교체·추가'가 있으면 그 자리를 구체 항목으로 바꾸고, 없으면 새로 넣는다. */
  const LIGHT_TITLE = "조명 — 아르떼미데 톨로메오 메가 플로어";
  const LIGHT_OLD_TITLES = ["조명 교체·추가", "조명·스탠드 교체"];
  function applyLightFix(items){
    const seed = defaults().filter(i=>i.title === LIGHT_TITLE)[0];
    if(!seed) return;
    let target = null;
    items.forEach(it=>{
      if(!target && LIGHT_OLD_TITLES.indexOf(it.title) !== -1) target = it;
    });
    if(target){
      target.title = LIGHT_TITLE;
      target.cat = "buy";
      target.vendor = seed.vendor || "";
      target.memo = seed.memo || "";
      target.paidAmount = seed.paidAmount || 0;
      target.remainingAmount = seed.remainingAmount || 0;
      target.due = "";
      target.reserved = false;
      target.suggested = false;
      return;
    }
    if(items.some(i=>i.title === LIGHT_TITLE)) return;
    items.unshift(Object.assign({}, seed, { id:uid() }));
  }

  /* 입주청소 선입금 5만 원 — 예전 기본값(낸 돈 0 / 잔금 40만)만 보정한다. */
  function applyDepositFix(items){
    items.forEach(it=>{
      if(it.title !== "입주청소") return;
      if((it.paidAmount||0) === 0 && (it.remainingAmount||0) === 400000){
        it.paidAmount = 50000;
        it.remainingAmount = 350000;
      }
    });
  }

  /* 성윤 님이 말씀하지 않은 날짜 정리(v8 → v9).
     - 확정 5건(12/14 줄눈 · 12/16 입주청소 · 12/17 가구/이삿짐 최종 확인/엘리베이터 재확인)만 날짜를 남긴다.
     - 그 밖에 기본값으로 넣어 두었던 날짜(세탁기 12/18, 유틸리티 12/16 등)는 모두 비운다.
     - 성윤 님이 직접 추가한 항목의 날짜는 성윤 님이 정한 것이므로 건드리지 않는다. */
  function applyDueCleanup(items){
    items.forEach(it=>{
      const fixed = CONFIRMED_DUE[it.title];
      if(fixed){ it.due = fixed; return; }
      it.memo = scrubMemoDate(it.memo);
      if(!Object.prototype.hasOwnProperty.call(V8_SEED_DUE, it.title)) return;
      if(!it.due) return;
      if(it.due === V8_SEED_DUE[it.title] || it.due === "2026-12-15") it.due = "";
    });
  }

  /* v11 — 2026-12-18(금) 확정 일정(윙티비 문자): 오전 인터넷 이전설치 연결 → 오후 거실 무타공 TV 방문 시공.
     이 두 항목만 날짜를 넣고, 메모에 12/18 안내가 아직 없으면 짧게 덧붙인다(성윤 님이 고친 메모 본문은 그대로 둔다). */
  const SCHED_1218 = {
    "거실 무타공 TV": "🗓 12/18(금) 오후 방문 시공",
    "인터넷 이전설치": "🗓 12/18(금) 오전 10시 연결"
  };
  function applySchedule1218(items){
    Object.keys(SCHED_1218).forEach(function(title){
      const it = items.filter(i=>i.title === title)[0];
      if(!it) return;
      it.due = "2026-12-18";
      it.reserved = true;
      it.done = false;
      it.doneAt = "";
      if(String(it.memo||"").indexOf("12/18") === -1){
        it.memo = (it.memo ? it.memo + " · " : "") + SCHED_1218[title];
      }
    });
  }

  /* v16 — LG유플러스 홈서비스 알림톡(11-27): 이사할 때 챙길 LG U+ 단말 6개.
     저장값에 없으면 이사 당일 목록('공유기·셋톱박스 반납' 뒤)에 넣는다(이미 있으면 건드리지 않음). */
  const UPLUS_TITLE = "LG U+ 단말 6개 챙기기 (이사 당일 지참)";
  function applyUplusDevices(items){
    if(items.some(i=>i.title === UPLUS_TITLE)) return;
    const seed = defaults().filter(i=>i.title === UPLUS_TITLE)[0];
    if(!seed) return;
    const anchor = items.filter(i=>i.title === "공유기·셋톱박스 반납")[0];
    const at = anchor ? items.indexOf(anchor) + 1 : 0;
    items.splice(at, 0, Object.assign({}, seed, { id:uid(), done:false, doneAt:"" }));
  }

  /* 메모에 임의로 적어 둔 설치·시공 예정 날짜 문구를 지운다(법정 기한 설명은 그대로 둔다). */
  const MEMO_DATE_PATTERNS = [
    /\s*·?\s*🗓\s*\d{1,2}\/\d{1,2}(\([월화수목금토일]\))?[^·\n]*?(예정|설치|시공)/g
  ];
  function scrubMemoDate(memo){
    let m = String(memo || "");
    MEMO_DATE_PATTERNS.forEach(function(re){ m = m.replace(re, ""); });
    return m.replace(/\.\s*$/, "").trim();
  }

  /* 실제 시공·설치 전인데 완료로 체크돼 있던 항목은 체크를 풀고 '예약완료'로 표시한다. */
  function applyReservedFix(items){
    items.forEach(it=>{
      if(RESERVED_TITLES.indexOf(it.title) === -1) return;
      it.done = false;
      it.doneAt = "";
      it.reserved = true;
    });
  }

  /* 기본 체크리스트에 미리 넣어 둔 항목 중 성윤 님이 직접 말하지 않은 것은 '추천 제안',
     성윤 님이 직접 추가한 항목은 '내 항목'으로 표시한다. */
  function applySuggestedFix(items){
    const seed = defaults();
    const seedByTitle = {};
    seed.forEach(s=>{ seedByTitle[s.title] = s; });
    items.forEach(it=>{
      const s = seedByTitle[it.title];
      if(!s){ it.suggested = false; return; }
      it.suggested = !!s.suggested;
    });
  }
  function normalize(i){
    /* 예전 버전 호환 — 단일 금액(amount)만 있던 항목은 낸 돈/앞으로 낼 돈으로 옮긴다.
       이미 완료한 항목은 낸 돈, 아직 안 한 항목은 앞으로 낼 돈으로 본다. */
    const legacy = Math.max(0, Number(i.amount) || 0);
    const hasNew = (i.paidAmount !== undefined && i.paidAmount !== null)
                || (i.remainingAmount !== undefined && i.remainingAmount !== null);
    let paid = Math.max(0, Number(i.paidAmount) || 0);
    let remain = Math.max(0, Number(i.remainingAmount) || 0);
    if(!hasNew && legacy){
      if(i.done) paid = legacy; else remain = legacy;
    }
    return {
      id: i.id || uid(),
      cat: CATS.some(c=>c.id===i.cat) ? i.cat : "admin",
      title: String(i.title||"").slice(0,90),
      vendor: String(i.vendor||"").slice(0,60),
      memo: String(i.memo||"").slice(0,400),
      paidAmount: paid,
      remainingAmount: remain,
      due: /^\d{4}-\d{2}-\d{2}$/.test(i.due||"") ? i.due : "",
      done: !!i.done,
      reserved: !!i.reserved,
      suggested: !!i.suggested,
      doneAt: i.doneAt || (i.done ? new Date().toISOString() : "")
    };
  }
  function save(){
    try{
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ v:DATA_VERSION, items:state.items, savedAt:new Date().toISOString() }));
      flashSaved();
    }catch(e){
      const el = document.getElementById("savedAt");
      if(el){ el.textContent = "저장 실패 — 브라우저 저장 공간을 확인해 주세요"; }
    }
  }
  let flashTimer = null;
  function flashSaved(){
    const el = document.getElementById("savedAt");
    if(!el) return;
    el.textContent = "저장됨 " + timeLabel(new Date());
    el.classList.add("flash");
    clearTimeout(flashTimer);
    flashTimer = setTimeout(()=>el.classList.remove("flash"), 1200);
  }
  function timeLabel(d){
    return String(d.getHours()).padStart(2,"0") + ":" + String(d.getMinutes()).padStart(2,"0");
  }

  /* ─────────── 날짜 유틸 ─────────── */
  function kstToday(){
    const p = new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Seoul",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
    const [y,m,d] = p.split("-").map(Number);
    return new Date(Date.UTC(y,m-1,d));
  }
  function ymdToUTC(s){
    const [y,m,d] = s.split("-").map(Number);
    return new Date(Date.UTC(y,m-1,d));
  }
  function daysBetween(from,to){
    return Math.round((to.getTime()-from.getTime())/86400000);
  }
  function won(n){
    if(!n) return "";
    return n.toLocaleString("ko-KR") + "원";
  }
  function wonOrZero(n){
    return won(n) || "0원";
  }
  function shortDate(s){
    const p = s.split("-");
    return Number(p[1]) + "." + Number(p[2]);
  }

  /* ─────────── D-Day ─────────── */
  function renderDday(){
    const today = kstToday();
    const target = ymdToUTC(MOVE_DATE);
    const left = daysBetween(today, target);
    const num = document.getElementById("ddayNum");
    const note = document.getElementById("ddayNote");
    const box = document.getElementById("ddayBox");
    const sub = document.getElementById("daysLeftSub");
    if(left > 0){
      num.textContent = "D-" + left;
      note.textContent = "2026.12.17 (목)";
      sub.textContent = "이사까지 " + left + "일";
    }else if(left === 0){
      num.textContent = "D-DAY";
      note.textContent = "오늘이 이사날";
      sub.textContent = "오늘 · 엘리베이터 15:00~18:00";
      box.style.background = "linear-gradient(140deg,#ffffff,#eafaf4)";
      box.style.borderColor = "#c6edd9";
      num.style.color = "#0b7a51";
    }else{
      num.textContent = "D+" + Math.abs(left);
      note.textContent = "이사 완료";
      sub.textContent = "이사 " + Math.abs(left) + "일 지남";
      box.style.background = "linear-gradient(140deg,#ffffff,#f4f6fb)";
      num.style.color = "#6b7688";
    }
  }

  /* ─────────── 렌더 ─────────── */
  function matches(i){
    if(ui.onlyTodo && i.done) return false;
    if(ui.owner === "mine" && i.suggested) return false;
    if(ui.owner === "sug" && !i.suggested) return false;
    if(ui.cat !== "all" && i.cat !== ui.cat) return false;
    if(ui.q){
      const hay = (i.title + " " + (i.vendor||"") + " " + i.memo).toLowerCase();
      if(!hay.includes(ui.q)) return false;
    }
    return true;
  }

  function sorted(list){
    return list.slice().sort((a,b)=>{
      if(a.done !== b.done) return a.done ? 1 : -1;
      if(a.due && b.due && a.due !== b.due) return a.due < b.due ? -1 : 1;
      if(a.due && !b.due) return -1;
      if(!a.due && b.due) return 1;
      return 0;
    });
  }

  function render(){
    renderDday();
    renderProgress();
    renderMoney();
    renderFundTop();
    renderChips();
    renderOwnerChips();
    renderSections();
    renderMoneyView();
    renderTimeline();
  }

  function renderProgress(){
    const total = state.items.length;
    const done = state.items.filter(i=>i.done).length;
    const pct = total ? Math.round(done/total*100) : 0;
    document.getElementById("progCount").textContent = done + " / " + total;
    document.getElementById("progPct").textContent = pct;
    document.getElementById("cardPct").textContent = pct + "%";
    document.getElementById("cardDone").textContent = done + " / " + total + " 항목 완료";
    const fill = document.getElementById("progFill");
    fill.style.width = pct + "%";
    const bar = document.getElementById("progBar");
    bar.setAttribute("aria-valuenow", String(pct));

    let msg;
    if(!total) msg = "항목이 없습니다. ＋ 항목 추가로 시작해 보세요.";
    else if(done === total) msg = "모두 완료 🎉 이제 이사만 남았습니다.";
    else msg = "남은 항목 " + (total-done) + "개 · 오늘 처리할 것부터 위에 모아 두었습니다.";
    document.getElementById("progMsg").textContent = msg;

    const mine = state.items.filter(i=>!i.suggested).length;
    const split = document.getElementById("progSplit");
    if(split) split.textContent = total
      ? "🙋 내 항목 " + mine + " · 💡 추천 제안 " + (total-mine)
      : "";
  }

  function renderMoney(){
    let paid = 0, remain = 0, paidN = 0, remainN = 0, moneyN = 0;
    state.items.forEach(i=>{
      const p = Math.max(0, i.paidAmount || 0);
      const r = Math.max(0, i.remainingAmount || 0);
      if(p) { paid += p; paidN++; }
      if(r) { remain += r; remainN++; }
      if(p || r) moneyN++;
    });
    const total = paid + remain;
    const pct = total ? Math.round(paid / total * 100) : 0;

    document.getElementById("sumPaid").textContent = wonOrZero(paid);
    document.getElementById("sumRemain").textContent = wonOrZero(remain);
    document.getElementById("sumTotal").textContent = wonOrZero(total);
    document.getElementById("sumPaidSub").textContent = paidN + "개 항목";
    document.getElementById("sumRemainSub").textContent = remainN + "개 항목";
    document.getElementById("sumTotalSub").textContent = total
      ? moneyN + "개 항목 기준 · 낸 돈 + 앞으로 낼 돈"
      : "금액을 적으면 바로 집계됩니다";

    const fill = document.getElementById("msFill");
    fill.style.width = pct + "%";
    document.getElementById("msBar").setAttribute("aria-valuenow", String(pct));
    document.getElementById("msRatio").textContent = total
      ? "전체 금액 중 낸 돈 " + pct + "% · 앞으로 낼 돈 " + (100-pct) + "%"
      : "전체 금액 중 낸 돈 0%";
    document.getElementById("msCount").textContent = "금액 적은 항목 " + moneyN + "개";
  }

  /* 상단 요약 — 아파트 계약·입주 자금(12/17)을 이사·시공 비용과 분리해 보여 준다. */
  function renderFundTop(){
    const n = fundNumbers();
    const set = function(id, txt){ const el = document.getElementById(id); if(el) el.textContent = txt; };
    set("ftIn", won(n.inflow));
    set("ftInSub", "본동삼성래미안 보증금 " + eokText(FUND.deposit) + " + 주담대 " + eokText(FUND.loan) + "(예정)");
    set("ftOut", "약 " + eokText(n.out));
    set("ftOutSub", "확정 " + won(n.trust) + " + 취득세 등 " + manwon(FUND.tax) + " · 중도금은 12/17까지 이자 포함");
    set("ftNet", "약 " + manwon(n.net));
    set("ftNetSub", "이사·가구 " + manwon(n.dayPay) + "까지 빼고 · " + won(n.net));
    set("ftNote", "이사·가구 " + manwon(n.dayPay) + "을 빼지 않으면 약 " + eokText(n.inflow - n.out) + " · 중도금 상환액 " + won(FUND.midPay) + "은 12/17까지 이자 " + won(FUND.midInterest) + " 포함 확정액 · 12/17 오전 새마을금고에 전화해 가상계좌 발급 후 상환");
  }

  function renderChips(){
    const box = document.getElementById("chips");
    const total = state.items.length;
    const done = state.items.filter(i=>i.done).length;
    let html = chipHTML("all","전체",done,total,"🗂");
    CATS.forEach(c=>{
      const list = state.items.filter(i=>i.cat===c.id);
      html += chipHTML(c.id,c.name,list.filter(i=>i.done).length,list.length,c.icon);
    });
    box.innerHTML = html;
  }
  function chipHTML(id,label,done,total,icon){
    const active = ui.cat === id ? " active" : "";
    return '<button class="chip'+active+'" type="button" role="tab" aria-selected="'+(ui.cat===id)+'" data-cat="'+id+'">'
      + '<span aria-hidden="true">'+icon+'</span>'+label
      + '<span class="n">'+done+'/'+total+'</span></button>';
  }

  function renderOwnerChips(){
    const box = document.getElementById("ownerChips");
    if(!box) return;
    const total = state.items.length;
    const mine = state.items.filter(i=>!i.suggested).length;
    const mk = (id,label,n)=> '<button class="chip'+(ui.owner===id?' active':'')+'" type="button" role="tab" aria-selected="'+(ui.owner===id)+'" data-owner="'+id+'">'
      + label + '<span class="n">'+n+'</span></button>';
    box.innerHTML = mk("all","전체",total) + mk("mine","🙋 내 항목",mine) + mk("sug","💡 추천 제안",total-mine);
  }

  function renderSections(){
    const root = document.getElementById("sections");
    const today = kstToday();
    let html = "";
    let shown = 0;

    CATS.forEach(cat=>{
      const all = state.items.filter(i=>i.cat===cat.id);
      const list = sorted(all.filter(matches));
      if(!list.length) return;
      shown += list.length;
      const doneCount = all.filter(i=>i.done).length;
      const full = all.length > 0 && doneCount === all.length;

      html += '<section class="cat" data-cat="'+cat.id+'">'
        + '<div class="cat-head">'
        +   '<span class="ic" aria-hidden="true">'+cat.icon+'</span>'
        +   '<div class="cat-title"><div class="row"><h2>'+esc(cat.name)+'</h2></div>'
        +     '<p class="sub">'+esc(cat.hint)+'</p></div>'
        +   '<span class="spacer"></span>'
        +   '<span class="cnt'+(full?' full':'')+'">'+doneCount+' / '+all.length+'</span>'
        + '</div><ul class="items">';

      list.forEach(i=>{
        html += itemHTML(i, today);
      });

      html += '</ul></section>';
    });

    if(ui.owner === "sug"){
      html = '<div class="hintbar">💡 <b>추천 제안</b>은 성윤 님이 말씀하지 않아 제가 미리 넣어 둔 항목입니다. 필요 없는 항목은 🗑 로 지우고, 그대로 쓸 항목은 <b>🙋 내 항목으로</b>를 눌러 주세요.</div>' + html;
    }

    if(!shown){
      const searching = ui.q || ui.onlyTodo || ui.cat !== "all" || ui.owner !== "all";
      html = '<div class="empty"><span class="big">'+(searching?'🔎':'🌱')+'</span>'
        + (searching ? '조건에 맞는 항목이 없습니다. 검색어나 필터를 바꿔 보세요.' : '아직 항목이 없습니다. <b>＋ 항목 추가</b>로 하나씩 채워 보세요.')
        + '</div>';
    }
    root.innerHTML = html;
  }

  function itemHTML(i, today){
    const cls = i.done ? "item done" : "item";
    let dueHTML = "";
    if(i.due){
      let dcls = "due";
      let label = shortDate(i.due);
      if(!i.done){
        const diff = daysBetween(today, ymdToUTC(i.due));
        if(diff < 0){ dcls = "due soon"; label = shortDate(i.due) + " 지남"; }
        else if(diff === 0){ dcls = "due soon"; label = "오늘"; }
        else if(diff <= 3){ dcls = "due soon"; label = shortDate(i.due) + " (D-" + diff + ")"; }
      }
      dueHTML = '<span class="'+dcls+'" title="일정 '+i.due+'">📅 '+label+'</span>';
    }
    return '<li class="'+cls+'" data-id="'+i.id+'">'
      + '<label class="check"><input type="checkbox" '+(i.done?'checked':'')+' data-act="toggle" aria-label="'+escAttr(i.title)+'">'
      +   '<span class="box" aria-hidden="true"></span></label>'
      + '<div class="body">'
      +   '<div class="title-row">'
      +     '<span class="title">'+esc(i.title)+'</span>'
      +     (i.vendor ? '<span class="vendor" title="업체명">🏢 '+esc(i.vendor)+'</span>' : '')
      +     (i.done ? '<span class="tag">✅ 완료</span>' : (paidPending(i) ? '<span class="tag pay" title="결제 완료 · 배송·설치 전 · 설치 후 체크">💳 결제완료</span>' : (i.reserved ? '<span class="tag res" title="예약만 끝남 · 시공·설치 후 체크">📌 예약완료</span>' : '')))
      +     (i.suggested ? '<span class="tag sug" title="제가 제안한 항목">💡 추천 제안</span>' : '')
      +     dueHTML
      +     (i.suggested ? '<button class="mini-own" type="button" data-act="own" title="내 항목으로 옮기기">🙋 내 항목으로</button>' : '')
      +   '</div>'
      +   (i.memo ? '<p class="memo">'+esc(i.memo)+'</p>' : '')
      + '</div>'
      + moneyHTML(i)
      + '<div class="acts">'
      +   '<button class="icon-btn" type="button" data-act="edit" title="수정" aria-label="'+escAttr(i.title)+' 수정">✎</button>'
      +   '<button class="icon-btn del" type="button" data-act="del" title="삭제" aria-label="'+escAttr(i.title)+' 삭제">🗑</button>'
      + '</div></li>';
  }

  function moneyHTML(i){
    const p = Math.max(0, i.paidAmount || 0);
    const r = Math.max(0, i.remainingAmount || 0);
    if(!p && !r) return "";
    let h = '<div class="money-col">';
    if(p) h += '<span class="m paid" title="계약금 등 이미 낸 돈"><span class="lb">낸 돈</span>'+won(p)+'</span>';
    if(r) h += '<span class="m remain" title="앞으로 낼 돈(잔금)"><span class="lb">잔금</span>'+won(r)+'</span>';
    return h + '</div>';
  }

  function esc(s){
    return String(s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  function escAttr(s){ return esc(s); }

  /* ─────────── 날짜별 일정(타임라인) 뷰 ─────────── */
  /* 12월 핵심 6일 — 늘 맨 위에 한눈에 보여 준다 */
  const TL_KEY_DAYS = [
    { due:"2026-12-14", t:"라라그레이 실측 · 줄눈 시공", m:"10:00 중문·커튼 실측 → 11:00 ~ 17:00 줄눈" },
    { due:"2026-12-15", t:"🎨 탄성코트 (프리미엄 실리카)", m:"12/15 요청 · 안방발코니·세탁실·실외기실·대피실 · 계약금 5만 / 잔금 30만" },
    { due:"2026-12-16", t:"입주청소", m:"총 40만 원 · 12/16 시공" },
    { due:"2026-12-17", t:"이사 · 가구 오전", m:"오전 ☎ 가상계좌 발급 → 자금 정산 → 가구 → 15:00 이삿짐 · 📡 LG U+ 단말 6개", move:true },
    { due:"2026-12-18", t:"인터넷 · TV · 정수기 · 조명", m:"오전 10시 LG U+ 연결 → 오후 TV 시공 · 💧 LG 정수기 설치(전날 12/17 해피콜) · 💡 르위켄 조명 배송·설치" },
    { due:"2026-12-19", t:"🌀 거실 실링팬 · 도배 (루씨에어 코타라 IoT)", m:"바람나라 · 12/19(토) · 총 119만 / 계약금 45만 납부 · 잔금 74만" }
  ];
  /* 일정을 일부러 비워 둔 날 — 항목이 없어도 카드로 보여 준다 */
  const TL_EMPTY_DAYS = {};
  const TL_DAY_NOTE = {
    "2026-12-15": "🎨 탄성코트(프리미엄 실리카) 시공 — 안방발코니·세탁실·실외기실·대피실 · 총 350,000원(계약금 5만 납부 완료 / 잔금 30만) · 📌 12/12 계약, 12/15 요청(계약서 '작업자 상의')입니다. · 🚪 실외기실이 너무 좁아 작업자가 입실하지 못하면 그곳만 시공에서 빠질 수 있으니, 오면 실외기실 포함 여부를 먼저 확인하세요. · 🧾 계약서에 '부가세 별도'가 인쇄되어 있어 현장에서 부가세를 더 요구할 수 있습니다 — 잔금 30만 원에 부가세가 포함인지 확인하세요. · ⏰ 작업자 방문 시간을 미리 확인하세요(계약 취소 시 계약금 5만 원은 환불되지 않습니다).",
    "2026-12-14": "🏠 라라그레이가 오전 10시에 중문·커튼 실측을 하러 옵니다. 실측은 시공이 아니고, 커튼·블라인드와 중문 시공·납품일은 실측 뒤에 정해집니다. · 🔧 이어서 11:00 ~ 17:00 제우스디자인 줄눈 시공 — 실측이 끝난 뒤 줄눈 기사님이 오도록 시간이 겹치지 않는지 확인하세요.",
    "2026-12-17": "🛗 도착지 엘리베이터 15:00 ~ 18:00 예약 — 가구(소파·식탁·침대) 설치는 그 전 오전에 먼저 끝냅니다. · ⏰ 12/17 오전 상도중앙새마을금고(끝 3888)에 전화해 가상계좌를 먼저 발급받으세요 — 가상계좌가 없으면 중도금 상환이 안 됩니다. · 🏦 자금은 ① 보증금 2억 수령 → ② 주담대 9억 실행 → ③ 가상계좌로 중도금 384,559,590원(12/17까지 이자 포함) 상환·완납증명서 → ④ 잔금·기타 586,820,879원 납부 순서로 움직입니다. · 📡 LG U+ 단말 6개(셋탑박스 UHD3 ×2 · WiFi폰 Dock OTT 리모컨 ×2 · 유선홈GW HGWD-1G ×1 · 기가 Wi-Fi GAPM-7100 ×1)는 구 집에서 새 집으로 가져갑니다 — 유선홈GW는 분실하기 쉬우니 세대 단자함·벽면 매립함까지 꼭 확인하세요.",
    "2026-12-19": "🌀 바람나라가 거실 실링팬(루씨에어 코타라 IoT)과 도배를 12/19(토)에 함께 시공합니다 — 총 1,190,000원(코타라 IoT 89만 + 도배 25만 + 추가 3만 + 출장비 2만), 12/12에 계약금 45만 원을 송금했고 잔금 74만 원이 남았습니다. · ⏰ 방문 시간은 아직 정해지지 않았습니다 — 며칠 전 업체에 오전·오후 중 언제인지 확인하고, 도배가 함께 들어가니 시공 후 건조·입주 동선을 생각해 두세요. · 🚚 하루 전인 12/18(금)에는 LG 정수기 설치와 르위켄 조명 배송·설치, 거실 무타공 TV 시공이 몰려 있고, 전날 12/17(목)에는 가구 배치가 끝납니다 — 실링팬·도배 자리에 가구·TV가 먼저 놓이면 작업이 어려우니 가구 위치를 비워 두거나 옮길 수 있게 잡아 두세요. · 🧾 잔금 74만 원은 시공을 확인한 뒤 지급하세요.",
    "2026-12-18": "📶 12/18(금) 오전 10시 인터넷 이전설치 설치 확정 (통신사 LG U+) — 10시에 인터넷 연결 → 오후 거실 무타공 TV(윙티비) 방문 시공. 이사·TV배송·인터넷 설치가 끝난 뒤에 깔끔하게 시공합니다. · 💧 LG 정수기 설치 — 시간은 아직 미정이고 전날 12/17에 설치 기사님이 해피콜 전화를 주시면 그때 시간이 정해집니다(받을 수 있는 시간대를 미리 정해 두세요). · 💳 LG 정수기 제휴카드 신청 완료 — 전월 실적 40만 원을 채우면 2만 원 할인되어 월 9천 원대 납부 예정입니다. · 💡 르위켄 아르떼미데 톨로메오 메가 42cm 배송·설치도 12/18(금) 예정 — 설치가 끝나면 르위켄 채팅/1:1문의로 구매확정을 요청해야 적립금 30만 원이 지급됩니다. · 📡 지참·확인할 LG U+ 단말 6개: 셋탑박스 UHD3 ×2 · WiFi폰 Dock OTT 리모컨(임대·오성전자) ×2 · 유선홈GW HGWD-1G ×1 · 기가 Wi-Fi GAPM-7100 ×1 — 유선홈GW는 분실 주의(세대 단자함·벽면 매립함). · ☎ 당일 아침 기사님 배정 후 연락 오니 특별히 피해야 하는 시간이 있으면 미리 남겨 두세요. · AI셋탑·원커넥터·게임기 등 추가장비는 비용이 더 붙고, 70인치 이상 TV는 탈부착 시 도움이 필요합니다."
  };

  const WD_KO = ["일","월","화","수","목","금","토"];

  /* 12/17 당일 자금 순서 — 목록에서도 이 순서대로 보이게 한다. */
  const FUND_SEQ = {
    "전세 보증금 2억 원 수령": { n:1, chip:"① 보증금 수령" },
    "주택담보(잔금)대출 은행 비교·선정 및 실행": { n:2, chip:"② 주담대 실행" },
    "중도금 가상계좌 발급 전화 (상도중앙새마을금고)": { n:3, chip:"③ 가상계좌 발급" },
    "중도금대출 원금·이자 상환 (상도중앙새마을금고)": { n:4, chip:"③ 중도금 상환" },
    "중도금 완납 증명서 발급": { n:5, chip:"④ 완납증명서" },
    "분양대금·옵션·기타입주비용·관리비예치금 납부": { n:6, chip:"⑤ 잔금·기타 납부" }
  };

  function weekdayOf(ymd){ return WD_KO[ymdToUTC(ymd).getUTCDay()]; }
  function relLabel(ymd, today){
    const diff = daysBetween(today, ymdToUTC(ymd));
    if(diff > 0) return "D-" + diff;
    if(diff === 0) return "오늘";
    return "D+" + Math.abs(diff);
  }
  function hhmmToMin(s){
    const p = String(s).split(":");
    return (Number(p[0])||0)*60 + (Number(p[1])||0);
  }
  /* 제목·메모에 적힌 시간(오전/오후 포함)을 정렬·표시용으로 뽑아낸다 */
  function itemTimeOf(i){
    const hay = (i.title||"") + " " + (i.memo||"");
    /* ① 10:00 ~ 11:00 같은 시간 범위 ② 오전 10시 같은 시각 ③ 10시 ④ 오전/오후만 */
    const m = hay.match(/(\d{1,2}:\d{2})\s*[~∼\-–]\s*(\d{1,2}:\d{2})|(오전|오후)\s*(\d{1,2})시|(\d{1,2})시|(오전|오후)/);
    if(!m) return { label:"", rank: 24*60 };
    if(m[1]) return { label:m[1] + " ~ " + m[2], rank: hhmmToMin(m[1]) };
    if(m[4]){
      const h = Number(m[4]) % 12 + (m[3] === "오후" ? 12 : 0);
      return { label:m[3] + " " + m[4] + "시", rank: h*60 };
    }
    if(m[5]) return { label:m[5] + "시", rank: (Number(m[5]) % 24) * 60 };
    if(m[6]) return { label:m[6], rank: m[6] === "오전" ? 8*60 : 15*60 };
    return { label:"", rank: 24*60 };
  }

  function renderTimeline(){
    const tv = document.getElementById("timelineView");
    if(!tv) return;
    const today = kstToday();
    const dated = state.items.filter(i=>!!i.due);
    const byDate = {};
    dated.forEach(i=>{ (byDate[i.due] = byDate[i.due] || []).push(i); });
    Object.keys(byDate).forEach(d=>{
      byDate[d].sort((a,b)=>{
        const sa = FUND_SEQ[a.title], sb = FUND_SEQ[b.title];
        if(sa || sb){
          if(sa && sb) return sa.n - sb.n;
          return sa ? -1 : 1;
        }
        const ta = itemTimeOf(a), tb = itemTimeOf(b);
        if(ta.rank !== tb.rank) return ta.rank - tb.rank;
        if(a.done !== b.done) return a.done ? 1 : -1;
        if(a.suggested !== b.suggested) return a.suggested ? 1 : -1;
        return a.title < b.title ? -1 : 1;
      });
    });
    const dates = Object.keys(byDate);
    Object.keys(TL_EMPTY_DAYS).forEach(d=>{ if(dates.indexOf(d) === -1) dates.push(d); });
    dates.sort();

    let html = '<div class="mv-head">'
      + '<div><h2 class="t">📅 날짜별 일정</h2>'
      + '<p class="s">일정이 잡힌 항목 <b>' + dated.length + '개</b>를 날짜순으로 모았습니다 · 12/14 라라그레이 실측·줄눈 → 12/15 탄성코트 → 12/16 입주청소 → 12/17 이사 → 12/18 인터넷·무타공 TV·정수기·조명 → 12/19 실링팬·도배</p></div>'
      + '<div class="mv-badge">이사까지<b>' + relLabel(MOVE_DATE, today) + '</b></div>'
      + '</div>';

    html += '<div class="tl-key">';
    TL_KEY_DAYS.forEach(k=>{
      html += '<div class="kc' + (k.empty ? ' off' : '') + (k.move ? ' move' : '') + '">'
        + '<div class="d">' + shortDate(k.due) + ' (' + weekdayOf(k.due) + ')<em>' + relLabel(k.due, today) + '</em></div>'
        + '<div class="t">' + esc(k.t) + '</div>'
        + '<div class="m">' + esc(k.m) + '</div>'
        + '</div>';
    });
    html += '</div>';

    if(!dates.length){
      html += '<div class="tl-empty">일정이 잡힌 항목이 없습니다.<br>항목의 ✎ 를 눌러 <b>일정</b>을 적으면 날짜별로 여기에 모입니다.</div>';
      tv.innerHTML = html;
      return;
    }

    html += '<div class="tl-days">';
    dates.forEach(d=>{
      const dayItems = byDate[d] || [];
      const doneN = dayItems.filter(i=>i.done).length;
      const isMove = d === MOVE_DATE;
      html += '<section class="tl-day' + (dayItems.length ? '' : ' off') + (isMove ? ' move' : '') + '">'
        + '<div class="tl-date"><b>' + shortDate(d) + '</b><span>' + weekdayOf(d) + '요일</span>'
        +   '<em class="' + (relLabel(d, today) === '오늘' ? 'on' : '') + '">' + relLabel(d, today) + '</em></div>'
        + '<div class="tl-main">';
      if(isMove) html += '<span class="tl-movebadge">🚚 이사 당일 · 엘리베이터 15:00 ~ 18:00</span>';
      if(dayItems.length){
        html += '<ul class="tl-list">';
        dayItems.forEach(i=>{ html += timelineItemHTML(i); });
        html += '</ul>';
        if(dayItems.length > 1) html += '<div class="tl-daycnt">' + doneN + ' / ' + dayItems.length + ' 완료</div>';
      } else {
        const emp = TL_EMPTY_DAYS[d] || { title:"일정 없음", note:"" };
        html += '<div class="tl-none"><b>' + esc(emp.title) + '</b>'
          + (emp.note ? '<span>' + esc(emp.note) + '</span>' : '') + '</div>';
      }
      if(TL_DAY_NOTE[d]) html += '<p class="tl-note">' + esc(TL_DAY_NOTE[d]) + '</p>';
      html += '</div></section>';
    });
    html += '</div>';

    /* 날짜 미정 항목 — 타임라인에는 날짜가 정해진 것만 올리고, 나머지는 개수만 접어 둔다. */
    const undated = state.items.filter(i=>!i.due);
    if(undated.length){
      html += '<details class="tl-undated">'
        + '<summary>🗓 날짜 미정 <b>' + undated.length + '개</b>'
        +   '<span class="u-sub">성윤 님이 날짜를 말씀하신 항목만 위에 표시합니다 · 펼쳐서 확인</span></summary>'
        + '<ul>' + undated.map(i=>'<li><span class="u-t">' + esc(i.title) + '</span>'
        +   (i.done ? '<span class="tag">✅ 완료</span>' : (paidPending(i) ? '<span class="tag pay">💳 결제완료</span>' : (i.reserved ? '<span class="tag res">📌 예약완료</span>' : '')))
        +   (i.suggested ? '<span class="tag sug">💡 추천 제안</span>' : '') + '</li>').join('') + '</ul>'
        + '</details>';
    }

    html += '<div class="tl-foot">'
      + '<p>🙋 내 항목과 💡 추천 제안을 날짜순으로 함께 보여 줍니다 · 체크박스로 바로 완료 처리하고 ✎ 로 수정할 수 있습니다.</p>'
      + '<button class="btn" type="button" data-act="backlist">← 체크리스트로 돌아가기</button>'
      + '</div>';

    tv.innerHTML = html;
  }

  function timelineItemHTML(i){
    const t = itemTimeOf(i);
    const seq = FUND_SEQ[i.title];
    return '<li class="tl-item' + (i.done ? ' done' : '') + '" data-id="' + i.id + '">'
      + '<label class="check"><input type="checkbox" ' + (i.done?'checked':'') + ' data-act="toggle" aria-label="' + escAttr(i.title) + '"><span class="box" aria-hidden="true"></span></label>'
      + '<div class="tl-body">'
      +   '<div class="tl-title">'
      +     (seq ? '<span class="tl-seq">' + esc(seq.chip) + '</span>' : (t.label ? '<span class="tl-time">⏰ ' + esc(t.label) + '</span>' : ''))
      +     '<span class="title">' + esc(i.title) + '</span>'
      +     (i.vendor ? '<span class="vendor" title="업체명">🏢 ' + esc(i.vendor) + '</span>' : '')
      +     (i.done ? '<span class="tag">✅ 완료</span>' : (paidPending(i) ? '<span class="tag pay" title="결제 완료 · 배송·설치 전 · 설치 후 체크">💳 결제완료</span>' : (i.reserved ? '<span class="tag res" title="예약만 끝남 · 시공·설치 후 체크">📌 예약완료</span>' : '')))
      +     (i.suggested ? '<span class="tag sug" title="제가 제안한 항목">💡 추천 제안</span>' : '')
      +   '</div>'
      +   (i.memo ? '<p class="memo">' + esc(i.memo) + '</p>' : '')
      + '</div>'
      + '<button class="icon-btn" type="button" data-act="edit" title="수정" aria-label="' + escAttr(i.title) + ' 수정">✎</button>'
      + '</li>';
  }

  /* ─────────── 비용·결제 내역 뷰 ─────────── */
  function itemTotal(i){ return Math.max(0, i.paidAmount||0) + Math.max(0, i.remainingAmount||0); }

  /* ── 12/17 입주 자금 계획 카드 ── */
  function manwon(n){ return Math.round(n/10000).toLocaleString("ko-KR") + "만 원"; }
  function eokText(n){
    const e = Math.floor(n/100000000);
    const m = Math.round((n % 100000000)/10000);
    if(!e) return manwon(n);
    return e + "억" + (m ? " " + m.toLocaleString("ko-KR") + "만" : "") + " 원";
  }
  function fundNumbers(){
    const inflow = FUND.deposit + FUND.loan;
    const trust = FUND.out.filter(o=>!o.est).reduce((s,o)=> s + (o.amt||0), 0);
    const dayPay = FUND.day.reduce((s,o)=> s + o.amt, 0);
    /* 중도금 상환액에 12/17까지 이자가 포함되어 있으므로 12월 이자를 따로 더하지 않는다. */
    const out = trust + FUND.tax;
    const net = inflow - out - dayPay;
    return {
      inflow: inflow, trust: trust, dayPay: dayPay,
      out: out, net: net,
      outMin: out, outMax: out,
      netMin: net, netMax: net
    };
  }
  /* 소유권보존등기·취득세 안내 카드 (법률사무소 가온) — 84A 기준 */
  function gaonCardHTML(){
    const docs = [
      "주민등록초본 1통 — 주민등록번호 전체공개 · 주소변동사항 5년 포함",
      "도장 (막도장 가능)",
      "신분증 사본",
      "분양대금 완납증명서",
      "조합원 분양계약서 · 옵션계약서 원본",
      "전매세대는 매매계약서 원본 + 거래신고필증"
    ].map(function(d,i){ return '<li><span>' + (i+1) + '. ' + esc(d) + '</span></li>'; }).join("");
    const rows = [
      ["45A · 45B · 45C", "약 1,200만 원", false],
      ["50", "약 1,300만 원", false],
      ["59A · 59B · 59C", "약 1,600만 원", false],
      ["84A · 84B · 84C", "약 2,200만 원", true]
    ].map(function(r,i){
      return '<tr' + (r[2] ? ' class="est"' : '') + '><td class="n">' + (i+1) + '</td>'
        + '<td class="nm">' + esc(r[0]) + (r[2] ? ' <b>· 우리 세대</b>' : '') + '</td>'
        + '<td class="amt">' + r[1] + '</td></tr>';
    }).join("");

    return '<div class="fund" id="gaonCard">'
      + '<div class="fund-head">'
      +   '<div class="fund-t"><h3>📜 소유권보존등기 · 취득세 (법률사무소 가온)</h3>'
      +   '<p>접수 기간 <b>2026.11.27(금) ~ 등기완료 시</b> · 최초 보존등기 접수예정일 <b>12/21(월)</b>, 이후 매주 화·금 2회 접수 · 서초구 서초대로 93, 2층(내방역 5번 출구) · 등기우편 또는 방문접수, 평일 09:30~17:30 (점심 12:00~13:00) · ☎ 끝 0041 / 0811 / 1983</p></div>'
      +   '<div class="fund-badge">84A 기준<b>약 2,200만 원</b>취득세 포함 예상</div>'
      + '</div>'
      + '<div class="fund-cols">'
      +   '<section class="fund-box"><h4>📑 제출 서류 6종 · 발급일 3개월 이내</h4><ul>' + docs + '</ul>'
      +     '<p class="fund-src-key">주민등록초본은 주민등록번호 전체공개 · 주소변동사항 5년 포함으로 발급합니다.</p></section>'
      +   '<section class="fund-box out"><h4>💰 타입별 예상 법무비용 (취득세 포함)</h4>'
      +     '<table class="fund-t"><tbody>' + rows + '</tbody></table>'
      +     '<p class="fund-src-key">취득세 신고·납부 기한은 준공·임시사용승인일부터 60일 이내, 미신고 시 가산세입니다. · 안내문 기준 예상이고 신고할 때 확정됩니다.</p></section>'
      + '</div>'
      + '</div>';
  }

  function fundPlanHTML(){
    const n = fundNumbers();
    const costSum = state.items.reduce(function(s,i){
      return s + Math.max(0, i.paidAmount||0) + Math.max(0, i.remainingAmount||0);
    }, 0);
    const rows = FUND.out.map(function(o,i){
      const est = !!o.est;
      const val = o.min ? (manwon(o.min) + " ~ " + manwon(o.max))
                        : (est ? "약 " + manwon(o.amt) : won(o.amt));
      return '<tr' + (est ? ' class="est"' : '') + '>'
        + '<td class="n">' + (i+1) + '</td>'
        + '<td class="nm">' + esc(o.t) + (o.where ? '<em>' + esc(o.where) + '</em>' : '')
        +   (o.src ? '<span class="src">' + esc(o.src) + '</span>' : '') + '</td>'
        + '<td class="amt">' + val + '</td></tr>';
    }).join("");
    const netRound = Math.round(n.net/10000)*10000;

    return '<div class="fund" id="fundPlanCard">'
      + '<div class="fund-head">'
      +   '<div class="fund-t"><h3>🏦 12/17 입주 자금 계획</h3>'
      +   '<p>2026.12.17(목) 하루에 들어오고 나가는 돈입니다. 분양대금·중도금 상환·주담대 9억은 아래 <b>시공·가구·이사 비용(' + manwon(costSum) + ')</b>과 따로 계산합니다.</p></div>'
      +   '<div class="fund-badge">들어올 돈<b>' + eokText(n.inflow) + '</b>전세 보증금 2억 + 주담대 예정 9억</div>'
      + '</div>'
      + '<div class="fund-seq">'
      +   '<span class="fs">① 전세 보증금 2억 수령</span><span class="ar">→</span>'
      +   '<span class="fs">② 주담대 9억 실행</span><span class="ar">→</span>'
      +   '<span class="fs">③ 가상계좌 발급 → 중도금 384,559,590 상환·완납증명서</span><span class="ar">→</span>'
      +   '<span class="fs">④ 잔금·기타 586,820,879 납부</span>'
      + '</div>'
      + '<div class="fund-cols">'
      +   '<section class="fund-box in"><h4>💵 들어올 돈<b>' + won(n.inflow) + '</b></h4><ul>'
      +     FUND.inflow.map(function(f){
              return '<li><span>' + esc(f.t) + '<i class="src">' + esc(f.src) + '</i></span>'
                + '<b>+' + won(FUND[f.k]) + '</b></li>';
            }).join("")
      +   '</ul></section>'
      +   '<section class="fund-box out"><h4>💸 나갈 돈<b>' + eokText(n.out) + '</b></h4>'
      +   '<table class="fund-t"><tbody>' + rows + '</tbody></table>'
      +   '<p class="fund-src-key">출처 — 📄 받으신 안내서·정산표(문서명·항목 번호) · 📱 대출 앱 · 💬 직접 입력</p></section>'
      + '</div>'
      + '<div class="fund-sum">'
      +   '<dl>'
      +     '<dt>입주 안내문 6건 합계 (분양대금·옵션·중도금 원금·기타입주비용·대납이자·관리비예치금)</dt><dd>' + won(n.trust) + '</dd>'
      +     '<dt>취득세·등기·법무비용 (84A, 예상)</dt><dd>약 ' + manwon(FUND.tax) + '</dd>'
      +     '<dt>└ 중도금 12월 이자 (12/1~17, 위 상환액에 포함)</dt><dd>' + won(FUND.midInterest) + '</dd>'
      +     '<dt>당일 가구 550만 · 이사 170만</dt><dd>' + won(n.dayPay) + '</dd>'
      +   '</dl>'
      +   '<div class="net"><span>당일 자금 수지 · 11억 − 입주자금 − 당일 가구·이사</span><b>약 ' + manwon(netRound) + ' 여유</b></div>'
      +   '<p class="fund-note">계산: 1,100,000,000 − (' + won(n.trust) + ' + 취득세·등기·법무비 ' + won(FUND.tax) + ') − 7,200,000 = <b>' + won(n.net) + '</b>. 중도금 상환액 ' + won(FUND.midPay) + '은 원금 ' + won(FUND.midPrincipal) + ' + 12/17까지 이자 ' + won(FUND.midInterest) + '을 합친 12/7 확인 확정액이라 12월 이자를 따로 더하지 않습니다. ⏰ 12/17 오전 상도중앙새마을금고(끝 3888)에 전화해 <b>가상계좌를 발급받은 뒤</b> 그 계좌로 입금해야 상환되며(계좌 이체 아님), 가상계좌 없이는 상환이 안 됩니다. 취득세·등기·법무비는 84A 기준 약 2,200만 원 예상이고 신고할 때 확정됩니다. · 🪟 라라그레이 커튼·블라인드·중문 잔금 1,300,000원은 시공일이 아직 정해지지 않아 당일 지출에 넣지 않았습니다.</p>'
      + '</div>'
      + '</div>';
  }

  function renderMoneyView(){
    const mv = document.getElementById("moneyView");
    if(!mv) return;
    const list = state.items.filter(i=>itemTotal(i) > 0)
      .sort((a,b)=> itemTotal(b) - itemTotal(a));
    const paid = list.reduce((s,i)=> s + Math.max(0, i.paidAmount||0), 0);
    const remain = list.reduce((s,i)=> s + Math.max(0, i.remainingAmount||0), 0);
    const total = paid + remain;
    const noMoney = state.items.length - list.length;

    const head = '<div class="mv-head">'
      + '<div><h2 class="t">💰 비용·결제 내역</h2>'
      + '<p class="s">금액이 적힌 항목 <b>' + list.length + '개</b>를 큰 금액부터 모았습니다 · 전체 ' + state.items.length + '개 중</p></div>'
      + '<div class="mv-badge">시공·이사 합계<b>' + wonOrZero(total) + '</b></div>'
      + '</div>';
    const fund = fundPlanHTML();
    const gaon = gaonCardHTML();

    if(!list.length){
      mv.innerHTML = head + fund + gaon + '<div class="mv-empty">아직 금액이 적힌 항목이 없습니다.<br>항목의 ✎ 를 눌러 <b>낸 돈</b>·<b>앞으로 낼 돈</b>을 적으면 여기에 모입니다.</div>';
      return;
    }

    let rows = "";
    list.forEach(i=>{
      const p = Math.max(0, i.paidAmount||0);
      const r = Math.max(0, i.remainingAmount||0);
      const st = (i.done ? '<span class="st done">✅ 완료</span>'
        : (paidPending(i) ? '<span class="st pay">💳 결제완료</span>'
        : (i.reserved ? '<span class="st res">📌 예약완료</span>' : '<span class="st todo">예정</span>')));
      rows += '<tr>'
        + '<td class="l c-name"><div class="nm">' + esc(i.title) + '</div>'
        +   (i.vendor ? '<span class="vn">🏢 ' + esc(i.vendor) + '</span>' : '')
        +   (i.suggested ? ' <span class="st sug">💡 제안</span>' : '')
        + '</td>'
        + '<td class="paid' + (p ? '' : ' zero') + '" data-l="낸 돈">' + (p ? won(p) : '—') + '</td>'
        + '<td class="remain' + (r ? '' : ' zero') + '" data-l="앞으로 낼 돈">' + (r ? won(r) : '—') + '</td>'
        + '<td class="tot" data-l="총액">' + won(p + r) + '</td>'
        + '<td class="l c-st" data-l="상태">' + st + '</td>'
        + '<td class="c-act"><button class="icon-btn" type="button" data-edit="' + i.id + '" title="수정" aria-label="' + escAttr(i.title) + ' 수정">✎</button></td>'
        + '</tr>';
    });

    mv.innerHTML = head + fund + gaon
      + '<div class="mv-sub-h">🛒 시공·가구·가전·이사 비용 <span>— 12/17 입주 자금과 별도 합계</span></div>'
      + '<table class="mv"><thead><tr>'
      + '<th class="l">항목 · 업체</th><th>낸 돈</th><th>앞으로 낼 돈</th><th>총액</th><th class="l">상태</th><th></th>'
      + '</tr></thead><tbody>' + rows + '</tbody>'
      + '<tfoot><tr>'
      + '<td class="l" data-l="">합계 (' + list.length + '개)</td>'
      + '<td class="paid" data-l="낸 돈">' + wonOrZero(paid) + '</td>'
      + '<td class="remain" data-l="앞으로 낼 돈">' + wonOrZero(remain) + '</td>'
      + '<td class="tot" data-l="총액">' + wonOrZero(total) + '</td>'
      + '<td class="l c-st"></td><td class="c-act"></td>'
      + '</tr></tfoot></table>'
      + '<div class="mv-note">'
      + '<p class="warnline">🏦 분양대금·중도금 상환·기타 입주비용·주담대 9억은 위 「12/17 입주 자금 계획」에서 따로 계산합니다 — 이 표에는 넣지 않았습니다.</p>'
      + '<p>합계 = 낸 돈 ' + wonOrZero(paid) + ' + 앞으로 낼 돈 ' + wonOrZero(remain) + ' = <b>' + wonOrZero(total) + '</b> · 금액이 없는 항목 ' + noMoney + '개는 여기에 나오지 않습니다.</p>'
      + '<p>💡 이 붙은 항목은 제가 미리 넣어 둔 제안입니다. 실제로 진행할지 확인해 주세요.</p>'
      + '<p><button class="btn" type="button" data-act="backlist">← 체크리스트로 돌아가기</button></p>'
      + '</div>';
  }

  const viewTabs = document.querySelectorAll(".viewtabs .vt");
  function setView(v){
    ui.view = (v === "money" || v === "timeline") ? v : "list";
    const isMoney = ui.view === "money";
    const isTimeline = ui.view === "timeline";
    document.body.classList.toggle("money-view", isMoney);
    document.body.classList.toggle("timeline-view", isTimeline);
    const mv = document.getElementById("moneyView");
    if(mv) mv.hidden = !isMoney;
    const tv = document.getElementById("timelineView");
    if(tv) tv.hidden = !isTimeline;
    Array.prototype.forEach.call(viewTabs, function(b){
      const on = b.dataset.view === ui.view;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
    if(isMoney) renderMoneyView();
    else if(isTimeline) renderTimeline();
    else renderSections();
    try{ window.scrollTo({ top:0, behavior:"smooth" }); }catch(e){ window.scrollTo(0,0); }
  }

  /* ─────────── 이벤트 ─────────── */
  const sectionsEl = document.getElementById("sections");

  sectionsEl.addEventListener("click", function(e){
    const btn = e.target.closest("button[data-act]");
    if(btn){
      const li = btn.closest("li[data-id]");
      if(!li) return;
      const id = li.dataset.id;
      if(btn.dataset.act === "edit") openModal(id);
      if(btn.dataset.act === "del") removeItem(id);
      if(btn.dataset.act === "own") setOwn(id);
    }
  });

  function setOwn(id){
    const it = state.items.find(i=>i.id===id);
    if(!it) return;
    it.suggested = false;
    save();
    render();
  }

  sectionsEl.addEventListener("change", function(e){
    const cb = e.target.closest('input[data-act="toggle"]');
    if(!cb) return;
    const li = cb.closest("li[data-id]");
    if(!li) return;
    const item = state.items.find(i=>i.id === li.dataset.id);
    if(!item) return;
    item.done = cb.checked;
    item.doneAt = cb.checked ? new Date().toISOString() : "";
    save();
    render();
  });

  document.getElementById("chips").addEventListener("click", function(e){
    const chip = e.target.closest(".chip");
    if(!chip) return;
    ui.cat = chip.dataset.cat;
    render();
  });

  document.getElementById("ownerChips").addEventListener("click", function(e){
    const chip = e.target.closest(".chip");
    if(!chip) return;
    ui.owner = chip.dataset.owner;
    renderOwnerChips();
    renderSections();
  });

  Array.prototype.forEach.call(viewTabs, function(b){
    b.addEventListener("click", function(){ setView(b.dataset.view); });
  });
  document.getElementById("btnMoneyView").addEventListener("click", function(){ setView("money"); });
  document.getElementById("btnFundDetail").addEventListener("click", function(){
    setView("money");
    setTimeout(function(){
      const el = document.getElementById("fundPlanCard");
      if(el && el.scrollIntoView) el.scrollIntoView({ behavior:"smooth", block:"start" });
    }, 120);
  });
  document.getElementById("moneyView").addEventListener("click", function(e){
    if(e.target.closest('[data-act="backlist"]')){ setView("list"); return; }
    const btn = e.target.closest("button[data-edit]");
    if(btn) openModal(btn.dataset.edit);
  });

  const timelineViewEl = document.getElementById("timelineView");
  timelineViewEl.addEventListener("click", function(e){
    if(e.target.closest('[data-act="backlist"]')){ setView("list"); return; }
    const btn = e.target.closest("button[data-act]");
    if(!btn) return;
    const li = btn.closest("li[data-id]");
    if(!li) return;
    if(btn.dataset.act === "edit") openModal(li.dataset.id);
  });
  timelineViewEl.addEventListener("change", function(e){
    const cb = e.target.closest('input[data-act="toggle"]');
    if(!cb) return;
    const li = cb.closest("li[data-id]");
    if(!li) return;
    const item = state.items.find(i=>i.id === li.dataset.id);
    if(!item) return;
    item.done = cb.checked;
    item.doneAt = cb.checked ? new Date().toISOString() : "";
    save();
    render();
  });

  const qEl = document.getElementById("q");
  qEl.addEventListener("input", function(){
    ui.q = qEl.value.trim().toLowerCase();
    renderSections();
  });

  const onlyBtn = document.getElementById("btnOnlyTodo");
  onlyBtn.addEventListener("click", function(){
    ui.onlyTodo = !ui.onlyTodo;
    onlyBtn.classList.toggle("on", ui.onlyTodo);
    onlyBtn.setAttribute("aria-pressed", String(ui.onlyTodo));
    onlyBtn.textContent = ui.onlyTodo ? "전체 보기" : "미완료만";
    renderSections();
  });

  /* ── 추가/수정 모달 ── */
  const modalBg = document.getElementById("modalBg");
  const form = document.getElementById("itemForm");
  const fCat = document.getElementById("fCat");
  const fTitle = document.getElementById("fTitle");
  const fVendor = document.getElementById("fVendor");
  const fMemo = document.getElementById("fMemo");
  const fPaid = document.getElementById("fPaid");
  const fRemain = document.getElementById("fRemain");
  const fDue = document.getElementById("fDue");
  const fReserved = document.getElementById("fReserved");
  const fOwn = document.getElementById("fOwn");
  const fMoneyHint = document.getElementById("fMoneyHint");
  let editingId = null;

  fCat.innerHTML = CATS.map(c=>'<option value="'+c.id+'">'+c.icon+" "+esc(c.name)+'</option>').join("");

  function updateMoneyHint(){
    const p = Math.max(0, Number(fPaid.value)||0);
    const r = Math.max(0, Number(fRemain.value)||0);
    fMoneyHint.textContent = "낸 돈 " + wonOrZero(p) + " + 앞으로 낼 돈 " + wonOrZero(r) + " = 합계 " + wonOrZero(p+r);
  }
  fPaid.addEventListener("input", updateMoneyHint);
  fRemain.addEventListener("input", updateMoneyHint);

  function openModal(id){
    editingId = id || null;
    const it = id ? state.items.find(i=>i.id===id) : null;
    document.getElementById("modalTitle").textContent = it ? "항목 수정" : "항목 추가";
    if(it){
      fCat.value = it.cat;
      fTitle.value = it.title;
      fVendor.value = it.vendor || "";
      fMemo.value = it.memo || "";
      fPaid.value = it.paidAmount ? it.paidAmount : "";
      fRemain.value = it.remainingAmount ? it.remainingAmount : "";
      fDue.value = it.due || "";
      fReserved.checked = !!it.reserved;
      fOwn.checked = !it.suggested;
    }else{
      fCat.value = ui.cat !== "all" ? ui.cat : "admin";
      fTitle.value = "";
      fVendor.value = "";
      fMemo.value = "";
      fPaid.value = "";
      fRemain.value = "";
      fDue.value = "";
      fReserved.checked = false;
      fOwn.checked = true;
    }
    updateMoneyHint();
    modalBg.classList.add("open");
    setTimeout(()=>fTitle.focus(), 40);
  }
  function closeModal(){
    modalBg.classList.remove("open");
    editingId = null;
  }

  document.getElementById("btnAdd").addEventListener("click", ()=>openModal(null));
  document.getElementById("modalClose").addEventListener("click", closeModal);
  document.getElementById("modalCancel").addEventListener("click", closeModal);
  modalBg.addEventListener("mousedown", function(e){ if(e.target === modalBg) closeModal(); });
  document.addEventListener("keydown", function(e){
    if(e.key === "Escape" && modalBg.classList.contains("open")) closeModal();
  });

  form.addEventListener("submit", function(e){
    e.preventDefault();
    const title = fTitle.value.trim();
    if(!title){ fTitle.focus(); return; }
    const payload = {
      cat: fCat.value,
      title: title.slice(0,90),
      vendor: fVendor.value.trim().slice(0,60),
      memo: fMemo.value.trim().slice(0,400),
      paidAmount: Math.max(0, Number(fPaid.value)||0),
      remainingAmount: Math.max(0, Number(fRemain.value)||0),
      due: fDue.value || "",
      reserved: fReserved.checked,
      suggested: !fOwn.checked
    };
    if(editingId){
      const it = state.items.find(i=>i.id===editingId);
      if(it){
        Object.assign(it, payload);
      }
    }else{
      state.items.unshift(Object.assign({ id:uid(), done:false, doneAt:"" }, payload));
      ui.q = ""; qEl.value = "";
    }
    save();
    closeModal();
    render();
  });

  function removeItem(id){
    const it = state.items.find(i=>i.id===id);
    if(!it) return;
    if(!confirm('"' + it.title + '" 항목을 삭제할까요?')) return;
    state.items = state.items.filter(i=>i.id !== id);
    save();
    render();
  }

  /* ── 백업 / 복원 / 초기화 ── */
  document.getElementById("btnExport").addEventListener("click", function(){
    const data = { app:"moving-dashboard", version:DATA_VERSION, exportedAt:new Date().toISOString(), items:state.items };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type:"application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const d = new Date();
    a.href = url;
    a.download = "이사-체크리스트-" + d.getFullYear()
      + String(d.getMonth()+1).padStart(2,"0") + String(d.getDate()).padStart(2,"0") + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url), 1500);
  });

  const fileImport = document.getElementById("fileImport");
  document.getElementById("btnImport").addEventListener("click", ()=>fileImport.click());
  fileImport.addEventListener("change", function(){
    const file = fileImport.files && fileImport.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = function(){
      try{
        const parsed = JSON.parse(String(reader.result));
        const arr = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.items) ? parsed.items : null);
        if(!arr || !arr.length) throw new Error("empty");
        const cleaned = arr.map(normalize).filter(i=>i.title);
        if(!cleaned.length) throw new Error("empty");
        if(!confirm("백업 파일의 항목 " + cleaned.length + "개로 현재 목록을 교체할까요?\n현재 목록은 사라집니다. (먼저 ⬇ 백업을 받아 두시면 안전합니다.)")){
          fileImport.value = "";
          return;
        }
        state.items = cleaned;
        save();
        render();
        alert("불러왔습니다 — " + cleaned.length + "개 항목");
      }catch(err){
        alert("불러오지 못했습니다. 이 대시보드에서 내보낸 JSON 파일인지 확인해 주세요.");
      }
      fileImport.value = "";
    };
    reader.readAsText(file);
  });

  document.getElementById("btnReset").addEventListener("click", function(){
    if(!confirm("기본 체크리스트로 되돌립니다.\n추가·수정·체크한 내용이 모두 사라집니다. 계속할까요?")) return;
    state.items = defaults();
    ui.cat = "all"; ui.q = ""; ui.onlyTodo = false; ui.owner = "all";
    qEl.value = "";
    onlyBtn.classList.remove("on");
    onlyBtn.setAttribute("aria-pressed","false");
    onlyBtn.textContent = "미완료만";
    save();
    render();
  });

/* ── v28 → v29 마이그레이션 검증 ── */
function tot(items){
  var p=0, r=0;
  items.forEach(function(i){ p += Math.max(0, i.paidAmount||0); r += Math.max(0, i.remainingAmount||0); });
  return { p:p, r:r, t:p+r };
}
function report(name, items){
  var t = tot(items);
  var fans = items.filter(function(i){ return i.title === FAN_TITLE; });
  var line = name + " | 항목=" + items.length + " 낸돈=" + t.p + " 잔금=" + t.r + " 합계=" + t.t + " 실링팬항목=" + fans.length;
  if(fans.length){
    var f = fans[0];
    line += " (낸돈=" + f.paidAmount + ", 잔금=" + f.remainingAmount + ", 일정=" + f.due
      + ", 업체=" + f.vendor + ", 예약완료=" + f.reserved + ", 추천=" + f.suggested + ")";
  }
  console.log(line);
  return t;
}
function v28seed(){
  return defaults().filter(function(i){ return i.title !== FAN_TITLE; });
}
function fanOf(items){
  return items.filter(function(i){ return i.title === FAN_TITLE; })[0];
}

/* A) v28 저장값(성윤 님이 한 항목은 메모·체크를 직접 고침) → v29 */
var a = v28seed();
a[3].memo = "내가 직접 고친 메모";
a[3].done = true; a[3].doneAt = "2026-12-11T00:00:00.000Z";
report("A0 v28 저장값 그대로", a);
applyUpgrade(a);
report("A1 v29 마이그레이션 후", a);
console.log("A2 직접 고친 메모·체크 유지? " + (a[3].memo === "내가 직접 고친 메모" && a[3].done === true && a[3].doneAt === "2026-12-11T00:00:00.000Z"));
console.log("A3 실링팬 예약완료/일정/업체? " + (fanOf(a).due === "2026-12-19" && fanOf(a).reserved === true && fanOf(a).done === false && fanOf(a).vendor === "바람나라" && fanOf(a).suggested === false));

/* B) 같은 저장값에 업그레이드를 다시 돌려도 중복·금액 변동 없음 */
applyUpgrade(a);
report("B  업그레이드 두 번 실행", a);

/* C) 예전 '거실 실링팬' 제안 항목이 남아 있던 저장값 */
var c = v28seed();
c.unshift({ id:"old-1", cat:"vendor", title:"거실 실링팬", vendor:"", memo:"실링팬 설치 견적 비교", paidAmount:0, remainingAmount:0, due:"", done:false, reserved:false, suggested:true, doneAt:"" });
report("C0 옛 제안 항목 포함", c);
applyUpgrade(c);
report("C1 마이그레이션 후", c);
console.log("C2 옛 제목 남음? " + c.some(function(i){ return i.title === "거실 실링팬"; }));

/* D) 이미 새 이름으로 직접 입력해 둔 항목이 있으면 메모·금액을 덮어쓰지 않는다 */
var d = v28seed();
d.push({ id:"new-1", cat:"vendor", title:FAN_TITLE, vendor:"바람나라", memo:"내 메모 유지", paidAmount:450000, remainingAmount:740000, due:"2026-12-19", done:false, reserved:true, suggested:false, doneAt:"" });
applyUpgrade(d);
report("D  직접 입력한 항목이 있는 저장값", d);
console.log("D2 메모 유지? " + (fanOf(d).memo === "내 메모 유지"));

/* E) 새로 시작하는 사용자 — v29 기본값 */
var e = v28seed();
var e2 = defaults();
report("E  v29 기본값(새 사용자)", e2);
console.log("E2 민감정보 포함? " + /102-301|홍성윤|013003|장관흠|동작시그니처 102/.test(JSON.stringify(e2)));

console.log("DATA_VERSION=" + DATA_VERSION);

})();