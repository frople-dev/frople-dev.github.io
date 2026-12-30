{
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// 버튼 묶음: 하나만 선택
const segment = (box, names, onPick) => names.forEach((n, i) => {
  const b = el('button', '', n); b.type = 'button'; b.setAttribute('aria-pressed', i === 0);
  b.onclick = () => { [...box.children].forEach(c => c.setAttribute('aria-pressed', c === b)); onPick(i); };
  box.append(b);
});

// 마로봇: 서버 만들기 체험 (v = 음성 채널)
const servers = [
  ['게임 친구 서버', [['안내', ['📢 공지', '📜 규칙']], ['대화', ['💬 수다', '🎮 같이할-사람', '📸 스크린샷']], ['음성', ['v 게임방 1', 'v 게임방 2']]]],
  ['스터디 서버', [['안내', ['📢 공지', '📅 일정']], ['공부', ['✅ 출석', '📝 질문', '📚 자료실']], ['음성', ['v 집중방', 'v 토론방']]]],
  ['유튜버 팬 서버', [['안내', ['📢 공지', '🔔 새-영상']], ['팬', ['💬 자유대화', '🎨 팬아트', '💡 콘텐츠-제안']], ['음성', ['v 시청 파티', 'v 수다방']]]]
];
let purpose = 0, deco = 1;
const icon = v => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(s.namespaceURI, 'path'); p.setAttribute('d', v ? 'M4 10v4h4l5 4V6L8 10zM17 9a4 4 0 010 6' : 'M9 4L7 20M17 4l-2 16M4 9h16M3 15h16'); s.append(p); return s; };
const drawServer = () => {
  const [name, cats] = servers[purpose], tree = $('tree');
  $('gname').textContent = name; tree.replaceChildren(); let n = 0;
  cats.forEach(([cat, chs]) => {
    tree.append(el('div', 'cat', deco === 2 ? `╭ ${cat} ╮` : cat));
    chs.forEach(c => {
      const voice = c.startsWith('v '), at = c.indexOf(' '), emo = voice ? '🔊' : c.slice(0, at), t = c.slice(at + 1);
      const row = el('div', 'ch'); row.style.animationDelay = n++ * 30 + 'ms';
      row.append(icon(voice), el('span', '', deco === 0 ? t : deco === 1 ? `${emo} ${t}` : `⊱ ${emo} ⊰ ${t}`)); tree.append(row);
    });
  });
};
segment($('purpose'), ['게임', '스터디', '유튜버'], i => { purpose = i; drawServer(); });
segment($('deco'), ['깔끔하게', '이모지', '장식'], i => { deco = i; drawServer(); });
$('deco').children[1].click();

