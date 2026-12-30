{
const $ = id => document.getElementById(id);
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(k => k != null)); return e; };
const choose = (box, names, start, onPick) => {
  box.replaceChildren(...names.map((n, i) => { const b = el('button', '', n); b.type = 'button'; b.setAttribute('aria-pressed', i === start);
    b.onclick = () => { [...box.children].forEach(c => c.setAttribute('aria-pressed', c === b)); onPick(i); }; return b; }));
};

// 추천: [이름, 가격, 이유, 다른 선택]
const fields = ['공부·글쓰기', '코딩', '자료 조사', '이미지', '영상', '업무 자동화'];
const picks = [
  [['ChatGPT 무료', '0원', '글쓰기, 요약, 문제 풀이를 가볍게 시작하기 좋아요. 파일과 그림에는 한도가 있어요.', '구글 문서를 자주 쓰면 Gemini 무료도 좋아요.'],
   ['ChatGPT Plus', '월 29,000원', '글 답변 투표 1위인 GPT-6.3 Astra를 쓸 수 있어요.', '긴 글을 함께 고쳐 나가려면 Claude Pro도 비교해 보세요.'],
   ['ChatGPT Plus로 충분해요', '월 29,000원', '공부와 글쓰기만 한다면 더 비싼 요금제는 권하지 않아요. 한도에 자주 걸릴 때 Pro 100(159,000원)으로 올리세요.', '']],
  [['ChatGPT 무료', '0원', '데스크톱에서 코딩 도구 Codex를 한도 안에서 써 볼 수 있어요.', '구글의 Antigravity도 무료로 시작할 수 있어요.'],
   ['Claude Pro', '월 $20', '터미널과 앱에서 일하는 Claude Code가 들어 있어요. 종합 점수 1위인 Opus 계열을 쓸 수 있어요.', 'ChatGPT Plus의 Codex도 좋은 선택이에요.'],
   ['Claude Max', '월 $100', 'Pro보다 5배 많이 쓸 수 있어요. Arena 코딩 순위 1위인 Fable 5.2도 주간 한도의 절반까지 써요.', 'ChatGPT Pro 100은 월 159,000원이에요.']],
  [['Gemini 무료', '0원', '여러 사이트를 읽고 보고서로 묶는 Deep Research를 무료로 써 볼 수 있어요.', 'ChatGPT 무료에도 한도가 있는 심층 리서치가 있어요.'],
   ['Google AI Pro', '월 29,000원', 'Gemini Neon과 무료의 4배 한도를 써요. 구글 드라이브와 문서에 있는 자료를 다루기 편해요.', '긴 PDF를 주로 읽는다면 ChatGPT Plus도 비교해 보세요.'],
   ['Google AI Ultra', '월 119,000원부터', '가장 높은 Gemini Carbon까지 쓰고 한도가 커요. 매일 많은 자료를 다룰 때만 권해요.', '가끔 조사한다면 Pro로 충분해요.']],
  [['ChatGPT 무료', '0원', '한도 안에서 그림을 만들고 고칠 수 있어요.', 'Gemini 무료도 이미지 만들기와 편집을 지원해요.'],
   ['ChatGPT Plus', '월 29,000원', 'OpenAI의 GPT-Image 계열이 이미지 만들기와 편집 투표에서 모두 1위예요.', '구글 서비스를 함께 쓰면 Google AI Pro도 좋아요.'],
   ['ChatGPT Pro 100', '월 159,000원', '이미지를 매일 많이 만들 때만 권해요. 먼저 Plus의 한도를 겪어 보고 결정하세요.', '']],
  [['Gemini 무료', '0원', '구글의 영상 도구 Flow를 적은 한도로 체험할 수 있어요.', ''],
   ['Google AI Pro', '월 29,000원', '영상용 Flow 크레딧을 매달 1,000개 줘요. 구글의 Gemini Omni는 영상 투표 3위예요.', '맛보기만 하려면 크레딧 200개인 Plus(7,500원)부터 시작하세요.'],
   ['Google AI Ultra', '월 119,000원부터', 'Flow 크레딧이 매달 10,000개예요. 영상을 꾸준히 만드는 사람에게 맞아요.', '영상 투표 1위는 Meta의 Muse Video 2, 2위는 ByteDance의 Seedance 2.6이에요.']],
  [['Claude 무료', '0원', '메일이나 문서 앱을 잇는 커넥터와 파일 만들기를 한도 안에서 써 볼 수 있어요.', '지메일과 구글 문서만 쓴다면 Gemini 무료가 편해요.'],
   ['Google AI Pro', '월 29,000원', '지메일, 문서, 캘린더로 일한다면 가장 자연스러워요.', '여러 회사의 앱을 섞어 쓴다면 Claude Pro(월 $20)를 권해요.'],
   ['Claude Max', '월 $100', '긴 작업을 자주 맡길 때 한도가 넉넉해요.', '구글 앱 중심이라면 Google AI Ultra가 맞아요.']]
];
const prompts = [
  '아래 글의 뜻은 그대로 두고 더 쉽게 고쳐 줘. 바꾼 이유를 세 가지만 알려 줘.\n\n[글 붙여 넣기]',
  '할 일 목록 웹페이지를 만들어 줘. 추가, 완료, 삭제가 되고 새로고침해도 남아 있게 해 줘. 먼저 계획을 보여 주고 시작해.',
  '[주제]를 조사해 줘. 최근 1년 자료를 우선하고, 문장마다 출처 링크를 붙여 줘. 확인하지 못한 내용은 따로 표시해 줘.',
  '동아리 공연 포스터를 만들어 줘. 세로 4:5, 밤하늘 배경, 가운데에 기타 하나. 제목 자리는 비워 둬.',
  '8초짜리 영상을 만들어 줘. 비 오는 창가의 커피잔을 카메라가 천천히 다가가며 찍고, 빗소리를 넣어 줘.',
  '이번 주 메일에서 답장이 필요한 것만 골라 급한 순서로 정리해 줘. 답장 초안까지만 쓰고 보내지는 마.'
];
let f = 0, b = 1;
const advise = () => {
  const [name, cost, why, alt] = picks[f][b], btn = el('button', '', '예시 복사하기'); btn.type = 'button';
  btn.onclick = async () => { try { await navigator.clipboard.writeText(prompts[f]); btn.textContent = '복사했어요'; } catch { btn.textContent = '글을 길게 눌러 복사해 주세요'; } setTimeout(() => btn.textContent = '예시 복사하기', 2200); };
  const t = el('p', '', prompts[f]); t.style.whiteSpace = 'pre-line';
  $('bubble').replaceChildren(el('h3', '', name), el('p', 'cost', cost), el('p', '', why), ...(alt ? [el('p', 'alt', alt)] : []), el('div', 'try', el('b', '', '이렇게 말해 보세요'), t, btn));
};
choose($('field'), fields, f, i => { f = i; advise(); });
choose($('budget'), ['무료', '3만 원 안팎', '10만 원 이상'], b, i => { b = i; advise(); });
advise();

