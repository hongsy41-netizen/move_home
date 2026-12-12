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
      + ", 업체=" + f.vendor + ", 예약완료=" + f.reserved + ", 추천=" + f.suggested + ", 완료=" + f.done + ")";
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
var free = a.filter(function(i){ return i.title === "에어컨 이전설치 예약"; })[0];
free.memo = "내가 직접 고친 메모";
free.done = true; free.doneAt = "2026-12-11T00:00:00.000Z";
report("A0 v28 저장값 그대로(76개)", a);
applyUpgrade(a);
report("A1 v29 마이그레이션 후", a);
var free2 = a.filter(function(i){ return i.title === "에어컨 이전설치 예약"; })[0];
console.log("A2 직접 고친 메모·체크 유지? " + (free2.memo === "내가 직접 고친 메모" && free2.done === true && free2.doneAt === "2026-12-11T00:00:00.000Z"));
console.log("A3 실링팬 예약완료/일정/업체/추천아님? " + (fanOf(a).due === "2026-12-19" && fanOf(a).reserved === true && fanOf(a).done === false && fanOf(a).vendor === "바람나라" && fanOf(a).suggested === false));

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
var e2 = defaults();
report("E  v29 기본값(새 사용자)", e2);
console.log("E2 민감정보 포함? " + /102-301|홍성윤|013003|장관흠|동작시그니처 102/.test(JSON.stringify(e2)));

/* F) 12/19 시공을 끝내 체크한 뒤 다음 버전(v30) 업그레이드가 와도 완료 체크가 유지되는지 */
var f = v28seed();
applyUpgrade(f);
fanOf(f).done = true; fanOf(f).doneAt = "2026-12-19T12:00:00.000Z";
applyUpgrade(f);
report("F  시공 완료 체크 후 재업그레이드", f);
console.log("F2 완료 유지? " + (fanOf(f).done === true));

console.log("DATA_VERSION=" + DATA_VERSION);
