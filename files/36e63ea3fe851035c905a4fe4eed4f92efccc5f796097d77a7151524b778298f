/* 노래일기 — 노래 전 루틴 from Singing for the Stars (Seth Riggs), plus the lecture's 발음 찾기, 노래할 때 기억할 것, 멈춤 규칙.
   히싱·개호흡 keep the lecture's numbers; everything else in the routine follows the book. */
(function () {
'use strict';

const STOP_RULES = [
  '목이 긁히거나 따끔하면 그날은 끝',
  '끝난 후 목 상태가 5점 이하면 다음 날은 루틴 ①~③단계만',
  '20~25분 부르면 5~10분 완전히 쉬기, 물 자주 마시기',
  '쉰 목소리·통증이 2주 이상이면 이비인후과(음성 전문) 방문'
];

/* the routine's steps, from Singing for the Stars (Seth Riggs). ②'s 히싱·개호흡 are the user's own items, kept as they were.
   light: still done on a day after a sore throat (멈춤 규칙 2) — the book's warm-ups */
const GROUPS = [
  { k: 'r1', n: '①', no: 1, name: '준비', min: 2, light: true },
  { k: 'r2', n: '②', no: 2, name: '호흡', min: 6, light: true },
  { k: 'r3', n: '③', no: 3, name: '립트릴·텅트릴', min: 6, light: true },
  { k: 'r4', n: '④', no: 4, name: '스케일 연습', min: 8 },
  { k: 'r5', n: '⑤', no: 5, name: '노래에 적용', min: 5 },
  { k: 'rx', n: '', no: 0, name: '그 밖의 연습', min: 0 }
];

/* routine items as 기초 연습 entries. ph: what each check is, in order ([label, count]); pats: the book exercise for
   each of those checks; book: plays the exercise you are on (책 진도); song: 3부 (27~30번) on your own song */
const ITEMS = [
  { id: 'rs_ready', g: 'r1', name: '자세·긴장 풀기', target: 1, memo: '머리·가슴·골반 한 줄로 · 심호흡·스트레칭 · 조용한 곳' },
  { id: 'rs_lip', g: 'r3', name: '립트릴', target: 2, memo: '입술을 “부르르” 떨면서 피아노 따라 부르기 · 2가지 1번씩', ph: [['도미솔~ 쭉 이어서 오르내리기', 1], ['도·솔·미·높은도 건너뛰며 오르내리기', 1]], pats: ['b01', 'b03'], keys: true },
  { id: 'rs_trill', g: 'r3', name: '텅트릴', target: 2, memo: '혀를 “드르르” 굴리면서 피아노 따라 부르기 · 2가지 1번씩', ph: [['도미솔~ 쭉 이어서 오르내리기', 1], ['도·솔·미·높은도 건너뛰며 오르내리기', 1]], pats: ['b02', 'b04'], keys: true },
  { id: 'rs_book', g: 'r4', name: '오늘의 스케일', target: 3, memo: '앱이 골라 준 연습을 피아노 따라 (강도에 따라 횟수·복습이 바뀌어요)', book: true, keys: true },
  { id: 'rs_song', g: 'r5', name: '연습곡 고음에 적용', target: 4, memo: '노래에서 막히는 고음 한 곳을 4가지 방법으로 한 번씩', ph: [['몸 숙이며 부르기', 1], ['살짝 울먹이며 부르기', 1], ['모음 바꿔서 부르기', 1], ['키 올려서 부르기', 1]], song: true }
];
const BY_ID = {};
ITEMS.forEach(d => { BY_ID[d.id] = d; });
/* the order inside 기초 연습; @hiss / @pant are the user's own 히싱 and 개호흡 items */
const ORDER = ['rs_ready', '@hiss', '@pant', 'rs_lip', 'rs_trill', 'rs_book', 'rs_song'];
/* the lecture routine this one replaced: its items are swapped for these when the app opens */
const LEGACY_IDS = ['rt_warm', 'rt_elastic', 'rt_straw', 'rt_siren', 'rt_link', 'rt_pa', 'rt_pb', 'rt_pc', 'rt_thumb', 'rt_oh', 'rt_far', 'rt_hsing', 'rt_rec'];
/* its steps ①~③ (몸 풀기·호흡·빨대 발성): what still counted on a light day back then */
const LEGACY_LIGHT = ['rt_warm', 'rt_elastic', 'rt_straw', 'rt_siren'];
const HISS_MEMO = '“스—” 30~50% 힘으로 ×5', PANT_MEMO = '20초×2 (어지러우면 중단)';
const HISS_SEC = [20, 25, 30, 35], PANT_SEC = 20;
/* 스케일 연습 (the book's exercises one after another) starts after the warm-ups (1~4번 are in ③ every day) */
const BOOK_FIRST = 5, BOOK_LAST = 26;

/* the whole routine, for 루틴 안내 (' / ' splits a step into its parts); why: what the step is for */
const STEPS = [
  { name: '준비', min: 2, text: '바르게 서기: 머리·가슴·골반이 한 줄로, 짝다리·구부정 X / 숨을 크게 세 번 / 목·어깨 천천히 돌리기', why: '몸에 힘이 들어가 있으면 그 힘이 목으로 가요. 긴장을 풀고 시작해야 나머지 연습이 제대로 돼요.' },
  { name: '호흡', min: 6, text: '히싱 “스—” 30~50% 힘으로 ×5 (1주 20초→2주 25초→3주 30초→4주 35초) / 개호흡 20초×2 (어지러우면 중단)', why: '숨을 고르고 길게 내보내는 힘을 길러요. 원래 하던 그대로예요.' },
  { name: '립트릴·텅트릴', min: 6, text: '립트릴: 도미솔~ 쭉 이어서 한 번, 건너뛰며 한 번 / 텅트릴: 똑같이 두 가지를 한 번씩 / 피아노가 한 바퀴마다 반음씩 올라갔다가 다시 내려와요', why: '목에 힘을 안 주고 낮은 음부터 높은 음까지 이어 부르는 몸풀기예요. 책도 1~4번은 계속 써도 좋은 몸풀기라고 해요.' },
  { name: '스케일 연습', min: 8, text: '앱이 골라 준 연습 1개를 피아노 따라 ×3 (오늘의 강도에 따라 2~4번) / 기본·도전이면 약점 맞춤·부족한 영역 복습 ×1씩 / 편해지면 ‘이제 잘 돼요’ → 다음 연습으로', why: '5가지 발성 영역(몸풀기·성대접지·전환연결·모음안정·모음전환)을 골고루 익히고, 최근 아쉬웠던 약점도 함께 보완해요.' },
  { name: '노래에 적용', min: 5, text: '연습곡에서 막히는 음 한 곳 / 몸 숙이기 → 살짝 울먹이기 → 모음 바꾸기 → 키 올려 부르기 (책 27~30번, 약점 맞는 방법부터)', why: '연습에서 익힌 걸 실제 노래에 옮겨요. 오늘 집중하는 약점에 맞는 적용법부터 먼저 써 보세요.' }
];
/* how to practise, in plain words (루틴 안내 맨 위, 따라 하기 첫 화면) */
const PLAN = [
  '매일 같은 순서로 5단계, 약 27분이에요. ‘오늘 연습 따라 하기’를 누르면 목 상태와 약점에 맞춰 한 단계씩 안내해요.',
  '책에는 1~30번이 있지만 매일 다 하지 않아요. 매일 하는 건 몸풀기(1~4번), 앱이 골라 주는 스케일 1개 + 균형·약점 복습, 노래에 적용(27~30번)이에요.',
  '스케일 연습은 5번부터 26번까지 쉬운 것부터 하나씩이에요. 지금 연습이 편해지면(목에 힘 안 들어가고, 처음부터 끝까지 소리가 안 끊기면) ‘이제 잘 돼요’를 눌러 다음 번호로 넘어가요. 하루 만에 넘어가도, 1~2주 걸려도 괜찮아요.',
  '5~11번(네이·크라이·부엉이)은 이어지는 느낌을 익히는 임시 도구예요. 이미 고음이 이어지거나 2부(14번~)로 넘어가면 평소 복습에서 자동으로 빠지고, 책의 원칙대로 몸풀기(1~4번)와 2부 연습 중심으로 돌아가요.',
  '오늘의 강도(가볍게·기본·도전)로 스케일 횟수와 복습 수를 정해요. 복습은 최근 일기에서 잡힌 약점 맞춤과 5가지 발성 영역 중 덜 한 축부터 골고루 고르며, 목 상태가 낮았던 다음 날은 저절로 가볍게예요.',
  '힘들거나 목이 조금이라도 아프면 바로 멈춰요. 크게 부를 필요 없어요.'
];
/* 스케일 연습 in groups, so it's clear where you are */
const STAGES = [
  { from: 5, to: 11, name: '이어지는 느낌 익히기', text: '가슴소리→머리소리가 끊기지 않게 잇는 느낌을 처음 배워요' },
  { from: 12, to: 13, name: '가성으로 길 내기', text: '그래도 안 이어질 때만 해요. 이어지면 건너뛰어요' },
  { from: 14, to: 18, name: '엣지로 말하는 높이 찾기', text: '작은 엣지 소리로, 말할 때처럼 편한 목으로 높이 가는 법을 익혀요' },
  { from: 19, to: 22, name: '엣지 빼고 모음으로', text: '도움 소리를 빼고 실제 모음으로 불러요' },
  { from: 23, to: 26, name: '모음 바꾸며 다듬기', text: '가사처럼 모음이 바뀌어도 흔들리지 않게 다듬어요' }
];

/* 오늘의 강도: reps = ④ 스케일 연습's count when the item keeps the routine's own 3 (a count changed in 편집 moves with it),
   review = how many 잘 돼요 exercises follow it once each. ④'s minutes come from its count (REP_MIN each) */
const LEVELS = [
  { k: 'light', name: '가볍게', reps: 2, review: 0, text: '스케일 연습 2번만, 짧게' },
  { k: 'base', name: '기본', reps: 3, review: 1, text: '스케일 연습 3번 + 복습 최대 1개' },
  { k: 'push', name: '도전', reps: 4, review: 2, text: '스케일 연습 4번 + 복습 최대 2개' }
];
const LEVEL = {};
LEVELS.forEach(l => { LEVEL[l.k] = l; });
/* a level by its key (only the three above; 'constructor' and the like are not levels) */
const levelOf = k => LEVELS.find(l => l.k === k) || null;
const REP_MIN = 2;
/* 골고루: 유지 (after 26번) rotates among KEEP_FROM~26; NUDGE_DAYS on 5~11 suggests moving on to the 엣지 stage;
   OLD_DAYS kept for backward compatibility; Part 2 (14번~) no longer recycles temporary Ex 5~13 in ordinary review (PDF p.50, p.56) */
const KEEP_FROM = 17, OLD_DAYS = 14, NUDGE_DAYS = 10, SKIP_TO = 14;
const TEMP_COOLDOWN_DAYS = 2, SHAPE_BONUS_DAYS = 2;
const isDateKey = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
const dayNo = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5;
const ownKey = (o, k) => !!o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);

/* ---------- 5 balanced vocal skill axes & exercise metadata (Exercises 1~26, self-contained) ---------- */
const AXES = [
  { k: 'sovt', name: '호흡·이완 몸풀기', short: '몸풀기', desc: '입술·혀·목 바깥 힘을 빼고 숨과 성대를 고르게 깨워요 (1~4번)' },
  { k: 'closure', name: '성대 접지·엣지', short: '성대접지', desc: '적은 힘으로 성대 안쪽 가장자리를 붙이고 고른 호흡 압력을 익혀요 (5~6, 14~18번)' },
  { k: 'bridge', name: '전환·도약 연결', short: '전환연결', desc: '가슴소리↔머리소리 전환과 큰 음정 도약을 끊김 없이 이어가요 (11~13, 19, 22, 25번)' },
  { k: 'vowel', name: '모음 안정·고음 발음', short: '모음안정', desc: '고음에서도 모음이 퍼지지 않고 말하는 높이 그대로 맑게 내요 (7~10, 20~21, 26번)' },
  { k: 'morph', name: '모음 전환·가사 적용', short: '모음전환', desc: '한 음 안에서 모음이 바뀌어도 턱·목 자세가 흔들리지 않게 다듬어요 (23~24번)' }
];
const EX_META = {
  1: { axis: 'sovt', role: 'warmup', shape: 'arp15' },
  2: { axis: 'sovt', role: 'warmup', shape: 'arp15' },
  3: { axis: 'sovt', role: 'warmup', shape: 'skip' },
  4: { axis: 'sovt', role: 'warmup', shape: 'skip' },
  5: { axis: 'closure', role: 'temporary', shape: 'rep' },
  6: { axis: 'closure', role: 'temporary', shape: 'arp15' },
  7: { axis: 'vowel', role: 'temporary', shape: 'rep' },
  8: { axis: 'vowel', role: 'temporary', shape: 'arp15' },
  9: { axis: 'vowel', role: 'temporary', shape: 'arp15' },
  10: { axis: 'vowel', role: 'temporary', shape: 'hold' },
  11: { axis: 'bridge', role: 'temporary', shape: 'skip' },
  12: { axis: 'bridge', role: 'rescue', shape: 'down' },
  13: { axis: 'bridge', role: 'rescue', shape: 'arp15' },
  14: { axis: 'closure', role: 'core', shape: 'glide' },
  15: { axis: 'closure', role: 'core', shape: 'arp15' },
  16: { axis: 'closure', role: 'core', shape: 'arp15' },
  17: { axis: 'closure', role: 'core', shape: 'arp15' },
  18: { axis: 'closure', role: 'core', shape: 'hold' },
  19: { axis: 'bridge', role: 'core', shape: 'skip' },
  20: { axis: 'vowel', role: 'core', shape: 'hold' },
  21: { axis: 'vowel', role: 'core', shape: 'wide' },
  22: { axis: 'bridge', role: 'core', shape: 'skip' },
  23: { axis: 'morph', role: 'core', shape: 'hold' },
  24: { axis: 'morph', role: 'core', shape: 'hold' },
  25: { axis: 'bridge', role: 'core', shape: 'down' },
  26: { axis: 'vowel', role: 'core', shape: 'arp15' }
};
const axisOf = k => AXES.find(x => x.k === k) || null;
function exerciseMeta(no) {
  if (typeof no !== 'number' && !(typeof no === 'string' && /^\d+$/.test(no))) return null;
  const n = +no;
  return Number.isInteger(n) && n >= 1 && n <= BOOK_LAST && ownKey(EX_META, n) ? EX_META[n] : null;
}

/* ---------- 7 PDF-grounded vocal weaknesses (Singing for the Stars, Exercises 1~30) ---------- */
const WEAKNESSES = [
  {
    k: 'break', name: '고음 뒤집힘·브레이크', short: '뒤집힘', axis: 'bridge',
    tags: ['뒤집힘', '전환', '브레이크'],
    re: /뒤집|브레이크|갈라|끊김|끊겨|끊어|가성으로\s*(빠|꺾|넘|바뀌)|삑사리|전환\s*구간|파사지오|흉성.*두성|두성.*흉성|목소리.*꺾/,
    coreEx: [25, 14, 19, 17], assistEx: [12, 13, 5, 11], warmupEx: [1, 3], songEx: [27, 30, 29],
    symptom: '가슴소리에서 머리소리로 넘어가는 구간(전환 구간)에서 소리가 툭 끊기거나 가성으로 뒤집혀요',
    why: '올라갈 때 굵은 가슴소리를 붙잡고 버티다 한계에서 성대가 갑자기 벌어지기 때문이에요. 성대가 얇아지며 자연스럽게 이어지는 길이 필요해요.',
    tip: '전환 구간에서는 머리소리 쪽으로 얇게 시작하고 가슴소리가 서서히 섞이게 두세요. 올라가는 음일수록 ‘같은 높이·아래로’ 다가가듯 생각해요.',
    caution: '5번(네이)·11~13번은 연결감을 찾는 임시 보조예요. 이어지기 시작하면 2부(14·19·25번)로 옮기고 5~11번을 연달아 과용하지 마세요.',
    bpmHint: '보통(76~84) · 전환 음이 또렷해진 뒤 속도 올리기'
  },
  {
    k: 'tight', name: '목 조임·울대 상승', short: '목 조임', axis: 'closure',
    tags: ['조임', '목힘', '울대'],
    re: /조임|조여|조이|울대|후두|목\s*(에|이)?\s*(힘|긴장|딱딱|굳|막|조|아프)|질러|지르|쥐어짜|짜내|압박|밀어\s*올|뻗어\s*올|목\s*올라|하이\s*라링스/,
    coreEx: [15, 19, 17, 20], assistEx: [7, 8, 9], warmupEx: [1, 2], songEx: [28, 27],
    symptom: '고음으로 갈수록 울대가 따라 올라가고 목이 조이거나 쥐어짜는 느낌이 들어요',
    why: '공기 압력이 쌓이거나 목 바깥(삼킴) 근육이 음정을 대신 잡으려 끼어들기 때문이에요. 말하는 높이(스피치 레벨)가 무너진 상태예요.',
    tip: '턱 바로 밑 말랑한 곳에 손가락을 대고 끝까지 말랑한지 확인해요. 조이기 시작하면 숨을 더 밀지 말고 오히려 바람을 살짝 섞어 힘을 빼요.',
    caution: '7~9번(울먹임·낮은 후두)은 울대 상승 습관을 끄는 임시 도구예요. 억지로 후두를 계속 내리지 말고 2부 엣지 연습으로 중립 자리를 잡으세요.',
    bpmHint: '천천히(72~80) · 턱 밑 긴장 확인하며 여유 있게'
  },
  {
    k: 'breathy', name: '바람 샘·성대 접지 약함', short: '바람 샘', axis: 'closure',
    tags: ['접지', '호흡샘', '가성'],
    re: /바람\s*(이|이?\s*새|빠|많|섞)|숨\s*(이|이?\s*새|빠)|접지|성대\s*(가|이)?\s*(안\s*붙|벌어|약)|힘\s*없|힘\s*빠|여리|흐릿|가성\s*같|공기\s*(가|이)?\s*(많|새)|허스키|심이?\s*없|볼륨.*약/,
    coreEx: [14, 15, 16, 17], assistEx: [5, 6, 13], warmupEx: [1, 2], songEx: [30, 28],
    symptom: '소리에 바람이 많이 섞이고 가성처럼 여리게 풀리거나 심이 약하게 들려요',
    why: '성대 안쪽 가장자리가 충분히 맞닿지 못한 채 공기가 먼저 새어 나가기 때문이에요. 적은 공기로 성대 가장자리만 붙이는 감각이 필요해요.',
    tip: '입을 다문 작은 ‘끼익’ 엣지 소리(14~17번)로 공기를 아주 적게 쓰며 성대 안쪽만 가볍게 붙이세요. 잘 붙으면 조금씩 공기와 소리를 늘려요.',
    caution: '5·6번(네이)으로 접지감을 맛볼 때는 코로 억지 밀어 넣지 말고, 2부에 들어오면 5·6번은 내려놓고 14~17번으로 중립 접지를 익히세요.',
    bpmHint: '보통(76~84) · 소리 크기를 줄여 성대 접촉에 집중'
  },
  {
    k: 'vowel', name: '모음 퍼짐·고음 발음', short: '모음 퍼짐', axis: 'vowel',
    tags: ['발음', '모음'],
    re: /모음|발음|퍼짐|퍼져|퍼지|벌어짐|벌어져|가사|딕션|뭉개|웅얼|꽥|와로|아\s*발음|이\s*발음|에\s*발음|오\s*발음|우\s*발음|입\s*(이|을)?\s*(크게|옆으로|가로)/,
    coreEx: [20, 21, 23, 24, 26], assistEx: [9, 10], warmupEx: [1, 2], songEx: [29, 28],
    symptom: '고음에서 ‘아·오·애’ 같은 모음이 옆으로 꽥 퍼지거나 가사 발음이 뭉개지고 막혀요',
    why: '특정 모음이 낮은 음역(가슴소리)에 묶여 입이 옆으로 벌어지거나 울대가 올라가기 때문이에요. 말할 때의 자연스러운 발음 자리를 지켜야 해요.',
    tip: '허밍에서 입술만 살짝 열어 모음으로 넘어가고(20번), 모음을 바꿀 때도 입 안 모양은 유지한 채 혀·입술만 최소한으로 움직여요(23·24번).',
    caution: '고음에서 입을 과장되게 크게 벌리지 마세요. 내 귀엔 고음이 부드럽고 작게 느껴져도 듣는 사람에겐 맑고 시원하게 들려요(21번).',
    bpmHint: '천천히(72~80) · 모음 전환 시 입 모양 흔들림 점검'
  },
  {
    k: 'agility', name: '큰 음정 도약·음정 흔들림', short: '음정 도약', axis: 'bridge',
    tags: ['음정', '도약'],
    re: /도약|건너뛰|점프|음정|플랫|샤프|미끄러|끌어올|피치|음.*흔들|음정.*흔들|흔들림|안\s*맞|빗나/,
    coreEx: [22, 19, 21, 16], assistEx: [11, 13], warmupEx: [3, 4], songEx: [27, 30],
    symptom: '음이 크게 뛸 때 음정이 플랫되거나 흔들리고, 앞 음에서 미끄러지며 끌어올리게 돼요',
    why: '앞 음에 줬던 압력을 놓지 못한 채 다음 음으로 뛰어서 성대가 새 음높이에 맞춰 재조율할 여유가 없기 때문이에요.',
    tip: '건너뛰는 음마다 앞 음의 힘을 ‘탁’ 놓아 한 음씩 깨끗이 짚으세요. 높은 음으로 뛸수록 같은 높이 혹은 아래로 다가가듯 생각하면 뻗지 않아요.',
    caution: '음 사이를 ‘우웅~’ 미끄러뜨리지 말고, 보통 빠르기에서 한 음씩 정확해진 뒤에 속도를 올리세요. 턱을 들거나 인상을 쓰면 바깥 근육이 개입해요.',
    bpmHint: '보통(76~88) · 정확해지기 전엔 빠르게 서두르지 않기'
  },
  {
    k: 'sustain', name: '고음 유지·비브라토 경직', short: '고음 유지', axis: 'closure',
    tags: ['비브라토', '유지', '롱톤'],
    re: /비브라토|바이브|유지|롱톤|길게\s*(끌|뽑|유지|내|버티)|끝음|경직|일자\s*소리|뻣뻣|비브.*안|떨림.*없|떨림.*굳|숨\s*달|호흡\s*(이|이?\s*딸|부족|짧)/,
    coreEx: [18, 20, 23, 24], assistEx: [10, 9], warmupEx: [1, 2], songEx: [27, 29],
    symptom: '고음을 길게 끌 때 소리가 뻣뻣한 일자 소리로 굳거나 비브라토가 멈추고 숨이 딸려요',
    why: '성대 긴장이 과하면 더 센 호흡 압력을 부르고, 반대로 호흡 압력이 과하면 성대가 더 굳는 악순환이 생겨 자연스러운 떨림을 막기 때문이에요.',
    tip: '꼭대기 음을 길게 유지할 때 호흡 압력이 쌓이지 않게 일정하게 보내고, 자연스럽게 올라오는 비브라토를 막지 말고 풀어 두세요(18번).',
    caution: '고음을 크게 버티려 힘주지 마세요. 가장 커도 중간 세기(메조포르테), 고른 비브라토가 유지되는 크기가 한계예요.',
    bpmHint: '천천히(68~76) · 꼭대기 롱톤에서 압력 균형 느끼기'
  },
  {
    k: 'tension', name: '저음 답답·혀/턱 긴장', short: '혀·턱 긴장', axis: 'sovt',
    tags: ['저음', '자세', '턱', '혀'],
    re: /저음|답답|먹먹|혀\s*(뿌리|가|이|에|를)?\s*(굳|긴장|힘|눌|당|말|올|딱딱)|혀뿌리|턱\s*(밑|이|을|에|가)?\s*(긴장|힘|굳|들|내밀|떨|딱딱|뻐근)|턱밑|어깨\s*(가|이|에)?\s*(힘|올라|긴장|굳)|찡그|인상|얼굴\s*힘|삼킴|연하|목\s*바깥|턱\s*긴장|혀\s*긴장/,
    coreEx: [15, 17, 22, 26], assistEx: [7, 9, 8], warmupEx: [2, 4, 1], songEx: [27, 28],
    symptom: '저음이 답답하고 먹먹하거나, 부를 때 혀뿌리·턱 밑·어깨·얼굴에 자꾸 힘이 들어가요',
    why: '혀뿌리나 턱·얼굴의 바깥 근육이 긴장하면 성대가 자유롭게 이완하지 못해 저음은 답답해지고 고음으로 갈수록 목이 잠겨요.',
    tip: '텅트릴(2·4번)로 혀뿌리 힘을 먼저 풀고, 15·17번에서 손가락으로 턱 밑을 대며 끝까지 말랑하게 유지해요. 거울로 찡그림·턱 들기도 점검하세요.',
    caution: '고음에서 턱은 공간이 생길 만큼만 살짝 내리고 힘줘 붙잡지 마세요. 7·8번의 거·고·기·쿠는 혀 움직임이 커서 편한 높이까지만 하세요.',
    bpmHint: '천천히(72~80) · 거울·손가락으로 턱 밑 이완 체크'
  }
];
const weaknessOf = k => WEAKNESSES.find(w => w.k === k) || null;

/* the last day before `date` an exercise was sung ('' if never): its rounds (R: last, and prev = the day before that),
   else the book log's 시작한 날 / 해낸 날. today's own rounds don't count, so today's picks don't move while you sing */
function sungBefore(L, R, date) {
  let t = '';
  const take = v => { if (typeof v === 'string' && v < date && v > t) t = v; };
  if (R) take(R.last && R.last < date ? R.last : R.prev);
  if (L) { take(L.a); take(L.s); }
  return t;
}
/* guard against overusing Part 1 extreme-larynx drills (Ex 5~11) within the past 2 days (PDF p.50 & p.56) */
function isTempOverused(no, log, rounds, date) {
  if (!(no >= 5 && no <= 11) || !isDateKey(date)) return false;
  const t = sungBefore(log && log[no], rounds && rounds[no], date);
  return isDateKey(t) && dayNo(date) - dayNo(t) <= TEMP_COOLDOWN_DAYS;
}

/* best single weakness-targeted drill (non-main): Part 2 coreEx once in Part 2, Part 1 assistEx with 5~11 overuse guard otherwise */
function weaknessPick(weakId, log, rounds, main, date, cur) {
  const w = weaknessOf(weakId);
  if (!w) return null;
  log = log || {};
  rounds = rounds || {};
  let hasPart2 = false;
  for (let no = SKIP_TO; no <= BOOK_LAST; no++) {
    if (log[no] && log[no].a && (!date || log[no].a <= date)) { hasPart2 = true; break; }
  }
  const effCur = Number.isFinite(+cur) && +cur > 0 ? +cur : (Number.isFinite(+main) && +main >= BOOK_FIRST ? +main : 0);
  const inPart2 = effCur >= SKIP_TO || hasPart2;
  const filterToday = list => {
    if (!date) return list;
    const f = list.filter(no => !(log[no] && log[no].a === date));
    return f.length ? f : list;
  };
  if (inPart2) {
    const cores = filterToday(w.coreEx.filter(no => no !== main));
    if (cores.length) {
      const cap = Math.max(effCur || SKIP_TO, 20);
      const ready = cores.filter(no => (log[no] && log[no].a && (!date || log[no].a < date)) || no <= cap);
      const pool = (ready.length ? ready : cores).slice().sort((x, y) =>
        sungBefore(log[x], rounds[x], date).localeCompare(sungBefore(log[y], rounds[y], date)) || w.coreEx.indexOf(x) - w.coreEx.indexOf(y));
      const no = pool[0];
      return { no, temporary: false, axis: EX_META[no].axis, reason: w.name + ' 맞춤' };
    }
  }
  const assists = filterToday(w.assistEx.filter(no => no !== main));
  if (!assists.length) return null;
  const pool = assists.slice().sort((x, y) => {
    const ox = isTempOverused(x, log, rounds, date) ? 1 : 0;
    const oy = isTempOverused(y, log, rounds, date) ? 1 : 0;
    return ox - oy
      || sungBefore(log[x], rounds[x], date).localeCompare(sungBefore(log[y], rounds[y], date))
      || w.assistEx.indexOf(x) - w.assistEx.indexOf(y);
  });
  const no = pool[0];
  const temp = no >= 5 && no <= 13;
  return { no, temporary: temp, axis: EX_META[no].axis, reason: w.name + (temp ? ' 단기 교정' : ' 맞춤') };
}

/* 복습 (detailed): PDF-faithful (never recycles Ex 5~13 in ordinary review once Part 2 has a mastered exercise),
   weakness-aware when opts.focus is active, and axis-balanced ("골고루") across axes, shapes and recency.
   100% intra-day stable because every date lookup uses sungBefore(..., date). */
function reviewPicksDetailed(log, rounds, main, date, count, opts) {
  if (!(count > 0)) return [];
  log = log || {};
  rounds = rounds || {};
  opts = opts && typeof opts === 'object' ? opts : {};

  const effCur = opts.cur != null && Number.isFinite(+opts.cur) && +opts.cur > 0
    ? +opts.cur : (Number.isFinite(+main) && +main >= BOOK_FIRST ? +main : 0);
  let late = effCur >= SKIP_TO || (Number.isFinite(+main) && +main >= SKIP_TO);
  if (!late) {
    for (let no = SKIP_TO; no <= BOOK_LAST; no++) {
      if (log[no] && log[no].a && log[no].a < date) { late = true; break; }
    }
  }

  const eligible = [];
  for (let no = BOOK_FIRST; no <= BOOK_LAST; no++) {
    if (no === main) continue;
    if (!(log[no] && log[no].a && log[no].a < date)) continue;
    if (late && no < SKIP_TO) continue;
    eligible.push(no);
  }

  const axisLast = {};
  const scanFrom = late ? SKIP_TO : BOOK_FIRST;
  const scanTo = late ? BOOK_LAST : SKIP_TO - 1;
  for (let no = scanFrom; no <= scanTo; no++) {
    const ax = EX_META[no].axis;
    const t = sungBefore(log[no], rounds[no], date);
    if (!axisLast[ax] || t > axisLast[ax]) axisLast[ax] = t;
  }

  const picks = [];
  const pickedNos = new Set();
  const mainMeta = exerciseMeta(main);
  const usedAxes = new Set();
  if (mainMeta && mainMeta.axis) usedAxes.add(mainMeta.axis);
  const usedShapes = new Set();
  if (mainMeta && mainMeta.shape) usedShapes.add(mainMeta.shape);

  /* Weakness slot: at most 1 focused drill when opts.focus is set, respecting 5~11 overuse cooldown */
  if (opts.focus && weaknessOf(opts.focus)) {
    const effCur = opts.cur != null ? opts.cur : (late ? SKIP_TO : main);
    const wp = weaknessPick(opts.focus, log, rounds, main, date, effCur);
    if (wp && wp.no !== main && !(wp.temporary && wp.no >= 5 && wp.no <= 11 && isTempOverused(wp.no, log, rounds, date))) {
      picks.push({ no: wp.no, kind: 'weak', axis: wp.axis, temporary: wp.temporary, reason: wp.reason, weakId: opts.focus });
      pickedNos.add(wp.no);
      if (wp.axis) usedAxes.add(wp.axis);
      const wm = exerciseMeta(wp.no);
      if (wm && wm.shape) usedShapes.add(wm.shape);
    }
  }

  const endDay = isDateKey(date) ? dayNo(date) : null;
  const ageOf = no => {
    const t = sungBefore(log[no], rounds[no], date);
    if (!t) return Infinity;
    return endDay != null && isDateKey(t) ? endDay - dayNo(t) : 0;
  };

  /* Balance slots: (1) fresh axis != main & not yet picked, (2) least-recently-practiced axis,
     (3) melody shape variety (within recency window so no exercise is ever starved), (4) least recently sung, then lower no */
  while (picks.length < count) {
    const rem = eligible.filter(no => !pickedNos.has(no));
    if (!rem.length) break;
    rem.sort((x, y) => {
      const mx = EX_META[x], my = EX_META[y];
      const fx = usedAxes.has(mx.axis) ? 1 : 0;
      const fy = usedAxes.has(my.axis) ? 1 : 0;
      if (fx !== fy) return fx - fy;
      const alx = axisLast[mx.axis] || '', aly = axisLast[my.axis] || '';
      const axCmp = alx.localeCompare(aly);
      if (axCmp !== 0) return axCmp;
      const sxFresh = usedShapes.has(mx.shape) ? 0 : 1;
      const syFresh = usedShapes.has(my.shape) ? 0 : 1;
      const exAge = ageOf(x) + sxFresh * SHAPE_BONUS_DAYS;
      const eyAge = ageOf(y) + syFresh * SHAPE_BONUS_DAYS;
      if (exAge !== eyAge) return eyAge > exAge ? 1 : -1;
      if (sxFresh !== syFresh) return syFresh - sxFresh;
      return sungBefore(log[x], rounds[x], date).localeCompare(sungBefore(log[y], rounds[y], date)) || x - y;
    });
    const best = rem[0];
    const meta = EX_META[best];
    const freshAxis = !usedAxes.has(meta.axis);
    const axObj = axisOf(meta.axis);
    picks.push({
      no: best,
      kind: 'balance',
      axis: meta.axis,
      temporary: best >= 5 && best <= 13,
      reason: freshAxis && axObj ? axObj.short + ' 균형' : '오래 안 한 복습'
    });
    pickedNos.add(best);
    usedAxes.add(meta.axis);
    usedShapes.add(meta.shape);
  }
  return picks;
}
function reviewPicks(log, rounds, main, date, count, opts) {
  return reviewPicksDetailed(log, rounds, main, date, count, opts).map(x => x.no);
}

/* 유지: after 26번 is mastered, rotate among KEEP_FROM~26 by least-recently-practiced Part-2 axis
   (closure: [17,18], bridge: [19,22,25], vowel: [20,21,26], morph: [23,24]), then least recently sung in that axis */
const keeping = book => !!(book && book.cur === BOOK_LAST && book.log && book.log[BOOK_LAST] && book.log[BOOK_LAST].a);
function keepPick(log, rounds, date, opts) {
  log = log || {};
  rounds = rounds || {};
  const all = [];
  for (let no = KEEP_FROM; no <= BOOK_LAST; no++) all.push(no);
  const axisLast = {};
  for (const no of all) {
    const ax = EX_META[no].axis;
    const t = sungBefore(log[no], rounds[no], date);
    if (!axisLast[ax] || t > axisLast[ax]) axisLast[ax] = t;
  }
  all.sort((x, y) => {
    const ax = axisLast[EX_META[x].axis] || '', ay = axisLast[EX_META[y].axis] || '';
    return ax.localeCompare(ay)
      || sungBefore(log[x], rounds[x], date).localeCompare(sungBefore(log[y], rounds[y], date))
      || x - y;
  });
  return all[0];
}

/* ---------- Diary weakness auto-detection (last `lookbackDays` unresolved bad / fb items) ---------- */
function detectWeaknesses(days, date, lookbackDays = 14) {
  if (!days || typeof days !== 'object' || !isDateKey(date)) return [];
  const win = Math.max(1, +lookbackDays || 14);
  const endDay = dayNo(date);
  const clip = s => (s.length > 26 ? s.slice(0, 25) + '…' : s);
  const stats = WEAKNESSES.map((w, idx) => ({ w, idx, score: 0, count: 0, last: '', items: [] }));

  const dates = Object.keys(days).filter(isDateKey).sort().reverse();
  for (const d of dates) {
    const age = endDay - dayNo(d);
    if (age < 0 || age > win) continue;
    const e = days[d];
    if (!e || typeof e !== 'object') continue;
    const recency = 1 + ((win - age) / win) * 0.5;
    for (const kind of ['bad', 'fb']) {
      const list = Array.isArray(e[kind]) ? e[kind] : [];
      for (const it of list) {
        if (!it || typeof it !== 'object' || it.resolved) continue;
        const text = String(it.text || '').trim();
        const tags = [];
        if (typeof it.tag === 'string' && it.tag.trim()) tags.push(it.tag.trim());
        if (Array.isArray(it.tags)) for (const tg of it.tags) if (typeof tg === 'string' && tg.trim()) tags.push(tg.trim());
        if (!text && !tags.length) continue;
        const pinMult = it.pinned ? 1.15 : 1;
        for (const st of stats) {
          const tagHit = tags.some(tg => st.w.tags.includes(tg));
          const textHit = text ? st.w.re.test(text) : false;
          if (!tagHit && !textHit) continue;
          const base = tagHit && textHit ? 2.5 : tagHit ? 2.0 : 1.5;
          st.score += base * recency * pinMult;
          st.count++;
          if (!st.last || d > st.last) st.last = d;
          const sample = text || tags[0];
          if (sample && !st.items.includes(sample)) st.items.push(sample);
        }
      }
    }
  }

  return stats
    .filter(st => st.count > 0)
    .sort((a, b) => b.score - a.score || b.count - a.count || b.last.localeCompare(a.last) || a.idx - b.idx)
    .map(st => {
      const samples = st.items.slice(0, 3);
      const lead = samples[0] ? `“${clip(samples[0])}”${st.count > 1 ? ' 등' : ''}` : st.w.name;
      return {
        k: st.w.k,
        score: Math.round(st.score * 100) / 100,
        count: st.count,
        samples,
        reason: `최근 ${win}일 기록 ${st.count}건 (${lead})`
      };
    });
}

/* ---------- 7-day balance coverage across all 5 vocal axes (including rs_lip / rs_trill for sovt) ---------- */
function axisCoverage(log, rounds, days, date, windowDays = 7) {
  log = log || {};
  rounds = rounds || {};
  days = days || {};
  const win = Math.max(1, +windowDays || 7);
  const endDay = isDateKey(date) ? dayNo(date) : null;
  const inWindow = d => endDay != null && isDateKey(d) && endDay - dayNo(d) >= 0 && endDay - dayNo(d) < win;
  const byAxis = {};
  AXES.forEach(a => { byAxis[a.k] = { hits: new Set(), last: '' }; });

  const mark = (ax, key, d) => {
    if (!byAxis[ax] || !isDateKey(d)) return;
    if (isDateKey(date) && d > date) return;
    if (!byAxis[ax].last || d > byAxis[ax].last) byAxis[ax].last = d;
    if (inWindow(d)) byAxis[ax].hits.add(`${key}@${d}`);
  };

  for (let no = 1; no <= BOOK_LAST; no++) {
    const ax = EX_META[no].axis;
    const R = ownKey(rounds, no) ? rounds[no] : null;
    const L = ownKey(log, no) ? log[no] : null;
    if (R && typeof R === 'object') {
      if (isDateKey(R.last)) mark(ax, `ex${no}`, R.last);
      if (isDateKey(R.prev)) mark(ax, `ex${no}`, R.prev);
    }
    if (L && typeof L === 'object') {
      if (isDateKey(L.a)) mark(ax, `ex${no}`, L.a);
      if (isDateKey(L.s)) mark(ax, `ex${no}`, L.s);
    }
  }

  for (const d of Object.keys(days)) {
    if (!isDateKey(d) || (isDateKey(date) && d > date)) continue;
    const e = days[d];
    const dr = e && typeof e === 'object' && e.drills && typeof e.drills === 'object' ? e.drills : null;
    if (!dr) continue;
    if (dr.rs_lip && +dr.rs_lip.done > 0) mark('sovt', 'rs_lip', d);
    if (dr.rs_trill && +dr.rs_trill.done > 0) mark('sovt', 'rs_trill', d);
    if (dr.rs_book && +dr.rs_book.done > 0 && Array.isArray(dr.rs_book.bk)) {
      for (const n of dr.rs_book.bk) {
        const m = exerciseMeta(n);
        if (m) mark(m.axis, `ex${+n}`, d);
      }
    }
  }

  const axes = AXES.map(a => {
    const st = byAxis[a.k];
    const count = st.hits.size;
    return { k: a.k, name: a.name, short: a.short, count, last: st.last, stale: count === 0 };
  });
  return { axes, balanced: axes.every(a => !a.stale) };
}

/* ---------- Condition-aware warm-up & safety advice ---------- */
function conditionAdvice(todayEntry, prevEntry) {
  const t = todayEntry && typeof todayEntry === 'object' ? todayEntry : {};
  const p = prevEntry && typeof prevEntry === 'object' ? prevEntry : {};
  const throat = Array.isArray(t.throat) ? t.throat : [];
  const has = s => throat.includes(s);
  const sore = ['쉰 소리', '긁힘', '따가움'].filter(has);
  const cond = t.cond != null && typeof t.cond !== 'boolean' && Number.isFinite(+t.cond) && +t.cond >= 1 ? +t.cond : null;
  const prevAfter = p.after != null && typeof p.after !== 'boolean' && Number.isFinite(+p.after) && +p.after >= 1 ? +p.after : null;
  const avoidNasal = has('코막힘');

  if (t.stop || sore.length > 0) {
    const tips = [
      '노래·스케일 연습은 멈추고 충분한 수분과 침묵 휴식을 취해요',
      '헛기침·속삭이기·센 기침은 성대에 더 무리가 가니 피해요',
      '쉰 소리나 통증이 2주 이상 이어지면 이비인후과(음성 전문)를 방문해요'
    ];
    if (avoidNasal) tips.push('코가 막힌 상태라 콧소리·허밍 연습은 피하고 코 세척·가습으로 먼저 풀어요');
    return {
      level: 'stop',
      title: t.stop ? '오늘은 목을 쉬어 주세요' : `${sore.join('·')} 증상이 있어 오늘은 쉬는 게 좋아요`,
      tips,
      bpmCap: null,
      avoidNasal
    };
  }

  if ((prevAfter != null && prevAfter <= 5) || (cond != null && cond <= 1)) {
    const tips = [
      '오늘은 ① 준비 → ② 호흡 → ③ 립트릴·텅트릴까지만 가볍게 풀고 마무리해요',
      '④ 스케일을 하더라도 ‘가볍게’ 강도로 편한 중간 음역까지만, 크게 부르지 않기'
    ];
    if (has('건조함')) tips.push('미지근한 물을 자주 마시고, 립트릴을 천천히 부드럽게 시작해요');
    if (has('잠김')) tips.push('갑자기 고음으로 가지 말고 1·2번 몸풀기를 천천히 충분히 해요');
    if (has('가래')) tips.push('헛기침 대신 물 한 모금 삼키고 가벼운 립트릴 진동으로 풀어요');
    if (avoidNasal) tips.push('코막힘이 있어 콧소리(5·6번)·입 다문 허밍(14~18번)은 무리하지 말고 립트릴·열린 모음 위주로 해요');
    return {
      level: 'rest',
      title: prevAfter != null && prevAfter <= 5
        ? `어제 목 상태(${prevAfter}점)가 낮았어요 · ①~③단계만 가볍게`
        : '오늘 컨디션이 낮아요 · 몸풀기 위주로 가볍게',
      tips,
      bpmCap: 76,
      avoidNasal
    };
  }

  const flags = ['잠김', '건조함', '가래', '코막힘'].filter(has);
  if (flags.length > 0 || (cond != null && cond <= 2)) {
    const tips = [];
    if (has('잠김')) tips.push('립트릴·텅트릴(1~4번)을 평소보다 느리게 충분히 해 목을 천천히 깨워요');
    if (has('건조함')) tips.push('연습 전·중간에 미지근한 물을 자주 마시고, 공기를 세게 밀지 않아요');
    if (has('가래')) tips.push('헛기침은 성대를 부딪치게 해요 · 물 한 모금 후 부드러운 립트릴로 풀어요');
    if (avoidNasal) tips.push('코막힘이 있을 때는 콧소리(5·6번)나 입 다문 허밍(14~18번)을 코로 밀어 넣지 말고 립트릴·열린 모음 위주로 조절해요');
    if (cond != null && cond <= 2) tips.push('볼륨은 중간 이하(메조포르테), 편하게 이어지는 최고음까지만 불러요');
    return {
      level: 'caution',
      title: flags.length ? `${flags.join('·')} 상태예요 · 몸풀기를 넉넉히` : '컨디션이 평소보다 낮아요 · 무리하지 말고 천천히',
      tips,
      bpmCap: has('잠김') || (cond != null && cond <= 2) ? 76 : 80,
      avoidNasal
    };
  }

  return {
    level: 'ok',
    title: '목 상태 좋아요 · 오늘 루틴 그대로 시작해요',
    tips: [
      '①~③ 몸풀기로 힘을 뺀 뒤 ④ 오늘의 스케일과 복습을 차분히 이어가요',
      '크게 부르지 말고(메조포르테 이하), 20~25분마다 5~10분 쉬며 물을 마셔요'
    ],
    bpmCap: null,
    avoidNasal: false
  };
}

/* 3부 기술 유지: the book's ways to keep speech-level singing inside a song */
const SONG = [
  { no: 27, name: '몸 숙이기', good: '고음이 무서워서 몸이 미리 굳는 걸 풀어 줘요', text: '막히는 음에 다가갈 때 몸을 앞으로 숙이고, 그 음이 끝나면 다시 서요. 다가오는 바닥 때문에 ‘올라간다’보다 ‘내려간다’고 느껴져 겁이 줄어요.' },
  { no: 28, name: '살짝 울먹이기', good: '목이 조이기 시작할 때 다시 편한 자리로 돌려놔요', text: '소리에 살짝 ‘울먹임’을 넣어 바깥 근육이 끼어들지 않게 해요. 필요 없다는 걸 몸에 잠깐 상기시키는 용도로만.' },
  { no: 29, name: '모음 바꾸기', good: '특정 모음에서만 막히는 음을 뚫어 줘요', text: '그 음의 모음이 낮은 음역에 묶여 안 올라가면, 아래 표의 다른 모음으로 그 음을 시작했다가 같은 자리에서 원래 모음으로 바꿔요.' },
  { no: 30, name: '키 올려 부르기', good: '한 음역에 갇히지 않게 하고, 원래 키를 더 편하게 만들어 줘요', text: '노래를 원래보다 높게 옮겨 불러요. 한 음역에 갇히지 않게, 문제없는 노래도 가끔 확인용으로.' }
];
/* Part 3 song-transfer priority sorted by active weakness (recommended items first in songEx priority order) */
function songPriority(weakId) {
  const w = weaknessOf(weakId);
  if (!w || !Array.isArray(w.songEx) || !w.songEx.length) {
    return SONG.map(item => ({ ...item, recommended: false }));
  }
  return SONG
    .map(item => ({ ...item, recommended: w.songEx.includes(item.no) }))
    .sort((a, b) => {
      if (a.recommended !== b.recommended) return a.recommended ? -1 : 1;
      if (a.recommended) return w.songEx.indexOf(a.no) - w.songEx.indexOf(b.no);
      return a.no - b.no;
    });
}
/* 29번: if the problem vowel is … try … */
const VOWEL_SUB = [
  ['에이 (may)', '이 (we)'], ['애 (cat)', '에 (let)'], ['에 (let)', '짧은 이 (sit)'], ['짧은 이 (sit)', '이 (we)'],
  ['아 (father)', '어 (mother)'], ['어 (mother)', '짧은 우 (foot)'], ['짧은 우 (foot)', '우 (toot)']
];
/* 실전 연습 전 주의 사항 and the author's answers */
const CAUTIONS = [
  '말하는 높이(스피치 레벨)를 잃거나, 가슴소리-머리소리 연결이 끊기거나, 힘들고 애쓰는 느낌이 들면 그 연습은 바로 멈추기',
  '목이 조금이라도 상하는 느낌이면 계속하지 말고 병원부터',
  '피아노 끝까지 올라갈 필요 없어요. 가장 높은 음은 편하게 이어지는 데까지만',
  '크게 부르지 않기: 가장 커도 중간 세기(메조포르테), 고른 비브라토가 유지되는 만큼만',
  '한 연습이 바르게 될 때까지 하고 다음으로. 빠르게는 보통 빠르기에서 한 음씩 깨끗해진 다음에',
  '감기·피로처럼 몸이 안 좋은 날은 쉬기. 노래 전엔 먹지 않기, 헛기침·센 기침 피하기'
];

/* 발음 찾기 */
const PRON = {
  table: [
    ['모음 순서', 'ㅣ ㅔ ㅏ ㅓ ㅗ ㅜ', '앞 = 밝고 가슴 울림 쪽 / 뒤 = 둥글고 머리 울림 쪽'],
    ['자음 순서', 'ㄲ ㄱ ㅃ ㅂ ㅁ ㄴ ㅍ ㅎ', '앞 = 바람 끊김·가슴 울림 쪽 / 뒤 = 바람 열림·머리 울림 쪽'],
    ['고음에서 모음 바꾸기', 'ㅐ→ㅔ, ㅏ→ㅓ, ㅓ→ㅗ', '']
  ],
  A: { title: '모음 찾기', lead: '내가 막히는 음 근처에서 “머” 5음 스케일', back: '조이고 질러지면 → 모 → 무 (뒤로 한 칸씩)', front: '뒤집히면 → 마 → 메 → 미 (앞으로 한 칸씩)', pick: '가장 편하게 높은 소리가 난 모음을 골라 적어요' },
  B: { title: '자음 찾기', lead: '모음 찾기에서 찾은 모음으로 자음만 바꾸기', back: '목에 힘 들어가고 음정 안 닿으면 → ㅁ에서 ㄴ → ㅍ → ㅎ (뒤로)', front: '바람 새고 가성 되면 → ㅁ에서 ㅂ → ㅃ → ㄱ → ㄲ (앞으로)', pick: '가장 편한 자음+모음 조합을 골라 적어요' },
  C: { title: '가사에 입히기', lead: '연습곡 고음 가사의 ㅐ/ㅏ/ㅓ를 바꾼 모음으로 ×3 → 원래 가사로 ×2 (바꾼 느낌 유지)' }
};

/* 노래할 때 기억할 것 */
const CUES = [
  ['숨 들이쉴 때', '옆구리가 넓어지는지만 확인'],
  ['부르는 동안', '배는 서서히 들어가되 딱딱하지 않게, 옆구리는 넓게 유지 (“스—”처럼 일정한 바람)'],
  ['고음', '배 넣는 속도만 빨라짐. 더 세게 짜지 않기, 바람 끊기지 않게'],
  ['호흡 방향', '배에서 입 앞으로 곧장 보내지 않기 → 위·뒤로 돌아서 앞으로'],
  ['혀뿌리', '누르지 않기 (들라는 정확한 의도는 선생님께 확인하기)'],
  ['입', '크게 벌리지 말고 작게, ‘오’ 모양 쪽으로'],
  ['턱', '흔들리지 않게 (엄지 물었을 때 느낌 기억)'],
  ['느낌', '멀리 있는 사람 부르듯 (“야~”, “어머니~”)']
];
const CUE_ONE = '한 번에 하나만 신경 쓰기: 오늘 집중할 것 1개 정하고 시작';

/* ---------- Hangul: syllables for the ladders, and the high-note vowel change for lyrics ---------- */
const V = ['ㅣ', 'ㅔ', 'ㅏ', 'ㅓ', 'ㅗ', 'ㅜ'], C = ['ㄲ', 'ㄱ', 'ㅃ', 'ㅂ', 'ㅁ', 'ㄴ', 'ㅍ', 'ㅎ'];
const V_JUNG = { 'ㅣ': 20, 'ㅔ': 5, 'ㅏ': 0, 'ㅓ': 4, 'ㅗ': 8, 'ㅜ': 13 };
const C_CHO = { 'ㄲ': 1, 'ㄱ': 0, 'ㅃ': 8, 'ㅂ': 7, 'ㅁ': 6, 'ㄴ': 2, 'ㅍ': 17, 'ㅎ': 18 };
const syl = (c, v) => String.fromCharCode(0xAC00 + (C_CHO[c] * 21 + V_JUNG[v]) * 28);
const SHIFT = { 1: 5, 0: 4, 4: 8 }; /* 중성 index: ㅐ→ㅔ, ㅏ→ㅓ, ㅓ→ㅗ — once, never ㅏ→ㅓ→ㅗ */
/* 사랑해 → 서렁헤; returns the text and which character positions changed */
function shiftVowels(text) {
  const chars = Array.from(String(text || '').normalize('NFC')), changed = [];
  const out = chars.map((ch, i) => {
    const code = ch.charCodeAt(0);
    if (code < 0xAC00 || code > 0xD7A3) return ch;
    const k = code - 0xAC00, jung = Math.floor(k % 588 / 28), to = SHIFT[jung];
    if (to == null) return ch;
    changed.push(i);
    return String.fromCharCode(0xAC00 + Math.floor(k / 588) * 588 + to * 28 + k % 28);
  });
  return { text: out.join(''), chars: out, changed };
}

window.Practice = {
  STOP_RULES, GROUPS, ITEMS, BY_ID, ORDER, LEGACY_IDS, LEGACY_LIGHT, HISS_MEMO, PANT_MEMO, HISS_SEC, PANT_SEC,
  BOOK_FIRST, BOOK_LAST, STEPS, PLAN, STAGES, LEVELS, LEVEL, levelOf, REP_MIN, KEEP_FROM, OLD_DAYS, NUDGE_DAYS, SKIP_TO,
  AXES, axisOf, exerciseMeta, WEAKNESSES, weaknessOf, detectWeaknesses, weaknessPick,
  sungBefore, reviewPicksDetailed, reviewPicks, keeping, keepPick, axisCoverage, conditionAdvice,
  SONG, songPriority, VOWEL_SUB, CAUTIONS, PRON, CUES, CUE_ONE, V, C, syl, shiftVowels
};
})();