// 성능: [모델, 점수, 쓸 수 있는 곳, 한 작업 비용($)]
const bar = (n, s, w, c, h) => { const t = el('span', 't'); if (h) t.append(s); else { const i = el('i'); i.style.width = s / 65 * 86 + '%'; t.append(i, String(s)); } return el('div', 'bar' + (h ? ' h' : ''), el('strong', '', n), t, el('small', '', w), el('small', '', c)); };
$('bars').append(bar('모델', '종합 점수', '쓸 수 있는 요금제', '한 작업 비용', true), ...[
  ['Claude Opus 5.6', 65, 'Claude Pro', 11.54], ['Claude Fable 5.2', 62, 'Claude Max', 32.67], ['GPT-6.3 Astra', 61, 'ChatGPT Plus', 8.71], ['Gemini 4 Neon', 59, 'Google AI Pro', 10.81],
  ['Gemini 4 Carbon', 55, 'Google AI Ultra', 8.75], ['Gemini Helium', 55, 'Google AI Plus', 3.8], ['GPT-6.2 Sol', 54, 'ChatGPT Plus', 1.14], ['GPT-6.1 Terra', 47, 'ChatGPT 무료', 1.08], ['Grok 4.7', 34, 'Grok', 16.07]
].map(([n, s, w, c]) => bar(n, s, w, '$' + c.toFixed(2))));
$('tops').append(...[
  ['글 답변', '12월 28일', [['GPT-6.3 Astra', 1551], ['Gemini 4 Carbon', 1531], ['Gemini 4 Argon', 1523]]],
  ['코딩', '12월 30일 확인', [['Claude Fable 5.2', 1480], ['Claude Opus 5.6', 1445], ['GPT-6.3 Astra', 1427]]],
  ['이미지 만들기', '12월 29일', [['GPT-Image-2.5 Sunburst', 1429], ['GPT-Image-2.6 Sunburst', 1416], ['GPT-Image-2.5 Flare', 1399]]],
  ['영상 만들기', '12월 21일', [['Muse Video 2', 1612], ['Seedance 2.6', 1583], ['Gemini Omni 1.2 Flash', 1539]]]
].map(([t, d, r]) => el('div', '', el('h4', '', t), el('ol', '', ...r.map(([n, s]) => el('li', '', el('span', '', n), el('span', '', s.toLocaleString())))), el('small', '', d))));