// 데이링크: 한 줄 입력
const days = '일월화수목금토', today = new Date(); today.setHours(0, 0, 0, 0);
const plus = n => new Date(today.getFullYear(), today.getMonth(), today.getDate() + n);
const parse = raw => {
  let s = ` ${raw} `, date = null, time = '', m;
  const take = re => { m = s.match(re); if (m) s = s.replace(m[0], ' '); return m; };
  if (take(/(\d{1,2})월\s*(\d{1,2})일(에)?/)) { date = new Date(today.getFullYear(), m[1] - 1, +m[2]); if (date < today) date.setFullYear(date.getFullYear() + 1); }
  else if (take(/(\d{1,3})일\s*(뒤|후)(에)?/)) date = plus(+m[1]);
  else if (take(/\s(오늘|내일|모레|글피|이틀\s*뒤|사흘\s*뒤)(에)?(?=\s)/)) date = plus({ 오늘: 0, 내일: 1, 모레: 2, 글피: 3, 이틀뒤: 2, 사흘뒤: 3 }[m[1].replace(/\s/g, '')]);
  else if (take(/(다다음\s*주|다음\s*주|이번\s*주)?\s*([일월화수목금토])요일(에)?/)) {
    const w = (m[1] || '').replace(/\s/g, ''), mon = k => (k + 6) % 7, diff = mon(days.indexOf(m[2])) - mon(today.getDay());
    date = plus(w ? diff + { 이번주: 0, 다음주: 7, 다다음주: 14 }[w] : (diff + 7) % 7);
  }
  else if (take(/\s(\d{1,2})일(에)?(?=\s)/)) { date = new Date(today.getFullYear(), today.getMonth(), +m[1]); if (date < today) date = new Date(today.getFullYear(), today.getMonth() + 1, +m[1]); }
  if (take(/(오전|오후|아침|저녁|밤)?\s*(\d{1,2})시\s*(반|(\d{1,2})분)?(에)?/)) {
    let h = +m[2]; const am = m[1] === '오전' || m[1] === '아침';
    if (am && h === 12) h = 0; else if (!am && h < 12 && (m[1] || h < 8)) h += 12;
    if (h < 24) time = `${h}:${m[3] === '반' ? '30' : (m[4] || '0').padStart(2, '0')}`;
  }
  return { date: date || today, time, title: s.replace(/\s+/g, ' ').trim() || '새 일정' };
};
const events = [];
let view = today;
const drawCal = fresh => {
  const y = view.getFullYear(), mo = view.getMonth(), first = new Date(y, mo, 1).getDay(), last = new Date(y, mo + 1, 0).getDate();
  $('month').textContent = `${y}년 ${mo + 1}월`;
  const g = $('grid'); g.replaceChildren(...[...days].map(d => el('b', '', d)));
  for (let i = 0; i < Math.ceil((first + last) / 7) * 7; i++) {
    const d = new Date(y, mo, i - first + 1), c = el('div', 'd');
    if (d.getMonth() !== mo) c.classList.add('out'); else if (!d.getDay()) c.classList.add('sun');
    if (+d === +today) c.classList.add('now');
    c.append(el('em', '', d.getDate()));
    events.filter(e => +e.date === +d).slice(-2).forEach(e => { const v = el('span', 'ev' + (e === fresh ? ' new' : ''), e.title); v.title = `${e.time} ${e.title}`.trim(); c.append(v); });
    g.append(c);
  }
};
const add = text => {
  const e = parse(text); events.push(e); view = e.date; drawCal(e);
  $('said').textContent = `${e.date.getMonth() + 1}월 ${e.date.getDate()}일 ${days[e.date.getDay()]}요일${e.time ? ' ' + e.time : ''}, ${e.title}`;
};
$('quick').onsubmit = e => { e.preventDefault(); const v = $('line').value.trim(); if (v) { add(v); $('line').value = ''; } $('line').focus({ preventScroll: true }); };
['내일 오후 3시 반 회의', '다음 주 수요일 과제 제출', '이틀 뒤 치과'].forEach(t => { const b = el('button', '', t); b.type = 'button'; b.onclick = () => add(t); $('tries').append(b); });
add('금요일 7시 저녁 약속');

// 기기별 화면
const reel = $('reel');
[['win', 'Windows, 바탕화면에 붙여 두는 달력과 메모'], ['galaxy', '갤럭시, 홈 화면 위젯과 앱'], ['iphone', '아이폰 웹앱'], ['ipad', '아이패드 웹앱'], ['mac', 'Mac 앱']].forEach(([f, t]) => {
  const fig = el('figure'), im = el('img'); im.src = `img/daylink-${f}.jpg`; im.alt = `데이링크 화면: ${t}`; im.loading = 'lazy'; im.width = 1600; im.height = 1000;
  fig.append(im, el('figcaption', '', t)); reel.append(fig);
});
const slide = d => reel.scrollBy({ left: d * (reel.children[1].offsetLeft - reel.children[0].offsetLeft), behavior: calm ? 'auto' : 'smooth' });
$('prev').onclick = () => slide(-1); $('next').onclick = () => slide(1);
reel.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); slide(d); } };

// 고르다: 중요도로 순위 매기기 (null = 확인 불가, 계산에서 제외)
const crit = ['가격', '성능', '후기'], weight = [5, 2, 3];
const goods = [['입문용 기타 A', [95, 52, 71]], ['중급 기타 B', [58, 93, 80]], ['중고 기타 C', [82, 78, null]]];
const cards = goods.map(([n]) => { const li = el('li'), pt = el('span', 'pt'), num = el('span'); pt.append(num, el('i', '', '점')); const s = el('small'); li.append(el('strong', '', n), s, pt); return { li, num, s }; });
const rank = $('rank');
const drawRank = () => {
  const old = cards.map(c => c.li.isConnected ? c.li.getBoundingClientRect().top : null);
  const pts = goods.map(([, v]) => { let a = 0, b = 0; v.forEach((x, i) => { if (x != null) { a += x * weight[i]; b += weight[i]; } }); return b ? Math.round(a / b) : 0; });
  goods.forEach(([, v], i) => { cards[i].num.textContent = pts[i]; cards[i].s.textContent = v.map((x, k) => `${crit[k]} ${x ?? '확인 불가'}`).join(', '); });
  const order = pts.map((_, i) => i).sort((a, b) => pts[b] - pts[a]);
  if (order.some((i, k) => rank.children[k] !== cards[i].li)) {
    rank.append(...order.map(i => cards[i].li));
    if (!calm) cards.forEach((c, i) => { if (old[i] != null) { const dy = old[i] - c.li.getBoundingClientRect().top; if (dy) c.li.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); } });
  }
};
crit.forEach((c, i) => {
  const row = el('div', 'w'), l = el('label', '', c), r = el('input'), o = el('output', '', weight[i]);
  r.type = 'range'; r.min = 0; r.max = 5; r.value = weight[i]; r.id = l.htmlFor = 'w' + i;
  const paint = () => r.style.setProperty('--v', r.value * 20 + '%'); paint();
  r.oninput = () => { weight[i] = +r.value; o.textContent = r.value; paint(); drawRank(); };
  row.append(l, r, o); $('weights').append(row);
});
drawRank();

