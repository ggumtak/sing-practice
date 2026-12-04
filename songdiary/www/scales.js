/* 노래일기 — scale practice: the exercises vocal teachers use, note names, and pitch detection for '내 음 보기' */
(function () {
'use strict';

/* steps are semitones above the note you pressed, which counts as 도 (movable do) */
const PRESETS = [
  { id: 'five', name: '5음 스케일', steps: [0, 2, 4, 5, 7, 5, 4, 2, 0], good: '가장 기본이 되는 5음 순차 연습이에요. 발음 찾기와 워밍업에 좋아요', weak: ['vowel', 'tension'] },
  { id: 'three', name: '3음 스케일', steps: [0, 2, 4, 2, 0], good: '짧고 편한 폭으로 목에 힘 빼며 음정 중심을 잡아요', weak: ['tension', 'breathy'] },
  { id: 'down5', name: '내려오는 5음', steps: [7, 5, 4, 2, 0], good: '위에서 가볍게 시작해 내려오며 고음 압박과 전환 구간 부담을 줄여요', weak: ['break', 'tight'] },
  { id: 'arp', name: '아르페지오', steps: [0, 4, 7, 4, 0], good: '화음 간격으로 뛰며 음정 이동을 가볍게 익혀요', weak: ['agility', 'tight'] },
  { id: 'octarp', name: '옥타브 아르페지오', steps: [0, 4, 7, 12, 7, 4, 0], good: '한 옥타브를 매끄럽게 오르내리며 가슴소리-머리소리 연결을 연습해요', weak: ['break', 'tight'] },
  { id: 'octrep', name: '옥타브 반복', steps: [0, 4, 7, 12, 12, 12, 12, 12, 7, 4, 0], good: '꼭대기 음을 여러 번 가볍게 짚으며 고음에서 목이 조이지 않게 유지해요', weak: ['sustain', 'tight', 'breathy'] },
  { id: 'nine', name: '9음 스케일', steps: [0, 2, 4, 5, 7, 9, 11, 12, 14, 12, 11, 9, 7, 5, 4, 2, 0], good: '한 옥타브 넘는 긴 흐름을 고른 숨과 민첩한 음정으로 이어 가요', weak: ['agility', 'sustain', 'break'] },
  { id: 'octjump', name: '옥타브 점프', steps: [0, 12, 0], good: '한 번에 옥타브를 뛰어넘으며 고음 도약 때 목을 뻗는 습관을 줄여요', weak: ['agility', 'break', 'tension'] },
  { id: 'minor', name: '단조 5음', steps: [0, 2, 3, 5, 7, 5, 3, 2, 0], good: '단조 발라드에서 흔한 반음(단3도) 음정과 모음 균형을 다듬어요', weak: ['vowel', 'agility'] }
];
/* ---------- Singing for the Stars (Seth Riggs): every scale in exercises 1~26 ----------
   The book writes each exercise from C (= 도) and mostly goes up a semitone at a time (going back down is ours);
   dir 'down': the book repeats it a semitone lower each time (12, 25), so auto play only goes down.
   d: length of each note in beats (a quarter note = 1 beat, 3/4 time), tie: notes held on from the one before
   (the vowel changes, the piano doesn't strike again), st: short, detached notes, glide: one sliding tone.
   v: what is sung, as [mark, 한글, book]. start: where the book starts it — low / mid / high (the break) */
const ONE5 = [0, 4, 7, 12, 16, 19, 17, 14, 11, 7, 5, 2, 0]; /* 도미솔도미솔 파레시솔파레도 */
const JUMP = [0, 7, 4, 12, 7, 4, 0]; /* 도솔미도솔미도 */
const JUMP2 = JUMP.concat([7, 4, 12, 7, 4, 0]);
const NAY = [0, 4, 7, 12, 12, 12, 12, 7, 4, 0]; /* 도미솔 도도도 도솔미 도 */
const LONG = [0, 4, 7, 12, 12, 7, 4, 0]; /* 도미솔 도(길게)… 도솔미 도 */
const beats = (n, b, last = 3) => Array(n).fill(b).concat(last);
const EIGHTHS12 = beats(12, 0.5), QUARTERS12 = beats(12, 1);
const CRY = [['a', '멈', 'mum'], ['b', '거', 'guh'], ['c', '고', 'go'], ['d', '기', 'gee'], ['e', '쿠', 'koo']];
const VOW5 = [['a', '우', 'Oo'], ['b', '오', 'Oh'], ['c', '어', 'Uh'], ['d', '이', 'Ee'], ['e', '아', 'Ah']];
const WEE = [['a', '위', 'Wee'], ['b', '기', 'Gee']];
const MM = [['', '음 (입 다물고)', 'Mm']];
/* the book's 'Approximate starting pitch' for all 4 voice types, as the 도 of the first round (MIDI: 48 = 1옥 도 C3).
   12·21·25 are written 8va (an octave lower than sung; 12 starts on 도+12, so its 도 is stored here);
   14 has none printed: just below the break */
const VOICES = [
  { k: 'soprano', name: '소프라노', sub: '높은 여성 음역', defaultTop: 81 },
  { k: 'alto', name: '알토', sub: '낮은 여성·미성', defaultTop: 77 },
  { k: 'tenor', name: '테너', sub: '높은 남성 음역', defaultTop: 72 },
  { k: 'bass', name: '베이스·바리톤', sub: '낮은 남성 음역', defaultTop: 65 }
];
const SOPRANO = { 1: 55, 2: 55, 3: 55, 4: 55, 5: 61, 6: 55, 7: 61, 8: 55, 9: 55, 10: 58, 11: 58, 12: 67, 13: 65,
  14: 65, 15: 55, 16: 55, 17: 55, 18: 55, 19: 58, 20: 61, 21: 66, 22: 67, 23: 67, 24: 67, 25: 79, 26: 55 };
const ALTO = { 1: 52, 2: 52, 3: 52, 4: 52, 5: 61, 6: 55, 7: 61, 8: 55, 9: 52, 10: 58, 11: 58, 12: 65, 13: 60,
  14: 62, 15: 55, 16: 55, 17: 55, 18: 55, 19: 58, 20: 61, 21: 61, 22: 58, 23: 58, 24: 58, 25: 73, 26: 52 };
const TENOR = { 1: 48, 2: 48, 3: 48, 4: 48, 5: 55, 6: 48, 7: 55, 8: 48, 9: 48, 10: 55, 11: 55, 12: 61, 13: 48,
  14: 60, 15: 48, 16: 48, 17: 48, 18: 48, 19: 55, 20: 55, 21: 56, 22: 55, 23: 55, 24: 55, 25: 67, 26: 48 };
const BASS = { 1: 41, 2: 41, 3: 41, 4: 41, 5: 55, 6: 43, 7: 55, 8: 43, 9: 41, 10: 46, 11: 51, 12: 56, 13: 48,
  14: 57, 15: 43, 16: 43, 17: 43, 18: 43, 19: 51, 20: 51, 21: 51, 22: 51, 23: 51, 24: 51, 25: 67, 26: 41 };
const VOICE_STARTS = { soprano: SOPRANO, alto: ALTO, tenor: TENOR, bass: BASS };
const voiceOf = k => VOICES.find(v => v.k === k) || VOICES[2];
function voiceStart(no, voice) {
  const k = voiceOf(voice).k;
  const n = typeof no === 'object' && no ? no.no : typeof no === 'string' && /^b\d+$/i.test(no) ? +no.slice(1) : Number(no);
  const tbl = VOICE_STARTS[k];
  if (Number.isInteger(n) && Object.prototype.hasOwnProperty.call(tbl, n)) return tbl[n];
  return tbl[1];
}
const BOOK = [
  { no: 1, axis: 'sovt', role: 'warmup', shape: 'arp15', weak: ['tight', 'break', 'tension'],
    good: ['입술·얼굴·목에 들어간 쓸데없는 힘을 빼 줘요', '숨을 너무 세지도 약하지도 않게, 알맞게 쓰는 감각이 생겨요', '낮은 음에서 높은 음까지 끊기지 않고 이어 부르는 길을 닦아요 (매일 몸풀기로 최고)'], name: '립트릴 (쭉 이어서)', sound: '“어~” 하며 입술 부르르', steps: ONE5, d: EIGHTHS12, start: 'low',
    how: '입술을 가볍게 다물고 숨을 내보내 “부르르” 떨리게 해요(말이 “푸르르” 콧바람 부는 소리처럼). 그 상태로 “어~” 소리를 내며 피아노를 따라가요: 도 미 솔 높은도 미 솔 하고 쭉 올라갔다가 다시 쭉 내려와요.',
    text: ['잘 안 떨리면: 양손 검지로 입꼬리 옆 볼을 살짝 눌러 올려 입술 주변 살을 받쳐 주세요. 그러면 입술이 가벼워져요.', '숨을 세게 밀지 말고 입술이 저절로 떨리게 둬요. 천천히, 고르게 떨릴수록 좋아요.', '음이 조금 틀려도 괜찮아요. 처음엔 힘 빼기와, 높은 데서 소리가 갑자기 얇아지며 “끊기지” 않는 게 중요해요.', '낮은 음은 입 앞으로 나가고, 올라갈수록 소리가 입천장 뒤쪽으로 옮겨 가는 느낌이 나요. 정상이에요.'] },
  { no: 2, axis: 'sovt', role: 'warmup', shape: 'arp15', weak: ['tension', 'tight', 'break'],
    good: ['혀뿌리의 힘을 빼 줘요 (혀가 굳으면 고음에서 목이 조여요)', '립트릴처럼 낮은 음~높은 음을 끊김 없이 잇는 연습이 돼요'], name: '텅트릴 (쭉 이어서)', sound: '“드르르” 혀 떨며 “어~”', steps: ONE5, d: EIGHTHS12, start: 'low',
    how: '혀끝을 윗니 뒤 잇몸에 가볍게 대고 “드르르르” 굴리면서, “어~” 소리로 립트릴과 같은 음(도미솔~ 쭉 올라갔다 내려오기)을 불러요.',
    text: ['혀가 안 굴러가면 “ㄹ”을 빠르게 반복하듯 해 보세요. 그래도 안 되면 립트릴로 대신해도 돼요.', '목표는 립트릴과 같아요: 머리소리(높은 소리)까지 올라가도 소리가 끊기지 않게.'] },
  { no: 3, axis: 'sovt', role: 'warmup', shape: 'skip', weak: ['agility', 'tight'],
    good: ['음이 크게 뛰어도 목으로 붙잡지 않는 습관이 생겨요', '한 음씩 정확히 짚는 음정 감각에도 좋아요'], name: '립트릴 (건너뛰며)', sound: '“어~” 하며 입술 부르르', steps: JUMP, d: beats(6, 0.5), start: 'low',
    how: '립트릴은 똑같고, 음을 하나씩 건너뛰며 불러요: 도 → 솔 → 미 → 높은도 → 솔 → 미 → 도. 음 사이가 멀어서 목 힘을 더 놓아야 해요.',
    text: ['음 사이를 “우웅~” 미끄러뜨리지 말고 한 음씩 또박또박 내요.', '높은 음으로 뛸 때는 “같은 높이를 낸다, 오히려 내려간다”는 마음으로 다가가면 목을 뻗지 않게 돼요.'] },
  { no: 4, axis: 'sovt', role: 'warmup', shape: 'skip', weak: ['agility', 'tension'],
    good: ['음을 건너뛸 때도 혀·목에 힘이 안 들어가게 해 줘요'], name: '텅트릴 (건너뛰며)', sound: '“드르르” 혀 떨며 “어~”', steps: JUMP, d: beats(6, 0.5), start: 'low',
    how: '텅트릴은 똑같고, 음을 하나씩 건너뛰며 불러요: 도 → 솔 → 미 → 높은도 → 솔 → 미 → 도.', text: [] },
  { no: 5, axis: 'closure', role: 'temporary', shape: 'rep', weak: ['breathy', 'break'],
    caution: '단기 교정용이에요. 성대가 얇게 붙는 느낌을 알면 오래 쓰지 말고 엣지(14번~) 단계로 넘어가요.',
    good: ['높은 음은 성대가 “얇아져서” 나는 거라는 걸 몸으로 느끼게 해 줘요', '고음에서 굵은 가슴소리로 버티며 지르는 버릇을 깨는 데 좋아요'], name: '“네이” 콧소리', sound: '“네이 네이” 약간 코맹맹하게', v: [['', '네이', 'nay']], steps: NAY, d: beats(9, 1), start: 'mid',
    how: '“네이 네이 네이” 하고 불러요. 놀릴 때 “메롱~” 하는 것 같은, 약간 코맹맹한 소리예요. 일부러 코로 밀어 넣지는 마세요. ㄴ 발음만으로 충분해요.',
    text: ['왜 하나: 울대(목 앞 울대뼈)가 살짝 올라가며 성대가 얇아지는 느낌을 잠깐 경험하는 연습이에요. 실제 노래를 이렇게 부르라는 게 아니에요.', '올라갈 때 가슴소리(말할 때 쓰는 굵은 소리)로 힘껏 뻗어 올리지 말고, 얇고 가볍게.', '이 연습은 “가슴소리와 머리소리가 이어지는 느낌”을 알게 되면 그만해요. 오래 하면 그 자세로 굳어요.'] },
  { no: 6, axis: 'closure', role: 'temporary', shape: 'arp15', weak: ['breathy', 'break'],
    caution: '단기 교정용이에요. 연결 감각이 잡히면 중단해요.',
    good: ['“네이”의 느낌을 더 넓은 음역(1옥타브 반)에서 익혀요'], name: '“네이” 쭉 이어서', sound: '“네이 네이” 약간 코맹맹하게', v: [['', '네이', 'nay']], steps: ONE5, d: EIGHTHS12, start: 'low',
    how: '“네이” 콧소리는 똑같고, 음이 도미솔~ 쭉 이어서 1옥타브 반을 올라갔다 내려와요.', text: [] },
  { no: 7, axis: 'vowel', role: 'temporary', shape: 'rep', weak: ['tight', 'vowel'],
    caution: '단기 교정용이에요. (b)거~(e)쿠는 혀 움직임 때문에 (a)멈만큼 높이 올리지 마세요.',
    good: ['높이 올라갈 때 울대가 따라 올라가 목이 조이는 버릇을 고쳐 줘요', '말할 때 목 자세에 더 가까운 상태로 높이 가는 연습이에요'], name: '“멈” 크라이', sound: '울 것 같은 목소리로 “멈”', v: CRY, steps: NAY, d: beats(9, 1), start: 'mid',
    how: '울음이 터지기 직전처럼 살짝 울먹이는 목소리로 “멈 멈 멈” 불러요(지나치게 말고). 이렇게 하면 올라갈 때 울대가 따라 올라가지 않아요.',
    text: ['(a) 멈: 올라가도 “맘”으로 입이 벌어지지 않게 끝까지 “멈”. 입천장 뒤쪽은 편히 두고, 높아질수록 소리가 그 뒤로 가게.', '(b)~(e) 거·고·기·쿠는 혀가 움직여서 더 어려워요. “멈”만큼 높이 가지 말고 편한 데까지만.', '이 울먹임은 잠깐 쓰는 도구예요. 나중 단계(엣지 소리 연습부터)에서는 버려요. 울대는 억지로 올리지도 내리지도 않는 게 최종 목표예요.'] },
  { no: 8, axis: 'vowel', role: 'temporary', shape: 'arp15', weak: ['tight', 'vowel'],
    caution: '단기 교정용이에요. (b)~(e)는 편한 높이까지만 하고, 편해지면 14번 이후로 넘어가요.',
    good: ['“멈” 크라이의 효과를 더 넓은 음역에서'], name: '크라이 쭉 이어서', sound: '울 것 같은 목소리로', v: CRY, steps: ONE5, d: EIGHTHS12, start: 'low',
    how: '울먹이는 “멈”은 똑같고, 음이 도미솔~ 쭉 이어서 1옥타브 반을 올라갔다 내려와요.', text: [] },
  { no: 9, axis: 'vowel', role: 'temporary', shape: 'arp15', weak: ['tight', 'vowel'],
    caution: '울대가 들리지 않을 만큼만 살짝 울먹이고, 연결이 잡히면 2부로 넘어가요.',
    good: ['진짜 모음(우·오·어·이·아)으로 고음까지 이어 가는 첫 연습이에요', '고음에서 소리가 “꽥” 하고 넓게 퍼지는 걸 막아 줘요'], name: '부엉이 소리', sound: '살짝 울먹이는 둥근 소리', v: VOW5, steps: ONE5, d: EIGHTHS12, start: 'low',
    how: '7번에서처럼 살짝 울먹이는 목소리로 우·오·어·이·아를 불러요. 울먹임은 울대가 따라 올라가지 않을 만큼만 아주 조금. 올라갈수록 부엉이 “후~”처럼 속이 빈 둥근 소리로.',
    text: ['높은 음이 바람 새는 소리처럼 약해져도 괜찮아요. 처음부터 끝까지 끊기지 않는 게 중요해요.', '모음은 말할 때 발음 그대로. “오”는 입술을 “우”처럼 작게 모으고 불러야 높은 데서 “와”로 퍼지지 않아요.', '높은 데서는 턱을 아주 살짝만 내려 공간을 줘요. 턱에 힘줘서 붙잡지는 말기.'] },
  { no: 10, axis: 'vowel', role: 'temporary', shape: 'hold', weak: ['sustain', 'tight', 'vowel'],
    caution: '꼭대기에서 목으로 붙잡지 말고 둥글게 유지해요.',
    good: ['높은 음을 길게 끌면서도 가슴소리-머리소리 연결을 지키는 힘이 생겨요'], name: '부엉이 꼭대기 길게', sound: '살짝 울먹이는 둥근 소리', v: VOW5, steps: [0, 4, 7, 12, 7, 4, 0], d: [1, 1, 1, 4, 1, 1, 3], start: 'mid',
    how: '부엉이 “후~” 소리는 똑같고, 맨 꼭대기 음을 길게 끌어요.', text: [] },
  { no: 11, axis: 'bridge', role: 'temporary', shape: 'skip', weak: ['agility', 'tight', 'break'],
    caution: '연결 감각이 잡히면 5~11번은 중단하고 14번 이후 스피치 레벨 연습을 써요.',
    good: ['고음에서 힘을 “놓는” 감각이 생겨요 (꽉 쥐면 다음 음이 안 맞아요)', '음이 크게 뛰는 노래 부분에 대비가 돼요'], name: '부엉이 건너뛰며', sound: '바람 섞인 둥근 소리', v: VOW5, steps: JUMP2, d: EIGHTHS12, start: 'mid',
    how: '부엉이 “후~”처럼 바람 섞인 소리로, 음을 하나씩 건너뛰며 불러요: 도 → 솔 → 미 → 높은도…',
    text: ['뛸 때마다 앞 음에 준 힘을 “탁” 놓아야 다음 음에 맞출 수 있어요.', '다만 너무 놓아서 가성(힘 빠진 여린 소리)으로 끊기지는 않게, 가슴소리가 머리소리로 이어지게 해요.', '이어지는 느낌을 알면 이 연습들은 그만해요. 립트릴·텅트릴은 계속 몸풀기로 써요.'] },
  { no: 12, axis: 'bridge', role: 'rescue', shape: 'down', weak: ['break'],
    caution: '목이 굳어 연결이 안 될 때만 써요. (b)기는 (a)위만큼 높이 시작하지 마세요.',
    good: ['목이 너무 굳어서 연결이 안 되는 사람용이에요', '가성으로 높은 데의 편안함을 먼저 느끼고, 그걸 가슴소리에 이어 붙여요'], name: '가성에서 내려오기', sound: '여린 가성으로 “위~”', v: WEE, steps: [12, 7, 4, 0], d: [1, 1, 1, 3], start: 'high', dir: 'down',
    how: '가성(남자가 여자 목소리 흉내 낼 때 나는 가늘고 힘 빠진 소리)으로 “위”를 시작해서, 내려오며 가슴소리로 넘어가요. “쿵” 떨어지듯 넘어가지 말고 부드럽게.',
    text: ['할 때마다 가슴소리가 조금 더 또렷이 들어오게 해요. 가슴소리가 들어오는 순간 당황해서 움켜쥐지 말고 가볍게.', '(b) “기”는 혀 때문에 “위”만큼 높이 시작하기 어려워요.', '책은 한 번 하고 반음 내려 반복해요. 가슴소리↔머리소리가 이미 매끄럽게 이어지면 이 연습은 건너뛰어도 돼요.'] },
  { no: 13, axis: 'bridge', role: 'rescue', shape: 'arp15', weak: ['break'],
    caution: '고음이 이미 이어지면 건너뛰어도 돼요. (b)기는 편한 높이까지만.',
    good: ['가슴소리↔머리소리를 오가는 길을 닦아서 노래 중 목소리가 뒤집히는 걸 줄여요'], name: '가슴↔머리 오가기', sound: '말소리로 “위~” 시작', v: WEE, steps: ONE5, d: EIGHTHS12, start: 'low',
    how: '가슴소리(말소리)로 “위”를 시작해 올라가며 머리소리로, 다시 내려오며 가슴소리로 돌아와요. “기”는 “위”만큼 높이 가지 말기.',
    text: ['매끄럽게 오가게 되면 앞의 “네이”·울먹임·“후~” 연습을 다시 해 봐도 좋아요.'] },
  { no: 14, axis: 'closure', role: 'core', shape: 'glide', weak: ['breathy', 'break'],
    caution: '성대 가장자리만 아주 가볍게, 가성으로 끊기지 않게 올려요.',
    good: ['“말하는 높이” 소리가 어디서 나는지 처음 찾는 연습이에요', '아주 적은 힘으로 높이 갈 수 있다는 걸 느끼게 해 줘요'], name: '엣지 허밍', sound: '입 다물고 “음~” 지글지글', v: MM, steps: [0, 7, 0], d: [1.5, 1.5, 2], glide: true, start: 'high',
    how: '입을 다물고 “음~” 하는데, 오래된 문이 “끼이익” 열릴 때처럼 아주 작고 가늘게 지글지글 긁히는 소리로 내요. 그 소리로 시작해서 “끼익~↗” 하고 위로 미끄러져 올려요.',
    text: ['이게 “엣지 소리”예요: 성대 가장자리만 살짝 붙여서 나는, 공기가 거의 안 드는 작은 소리. 2부는 전부 이 소리로 시작해요.', '잘 모르겠으면: 아침에 막 깼을 때 나오는 갈라진 “으~” 소리, 또는 “음?” 하고 의아하게 묻는 소리를 아주 작게, 목에 힘 없이 내 보세요. 끝이 살짝 지글거리면 맞아요.', '시작 높이: 목소리가 뒤집히는 곳 바로 아래, 말소리(가슴소리)로 편하게 나는 곳.', '가성(힘 빠진 여린 소리)으로 바뀌어 끊기지 않게, 지글거림을 유지한 채 올라가요. 책은 올리기만 하고, 앱은 다시 내려와요.'] },
  { no: 15, axis: 'closure', role: 'core', shape: 'arp15', weak: ['breathy', 'tight', 'tension'],
    caution: '턱 바로 밑을 손가락으로 대고 말랑한지 확인해요.',
    good: ['음마다 편한 시작 자리를 다시 잡는 습관이 생겨요', '턱 밑을 만지며 목에 힘이 들어가는지 스스로 확인하는 법을 익혀요'], name: '엣지 끊어서', sound: '“음~” 엣지 + 살짝 울먹임', v: MM, steps: ONE5, d: QUARTERS12, st: [1, 2, 4, 5, 7, 8, 10, 11], start: 'low',
    how: '앞에서 익힌 엣지 소리로 더 낮은 데서 시작하고, 살짝 울먹이는 느낌을 섞어요. 악보대로 짧게 끊었다가 다시 내요.',
    text: ['공기를 세게 누르지 말고, 이어질 만큼만. 많이 쓴다고 좋은 게 아니에요.', '끊었다 다시 내는 건 매번 “말하는 높이”에서 소리를 새로 잡기 위해서예요.', '확인법: 턱 바로 밑(목 앞 말랑한 곳)에 손가락을 대 보세요. 음을 끄는 동안 계속 말랑해야 해요. 딱딱해지면 힘이 들어간 거예요.'] },
  { no: 16, axis: 'closure', role: 'core', shape: 'arp15', weak: ['breathy', 'tension'],
    caution: '턱 밑 긴장 없이 세 음마다 부드럽게 다시 잡아요.',
    good: ['더 적게 끊어도 편한 자리를 유지하게 돼요'], name: '엣지 덜 끊어서', sound: '“음~” 엣지 소리', v: MM, steps: ONE5, d: QUARTERS12, st: [2, 5, 8, 11], start: 'low',
    how: '엣지 끊어서 하기와 같은데, 끊는 횟수를 줄여요(세 음마다 한 번만).', text: [] },
  { no: 17, axis: 'closure', role: 'core', shape: 'arp15', weak: ['breathy', 'sustain', 'break'],
    caution: '숨 압력이 쌓이지 않게 끝까지 고르게 유지해요.',
    good: ['끊지 않고 한 번에 전 음역을 이어 부르는 힘이 생겨요', '숨을 끝까지 고르게 쓰는 감각이 생겨요'], name: '엣지 이어서', sound: '“음~” 엣지 소리', v: MM, steps: ONE5, d: QUARTERS12, start: 'low',
    how: '처음에만 엣지 소리로 잡고, 끝까지 끊지 않고 쭉 이어요.',
    text: ['숨의 압력이 쌓이면 안 돼요. 올라갈 때나 내려올 때나 고르게. 쌓이면 소리가 걸리고 “짜는” 소리가 나요.', '성대 안쪽 가장자리만 살짝 쓰는 느낌. 잘 되면 조금씩 공기와 소리를 더 써도 돼요.', '턱 밑을 손가락으로 계속 확인해요(침 삼킬 때 움직이는 근육이 조이지 않게).'] },
  { no: 18, axis: 'closure', role: 'core', shape: 'hold', weak: ['sustain'],
    caution: '꼭대기에서 자연스러운 비브라토를 막지 마세요.',
    good: ['고음을 길게 유지하는 힘과 자연스러운 떨림(비브라토)이 생겨요'], name: '꼭대기 길게', sound: '“음~” 엣지 조금 덜', v: MM, steps: ONE5, d: QUARTERS12.map((b, i) => (i === 5 ? 3 : b)), start: 'low',
    how: '엣지 소리를 조금 덜 쓰면서, 맨 꼭대기 음을 길게 끌어요.',
    text: ['꼭대기에서 자연스럽게 떨리는 소리(비브라토)를 막지 마세요. 꽉 눌러 일자로 뻗는 소리가 나면 힘이 과한 거예요.'] },
  { no: 19, axis: 'bridge', role: 'core', shape: 'skip', weak: ['agility', 'breathy'],
    caution: '엣지를 줄이고 바람을 조금씩 섞되 연결은 유지해요.',
    good: ['도움(엣지 소리) 없이도 연결되는 쪽으로 넘어가는 다리예요', '소리가 더 풍성해지기 시작해요'], name: '엣지 빼기', sound: '“음~” 바람 조금 더', v: MM, steps: JUMP2, d: QUARTERS12, start: 'mid',
    how: '이제 엣지 소리를 조금씩 빼요. 할 때마다 지글거림 대신 바람을 조금 더 섞어서 성대를 풀어 줘요.',
    text: ['소리가 끊기지는 않게. 목이 풀리는 느낌이 들면 ‘이제 잘 돼요’를 눌러 다음 연습으로.'] },
  { no: 20, axis: 'vowel', role: 'core', shape: 'hold', weak: ['vowel', 'sustain'], vSegs: [0, 4],
    caution: '입을 열 때 조이면 바람을 밀지 말고 살짝 더 부드럽게 풀어요.',
    good: ['허밍(음~)에서 실제 모음, 즉 가사로 옮기는 연습이에요'], name: '허밍 → 모음', sound: '“음~” 끌다가 모음으로', v: [['a', '음 → 우', 'Mm → Oo'], ['b', '음 → 오', 'Mm → Oh'], ['c', '음 → 어', 'Mm → Uh'], ['d', '음 → 이', 'Mm → Ee'], ['e', '음 → 아', 'Mm → Ah']], steps: LONG, d: [1, 1, 1, 3, 4, 1, 1, 3], tie: [4], start: 'mid',
    how: '“음~”으로 올라가 꼭대기를 길게 끄는 동안, 입술을 살짝 열어 모음(우·오·어·이·아)으로 바꿔요. 엣지 소리는 이어질 만큼만.',
    text: ['입을 열 때 목이 조이면 바람을 더 밀지 말고, 소리를 살짝 바람 섞이게 해서 풀어요(끊기지는 않게).', '턱 밑을 확인해요. 모음마다 쉬운 정도가 달라도 괜찮아요. “말하는 높이”를 기준점으로 삼아요.'] },
  { no: 21, axis: 'vowel', role: 'core', shape: 'wide', weak: ['vowel'],
    caution: '올라가도 모음이 넓게 퍼지지 않게 말할 때 발음을 지켜요.',
    good: ['처음부터 모음으로 불러도 고음에서 모음이 안 퍼지게 돼요'], name: '모음으로 바로', sound: '처음부터 모음으로', v: VOW5, steps: [12, 7, 4, 0, 4, 7, 12, 7, 4, 0, 4, 7, 12, 7, 4, 0], d: beats(12, 1, 4).concat([1, 1, 3]), start: 'high',
    how: '이번엔 처음부터 모음으로 불러요. 엣지 소리는 이어질 만큼만 남겨요.',
    text: ['올라가도 모음이 바뀌거나 “와” 하고 퍼지지 않게.', '제대로 되면 높은 음이 낮은 음보다 오히려 부드럽고 약하게 느껴져요. 듣는 사람에게는 시원하고 맑게 들려요.'] },
  { no: 22, axis: 'bridge', role: 'core', shape: 'skip', weak: ['agility', 'tension'],
    caution: '거울로 찡그림이나 턱 들림이 없는지 확인해요.',
    good: ['이제 보조 없이 진짜 노래 소리로 큰 도약까지 해내요'], name: '엣지 없이 건너뛰며', sound: '엣지 소리 없이', v: VOW5, steps: JUMP2, d: EIGHTHS12, start: 'mid',
    how: '처음에 도움 받던 엣지 소리가 완전히 없어질 때까지 해요.',
    text: ['거울을 보며 찡그리기, 턱 들기 같은 쓸데없는 움직임이 있는지 확인해요.'] },
  { no: 23, axis: 'morph', role: 'core', shape: 'hold', weak: ['vowel'], vSegs: [0, 4],
    caution: '입 안 모양은 두고 혀와 입술만 살짝 움직여 모음을 바꿔요.',
    good: ['가사처럼 모음이 바뀌어도 목 자세가 흔들리지 않게 돼요'], name: '한 음에 모음 둘', sound: '한 음 끄며 모음 바꾸기', v: [['a', '우 → 오', 'Oo → Oh'], ['b', '어 → 아', 'Uh → Ah'], ['c', '이 → 에이', 'Ee → Ay'], ['d', '오 → 아', 'Oh → Ah']], steps: LONG, d: [1, 1, 1, 3, 4, 1, 1, 3], tie: [4], start: 'mid',
    how: '한 음을 끄는 동안 모음을 바꿔요(우→오 등). 입 안 모양은 그대로 두고, 혀와 입술만 살짝 움직여 발음을 바꿔요.',
    text: ['모음을 과장해서 크게 만들지 않기.'] },
  { no: 24, axis: 'morph', role: 'core', shape: 'hold', weak: ['vowel', 'sustain'], vSegs: [0, 4, 5],
    caution: '세 모음을 과장하지 말고 같은 자리에서 부드럽게 옮겨요.',
    good: ['더 어렵게: 모음 셋을 바꿔도 목 자세 유지하기'], name: '한 음에 모음 셋', sound: '한 음 끄며 모음 셋', v: [['a', '우 → 오 → 아', 'Oo → Oh → Ah'], ['b', '이 → 우 → 어', 'Ee → Oo → Uh'], ['c', '우(풋) → 어 → 아', 'Oo(foot) → Uh → Ah']], steps: [0, 4, 7, 12, 12, 12, 7, 4, 0], d: [1, 1, 1, 3, 3, 4, 1, 1, 3], tie: [4, 5], start: 'mid',
    how: '한 음을 끄는 동안 모음을 세 번 바꿔요(우→오→아 등). 입 안 모양은 그대로, 혀와 입술만 살짝.', text: [] },
  { no: 25, axis: 'bridge', role: 'core', shape: 'down', weak: ['break', 'vowel'], vSegs: [0, 1, 2, 3, 4, 5],
    caution: '전환 구간 한가운데서 머리소리 쪽으로 가볍게 시작해 가슴소리를 천천히 섞어요.',
    good: ['가장 뒤집히기 쉬운 음에서 바로 시작해도 안 무너지게 돼요', '노래에서 그 음이 갑자기 나와도 편하게 낼 수 있어요'], name: '뒤집히는 곳에서', sound: '전환 지점에서 바로 시작', v: [['a', '우 → 어', 'Oo → Uh'], ['b', '우 → 오', 'Oo → Oh'], ['c', '이 → 에이', 'Ee → Ay']], steps: [0, 0, -1, -1, -2, -2], d: [3, 3, 3, 3, 3, 3], tie: [1, 3, 5], start: 'high', dir: 'down',
    how: '목소리가 가장 잘 뒤집히는 곳(테너는 보통 2옥 레~솔) 한가운데서 바로 시작해요. 시작하기 가장 어려운 자리예요.',
    text: ['소리가 반은 입 앞, 반은 입천장 뒤에서 울리는 걸 받아들여요.', '머리소리 쪽으로 얇게 시작하고, 가슴소리는 조금씩 섞여 들어오게. 갑자기 가슴소리로 “쿵” 떨어지지 않게.', '턱 밑이 조금 움직여도 괜찮아요. 익숙해지면 풀려요. 책은 한 번에 반음씩 내려가며 해요.'] },
  { no: 26, axis: 'vowel', role: 'core', shape: 'arp15', weak: ['vowel', 'tension'],
    caution: '말할 때와 완전히 같은 발음으로 가장 적은 힘으로 불러요.',
    good: ['모음마다 약한 곳을 찾아 고르게 다듬는 마무리 점검이에요'], name: '모음 하나씩 끝까지', sound: '모음마다 낮은 데부터 높은 데까지', v: [['a', '아', 'Ah'], ['b', '에이', 'Ay'], ['c', '이', 'Ee'], ['d', '오', 'Oh'], ['e', '애', 'A'], ['f', '우', 'Oo'], ['g', '우(풋)', 'Oo(foot)']], steps: ONE5, d: EIGHTHS12, start: 'low',
    how: '모음 하나씩 음역 전체를 오르내리며, 가장 적은 힘으로 가장 큰 소리가 나는 지점을 찾아요.',
    text: ['말할 때와 똑같이 발음해요. 목이나 입에서 아무것도 달라지면 안 돼요. 그게 “말하는 높이(스피치 레벨)”로 부르는 거예요.'] }
].map(b => Object.assign({ id: 'b' + String(b.no).padStart(2, '0'), part: b.no <= 13 ? 1 : 2, t: TENOR[b.no] }, b));
/* active sung syllable at stepIdx (handles tied vowel transitions on Ex 20, 23, 24, 25) */
function syllableAt(bk, vi, stepIdx) {
  const v = bk && bk.v && bk.v.length ? bk.v[Math.min(Math.max(0, Number(vi) || 0), bk.v.length - 1)] : null;
  const hasStep = typeof stepIdx === 'number' && Number.isFinite(stepIdx) && stepIdx >= 0;
  if (!v) {
    const sound = bk && bk.sound ? bk.sound : '';
    return { parts: sound ? [sound] : [], active: sound && hasStep ? 0 : -1, text: sound, label: sound, book: '' };
  }
  const parts = String(v[1] || '').split(/\s*→\s*/).filter(Boolean);
  let active = -1;
  if (hasStep) {
    if (parts.length <= 1) active = parts.length ? 0 : -1;
    else if (bk.no === 25) active = stepIdx % parts.length;
    else if (Array.isArray(bk.vSegs) && bk.vSegs.length) {
      let k = 0;
      for (let i = 0; i < bk.vSegs.length; i++) if (bk.vSegs[i] <= stepIdx) k = i;
      active = k % parts.length;
    } else active = 0;
  }
  return { parts, active, text: active >= 0 && parts[active] ? parts[active] : v[1], label: v[1], book: v[2] || '' };
}
const PARTS = [
  { no: 1, name: '1부 연결 익히기', range: '1~13번', text: '가슴소리(말소리)에서 머리소리(높은 소리)까지 끊기지 않고 이어지는 느낌을 처음 맛보는 단계예요. 립트릴·텅트릴은 계속 몸풀기로 쓰고, 5~11번은 이어지는 느낌을 알면 그만, 12·13번은 그래도 안 이어질 때만 해요.' },
  { no: 2, name: '2부 말하듯 부르기', range: '14~26번', text: '엣지 하는 작은 엣지 소리로 말하는 높이(스피치 레벨)에서 소리를 잡고, 그 소리를 조금씩 빼면서 진짜 모음으로 옮겨 가요.' },
  { no: 3, name: '3부 노래에 적용', range: '27~30번', text: '연습곡에서 막히는 음에 몸 숙이기·살짝 울먹이기·모음 바꾸기·키 올려 부르기를 써요.' }
];
/* 말 풀이: the words the instructions use, in plain Korean */
const WORDS = [
  ['가슴소리 (흉성)', '말할 때 쓰는 굵고 진한 소리. 가슴이 울려요.'],
  ['머리소리 (두성)', '높은 음에서 나는 가볍고 맑은 소리. 머리 쪽이 울리는 느낌이고, 가성과 달리 소리에 심이 있어요.'],
  ['가성', '힘 빠지고 바람 새는 여린 소리(남자가 여자 목소리 흉내 낼 때). 가슴소리와 섞이지 않아서, 거기서 가슴소리로 가면 “툭” 끊겨요.'],
  ['전환 구간 (뒤집히는 곳)', '가슴소리에서 머리소리로 넘어가며 목소리가 뒤집히거나 갈라지기 쉬운 높이. 테너는 보통 2옥 레~솔(D4~G4).'],
  ['연결 (이어지기)', '가슴소리→머리소리로 넘어갈 때 소리가 끊기거나 뒤집히지 않고 한 줄로 이어지는 것. 이 책 1부의 목표예요.'],
  ['말하는 높이 (스피치 레벨)', '말할 때처럼 울대가 오르내리지 않고 편안한 상태 그대로 부르는 것. 이 책 전체의 목표예요.'],
  ['엣지 소리 (“끼익” 소리)', '성대 가장자리만 살짝 붙여서 내는 작고 지글거리는 소리. 오래된 문이 “끼이익” 열리는 소리, 아침에 막 깼을 때의 갈라진 “으~” 소리와 비슷해요. 공기를 거의 안 써요.'],
  ['울대 (후두)', '목 앞에 튀어나온 울대뼈 자리. 침 삼킬 때 오르내려요. 노래할 때 억지로 올리거나 내리지 않는 게 목표예요.'],
  ['입천장 뒤쪽 (연구개)', '입천장 안쪽 끝 말랑한 부분(목젖 위). 높아질수록 소리가 그 뒤로 울리는 느낌이 나요.'],
  ['울먹임', '울음이 터지기 직전처럼 살짝 흐느끼는 목소리. 올라갈 때 울대가 따라 올라가는 걸 막아 줘요.'],
  ['턱 밑 확인', '턱 바로 밑, 목 앞 말랑한 곳에 손가락을 대고 불러 보기. 딱딱해지면 목 바깥 근육이 끼어든 거예요.']
];
const START = {
  low: '낮은 음에서 시작해요',
  mid: '중간 음에서 시작해요',
  high: '전환 구간(목소리가 바뀌는 곳) 근처에서 시작해요'
};
const SOLFA = ['도', '도#', '레', '미♭', '미', '파', '파#', '솔', '솔#', '라', '시♭', '시'];
/* a step as sung from 도: 0 → 도, 7 → 솔, 12 → 높은도, -1 → 낮은시 */
function degName(off) {
  const pc = ((off % 12) + 12) % 12, oct = Math.floor(off / 12);
  return (oct > 0 ? '높은' : oct < 0 ? '낮은' : '') + SOLFA[pc];
}
/* the buttons for building your own exercise */
const BUILD_KEYS = [-5, -3, -1, 0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19];

/* ---------- pitch detection (YIN) for the singer's voice ---------- */
/* buf: Float32Array of samples; returns frequency in Hz, or null for silence / no clear pitch */
function detectPitch(buf, sr, minF = 60, maxF = 1400) {
  /* the voice needs nothing above ~3 kHz: at 44.1/48 kHz, average pairs of samples first (a quarter of the work,
     which runs ~14 times a second on the main thread) */
  if (sr > 30000 && buf.length >= 1024) {
    const half = new Float32Array(buf.length >> 1);
    for (let i = 0; i < half.length; i++) half[i] = (buf[2 * i] + buf[2 * i + 1]) * 0.5;
    buf = half; sr /= 2;
  }
  let rms = 0;
  for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / buf.length);
  if (rms < 0.012) return null;
  const maxLag = Math.min(Math.floor(sr / minF), buf.length >> 1), minLag = Math.max(2, Math.floor(sr / maxF));
  const W = buf.length - maxLag - 1;
  const d = new Float32Array(maxLag + 2);
  for (let tau = 1; tau <= maxLag + 1; tau++) {
    let s = 0;
    for (let j = 0; j < W; j++) { const x = buf[j] - buf[j + tau]; s += x * x; }
    d[tau] = s;
  }
  /* cumulative mean normalised difference */
  let run = 0;
  d[0] = 1;
  for (let tau = 1; tau <= maxLag + 1; tau++) { run += d[tau]; d[tau] = run ? d[tau] * tau / run : 1; }
  let tau = -1;
  for (let t = minLag; t <= maxLag; t++) {
    if (d[t] < 0.15) { while (t + 1 <= maxLag && d[t + 1] < d[t]) t++; tau = t; break; }
  }
  if (tau < 0) return null;
  const x0 = d[tau - 1], x1 = d[tau], x2 = d[tau + 1];
  const den = x0 + x2 - 2 * x1;
  const t = den ? tau + (x0 - x2) / (2 * den) : tau;
  return sr / t;
}
const midiOf = f => 69 + 12 * Math.log2(f / 440);

/* Root notes of successive rounds. base and ceiling are independent settings; invalid ranges play once.
 * A live edit supplies the current root and direction, preserving the round already being heard. */
function roundSequence(base, ceiling, direction = 'updown', current = null, returning = false) {
  const from = current == null ? (direction === 'down' ? Math.max(base, ceiling) : base) : current;
  if (base > ceiling) return [from];
  const path = (a, b) => Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => a + Math.sign(b - a) * i);
  if (direction === 'down' || returning) return from >= base ? path(from, base) : [from];
  if (from > ceiling) return from >= base ? path(from, base) : [from];
  const up = path(from, ceiling);
  return up.concat(path(ceiling, base).slice(1));
}
/* an exercise the book repeats lower (dir 'down'): from the start a semitone down each round, never below lo */
function downSequence(start, lo, rounds = 5) {
  const out = [];
  for (let r = start; out.length < rounds && r >= lo; r--) out.push(r);
  return out.length ? out : [start];
}
window.ScaleKit = { PRESETS, BOOK, PARTS, WORDS, START, SOLFA, degName, BUILD_KEYS, VOICES, voiceOf, voiceStart, syllableAt, detectPitch, midiOf, roundSequence, downSequence };
})();