// 요금: 마지막 값이 1이면 추천 구간
$('plans').append(...[
  ['ChatGPT', [['무료', '0원', '파일, 이미지, 음성 모두 적은 한도'], ['Go', '13,000원', '무료보다 많은 한도, 광고가 나올 수 있음'], ['Plus', '29,000원', 'GPT-6.3 Astra, Codex, 심층 리서치', 1], ['Pro', '159,000원부터', '159,000 / 299,000 / 790,000원 세 단계']]],
  ['Claude', [['무료', '$0', '웹 검색, 파일 만들기, 커넥터'], ['Pro', '$20', 'Opus, Claude Code, 연간 결제는 월 $17', 1], ['Max', '$100', 'Pro의 5배, Fable을 주간 한도 절반까지'], ['Ultra', '$200', 'Pro의 주간 10배, 인증 계정은 5시간 한도 없음']]],
  ['Gemini', [['무료', '0원', 'Deep Research, 이미지, 저장공간 15GB'], ['AI Plus', '7,500원', 'Helium, 무료의 2배, 400GB'], ['AI Pro', '29,000원', 'Neon, 무료의 4배, 5TB', 1], ['AI Ultra', '119,000원부터', 'Carbon, Pro의 5배나 20배']]]
].map(([n, rows]) => el('article', 'plan', el('h3', '', n), ...rows.map(([p, c, d, k]) => el('div', k ? 'pick' : '', el('b', '', p), el('span', '', c), el('small', '', d))))));
$('api').append(...[['Claude Fable 5.2', 8, 40], ['Claude Opus 5.6', 4, 20], ['Claude Sonnet 5.6', 2, 10], ['GPT-6.3 Astra', 8, 40], ['GPT-6.2 Sol', 2, 10], ['GPT-6 Luna', .1, .5], ['Gemini Carbon', 4, 20], ['Gemini Neon', 3, 15], ['Gemini Helium', 1.5, 7.5]]
  .map(([n, i, o]) => el('tr', '', el('td', '', n), el('td', '', '$' + i.toFixed(2)), el('td', '', '$' + o.toFixed(2)))));