// 손 제스처: 관절 21개
const open = [[150,310],[105,282],[74,248],[50,214],[30,182],[108,190],[98,135],[92,98],[88,62],[143,180],[142,118],[141,78],[140,40],[177,188],[185,132],[190,95],[194,60],[208,208],[225,165],[236,137],[246,108]];
const fold = { 2:[88,252],3:[106,234],4:[130,226], 6:[106,156],7:[112,182],8:[114,206], 10:[143,146],11:[147,174],12:[147,200], 14:[182,156],15:[181,184],16:[177,208], 18:[217,180],19:[212,203],20:[205,224] };
const shape = o => open.map((p, i) => o[i] || p);
const pickFold = (...ids) => Object.fromEntries(ids.map(i => [i, fold[i]]));
const poses = [
  ['이동', shape(fold2(6, 7, 8)), [8], '검지만 펴고 움직이면 포인터가 따라와요.'],
  ['스크롤', shape(fold2(6, 7, 8, 10, 11, 12)), [8, 12], '검지와 중지를 편 채 위아래로 움직이면 스크롤돼요.'],
  ['클릭', shape({ ...fold, 2:[72,244],3:[58,206],4:[68,168], 6:[92,146],7:[76,138],8:[66,156] }), [4, 8], '엄지와 검지를 맞대면 한 번 클릭해요.'],
  ['멈춤', open, [], '손바닥을 펴거나 손을 내리면 입력이 멈춰요.']
];
function fold2(...keep) { return pickFold(...Object.keys(fold).map(Number).filter(i => !keep.includes(i))); }
const bones = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
const sv = n => document.createElementNS('http://www.w3.org/2000/svg', n);
const lines = bones.map(() => sv('line')), dots = open.map(() => sv('circle')); $('skel').append(...lines, ...dots);
let cur = open.map(p => [...p]), raf;
const place = () => {
  bones.forEach(([a, b], i) => { const l = lines[i]; l.setAttribute('x1', cur[a][0]); l.setAttribute('y1', cur[a][1]); l.setAttribute('x2', cur[b][0]); l.setAttribute('y2', cur[b][1]); });
  dots.forEach((d, i) => { d.setAttribute('cx', cur[i][0]); d.setAttribute('cy', cur[i][1]); });
};
const pose = i => {
  const [, to, on, text] = poses[i], from = cur.map(p => [...p]), t0 = performance.now(); cancelAnimationFrame(raf);
  dots.forEach((d, k) => { d.setAttribute('r', on.includes(k) ? 11 : 7); d.classList.toggle('on', on.includes(k)); });
  $('posetext').textContent = text; $('paper').dataset.p = i;
  const step = t => { const k = calm ? 1 : Math.min(1, Math.max(0, t - t0) / 350), e = 1 - (1 - k) ** 3; cur = to.map((p, j) => [0, 1].map(a => from[j][a] + (p[a] - from[j][a]) * e)); place(); if (k < 1) raf = requestAnimationFrame(step); };
  step(performance.now());
};
segment($('poses'), poses.map(p => p[0]), pose); pose(0);

// 기록
[['12-14', '데이링크 공개 베타 시작'], ['12-23', '마로봇, marobot.app에서 24시간 운영 시작'], ['12-27', '마로봇 정식 공개'], ['12-28', '마로봇, 디스코드 봇 인증 완료'], ['12-30', '마로봇을 쓰는 서버 600개 돌파']].forEach(([d, t]) => {
  const li = el('li'), tm = el('time', '', d.replace('-', '월 ') + '일'); tm.dateTime = '2026-' + d; li.append(tm, el('span', '', t)); $('log').append(li);
});
}