// 공식 도구: [분야, 이름, 만든 곳, 설명, 링크]
const G = 'https://github.com/', CP = G + 'anthropics/claude-plugins-official/tree/main/', OP = G + 'openai/plugins/tree/main/plugins/', AG = 'https://antigravity.google/docs/marketplace';
const kinds = ['전체', '코딩', '디자인', '문서·업무', '공부·데이터'];
const tools = [
  ['Claude', '설치는 Claude 앱의 플러그인 목록이나 Claude Code의 /plugin에서 해요.', [
    [1, 'Security guidance', 'Anthropic', 'AI가 고친 코드에 보안 문제가 있는지 살펴요.', CP + 'plugins/security-guidance'],
    [1, 'Playwright', 'Microsoft', '브라우저를 직접 열어 웹사이트를 시험해요.', CP + 'external_plugins/playwright'],
    [1, 'Supabase', 'Supabase', '데이터베이스와 로그인 기능을 관리해요.', G + 'supabase-community/supabase-plugin'],
    [2, 'Frontend design', 'Anthropic', '흔한 AI 느낌을 줄인 웹 화면을 만들어요.', CP + 'plugins/frontend-design'],
    [2, 'Figma', 'Figma', '피그마 디자인을 읽어 코드로 옮겨요.', G + 'figma/mcp-server-guide'],
    [2, 'Adobe for creativity', 'Adobe', '사진 보정과 디자인 작업을 도와요.', G + 'adobe/skills'],
    [3, '문서 스킬', 'Anthropic', '워드, 파워포인트, 엑셀, PDF를 만들고 고쳐요.', G + 'anthropics/skills'],
    [3, 'Notion', 'Notion', '노션 페이지를 찾고 문서를 써요.', G + 'makenotion/claude-code-notion-plugin'],
    [4, 'Data', 'Anthropic', '데이터를 분석하고 차트와 대시보드를 만들어요.', G + 'anthropics/knowledge-work-plugins/tree/main/data'],
    [4, 'Bio research', 'Anthropic', '논문과 생명과학 자료를 찾아요.', G + 'anthropics/knowledge-work-plugins/tree/main/bio-research']]],
  ['ChatGPT', '설치는 ChatGPT 앱의 플러그인 탭이나 Codex의 /plugins에서 해요. OpenAI가 만든 것은 따로 모아 볼 수 있어요.', [
    [1, 'Codex Security', 'OpenAI', '내 코드에서 취약점을 찾고 분석해요.', OP + 'codex-security'],
    [1, 'Build Web Apps', 'OpenAI', '웹앱을 만들고 브라우저에서 시험해요.', OP + 'build-web-apps'],
    [1, 'GitHub', 'OpenAI', '저장소와 풀 리퀘스트를 살피고 오류를 고쳐요.', OP + 'github'],
    [2, 'Product Design', 'OpenAI', '아이디어를 눌러 볼 수 있는 시안으로 만들어요.', OP + 'product-design'],
    [2, 'Figma', 'Figma', '피그마 디자인을 코드로 옮기고 규칙을 맞춰요.', OP + 'figma'],
    [2, 'Canva', 'Canva', '캔바 디자인을 만들고 다듬어요.', OP + 'canva'],
    [3, 'Google Drive', 'OpenAI', '드라이브와 구글 문서, 시트를 함께 다뤄요.', OP + 'google-drive'],
    [3, 'Gmail', 'OpenAI', '지메일을 찾고 정리해요.', OP + 'gmail'],
    [4, 'Zotero', 'OpenAI', '논문 보관함을 검색하고 참고문헌을 넣어요.', OP + 'zotero']]],
  ['Gemini', '설치는 구글의 AI 작업 앱 Antigravity에서 Plugins, Marketplace 순서로 들어가서 해요.', [
    [1, 'Chrome DevTools', 'Google', '크롬에서 웹사이트 오류와 속도를 살펴요.', AG],
    [1, 'Firebase', 'Google', '앱의 로그인, 데이터베이스, 배포를 관리해요.', AG],
    [2, 'Stitch Design', 'Google', '앱과 웹 화면 디자인을 만들어요.', AG],
    [3, 'Gmail · 문서 · 캘린더', 'Google', '메일과 구글 문서, 일정을 이어서 일해요.', AG],
    [3, 'Google Drive', 'Google', '드라이브에 있는 파일을 찾아 써요.', AG],
    [4, 'Scientific Literature', 'Google', '과학 논문을 찾고 읽어요.', AG]]]
];
let who = 0, kind = 0;
const showTools = () => {
  const [, where, rows] = tools[who]; $('where').textContent = where;
  const hit = rows.filter(r => !kind || r[0] === kind);
  $('list').replaceChildren(...(hit.length ? hit.map(([, n, m, d, u]) => { const a = el('a', '', el('b', '', n), el('span', '', m), el('small', '', d)); a.href = u; return el('li', '', a); }) : [el('li', '', el('p', '', '만든 곳을 확인한 도구가 아직 없어요. 다른 분야를 골라 보세요.'))]));
};
choose($('maker'), tools.map(t => t[0]), 0, i => { who = i; showTools(); });
choose($('kind'), kinds, 0, i => { kind = i; showTools(); });
showTools();

// 설치 전 점검
const asks = [['공식 목록에서 찾았나요?', '검색 광고나 메신저로 받은 링크는 피하세요.'], ['만든 곳이 그 서비스 회사인가요?', '이름만 비슷한 가짜가 있으니 깃허브 주소까지 보세요.'], ['필요한 권한만 요구하나요?', '메모 도구가 메일 전체를 요구하면 멈추세요.'], ['비밀번호나 API 키를 대화창에 적지 않았나요?', '로그인은 서비스의 공식 창에서만 하세요.'], ['보내기, 삭제, 결제 전에 물어보게 했나요?', '자동 승인은 꺼 두는 편이 안전해요.']];
const verdict = () => { const n = document.querySelectorAll('.ck input:checked').length; $('verdict').textContent = n === 5 ? '좋아요. 위험을 많이 줄였어요. 업데이트되면 권한을 다시 확인하세요.' : `아직 ${5 - n}가지가 남았어요. 다 확인할 때까지 설치를 미루세요.`; };
$('checks').append(...asks.map(([q, d], i) => { const c = el('input'); c.type = 'checkbox'; c.id = 'c' + i; c.onchange = verdict; return el('label', 'ck', c, el('span', '', el('b', '', q), d)); }));
verdict();

$('src').append(...[
  ['Artificial Analysis 모델 순위', 'https://artificialanalysis.ai/leaderboards/models'], ['Arena 종합·코딩 순위', 'https://arena.ai/leaderboard'], ['Arena 글 답변 순위', 'https://arena.ai/leaderboard/text'], ['Arena 이미지 순위', 'https://arena.ai/leaderboard/text-to-image'], ['Arena 영상 순위', 'https://arena.ai/leaderboard/text-to-video'],
  ['Claude 공식 요금', 'https://claude.com/pricing'], ['ChatGPT 공식 요금제', 'https://chatgpt.com/pricing/'], ['ChatGPT 원화 가격 (한국 App Store를 확인한 외부 글)', 'https://www.ssdnodes.com/learn/lang/ko/chatgpt-plans-in-korea-what-you-pay'], ['Gemini 공식 요금제', 'https://gemini.google/kr/subscriptions/'], ['Google AI Pro 원화 가격 (외부 글)', 'https://www.lainyzine.com/ko/article/google-ai-pricing/'],
  ['OpenAI API 요금', 'https://developers.openai.com/api/docs/pricing'], ['Gemini API 요금', 'https://aistudio.google.com/docs/pricing'], ['Anthropic의 Verified 표시 설명', 'https://claude.com/docs/connectors/verification'], ['ChatGPT 플러그인 안내', 'https://learn.chatgpt.com/docs/plugins'],
  ['악성 스킬 조사 (Cloud Security Alliance)', 'https://labs.cloudsecurityalliance.org/wp-content/uploads/2026/06/CSA_research_note_ai-skill-supply-chain-attacks_20260624-csa-styled.pdf']
].map(([t, u]) => { const a = el('a', '', t); a.href = u; return el('li', '', a); }));
}
