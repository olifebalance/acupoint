/* MIMO — 첫 화면 아래의 화면들: 말머리와 여는 영상, 스토어 카드, 맡기는 방법, 미모 소개, 문의 */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 소리 설정은 첫 화면의 "소리 끄기/켜기" 단추를 따른다 */
let muted = true;
document.addEventListener('mimo:sound', e => { muted = e.detail.muted; syncWorks(); });   // syncWorks: 크게 보는 영상도 따른다

/* 영상은 통째로 받아서 튼다(아이폰 대비). 안 되면 원래 주소로 튼다 */
function load(el, url) {
  if (el.dataset.asked) return;
  el.dataset.asked = '1';
  fetch(url).then(r => r.ok ? r.blob() : Promise.reject()).then(b => {
    el.addEventListener('error', () => { if (el.src.startsWith('blob:')) el.src = url; }, { once: true });
    el.src = URL.createObjectURL(new Blob([b], { type: 'video/mp4' }));
  }).catch(() => { el.src = url; });
}
function start(v, wantSound) {
  v.muted = !wantSound;
  const pr = v.play();
  if (pr) pr.catch(() => { v.muted = true; v.play().catch(() => {}); });
}

/* ───── 스토어 카드와 여는 영상 ─────
   카드에서는 작은 미리보기(소리 없음)가 화면에 들어올 때만 돌고, 누르면 큰 영상을 소리와 함께 본다.

   매장 하나가 한 묶음이다. 넣고 빼거나 순서를 바꾸려면 아래 STORES 의 묶음과 assets/works/ 의 파일 세 개만 바꾼다.
     파일: 이름.mp4(크게 보는 영상), 이름-s.mp4(카드 미리보기, 소리 없음), 이름.webp(대표 사진)
     name 매장 이름, desc 한 줄 설명, heart 담은 마음, button 단추 글, link 단추를 누르면 새 창으로 열리는 주소
     tall: true 는 세로 영상(위아래를 자르지 않고 보여 준다)
   글은 미모가 준 그대로 쓴다. */
const STORES = [
  { id: 'sulgil', name: '술길 (한식포차)',
    desc: '지친 퇴근길이 술길 쪽으로 스르르 기울어지는 한식포차 광고',
    heart: '들렀다 가도 괜찮아',
    button: '술길 스레드 보기', link: 'https://www.threads.com/@sulgil2026' },
  { id: 'gona', name: '고나 (자가제면 우동)',
    desc: '후루룩 당긴 우동 한 가닥이 주방 도마까지 이어지는 광고',
    heart: '못 말리게 먹고 싶은 마음',
    button: '고나 오시는 길 보기', link: 'https://naver.me/5TiiTiT3' },
  { id: 'wise', name: '와이즈스테이션',
    desc: '로봇이 지나간 자리마다 잿빛 패널이 파란 하늘을 되찾는 태양광 패널 세척 광고',
    heart: '제 빛을 되찾는 시원한 마음',
    button: '와이즈스테이션 스레드 보기', link: 'https://www.threads.com/@wizestation' },
  { id: 'bitdaha', name: '빛다하 (윤슬 시집)',
    desc: '흑백 지하철에서 시집을 펼치자 바다와 꽃이 열리는 광고',
    heart: '다정함을 한 송이 건네고 싶은 마음',
    button: '작가 스레드 보기', link: 'https://www.threads.com/@yun_seul100' },
  { id: 'hanna', name: '한나식빵 송파점 (마마사랑방)',
    desc: '한 사람이 앉을 때마다 식빵이 부풀고 의자가 하나 더 생기는 광고',
    heart: '네 자리도 있어',
    button: '마마 스레드 보기', link: 'https://www.threads.com/@secret_ma_ma' },
  { id: 'must', name: '부동산 대표 머스트',
    desc: '꿈꾸던 집을 연필로 그려 주다가 수도꼭지는 진짜로 틀어 보여 주는 광고',
    heart: '정직한 마음',
    button: '머스트 스레드 보기', link: 'https://www.threads.com/@jipter_zumma_must' },
  { id: 'abyss', name: '어비스씨엠 (ABYSSCM)',
    desc: '세상이 멈춘 눈 오는 밤, 하얀 늑대가 붉은 실로 두 사람을 이어 주는 결혼정보회사 광고',
    heart: '내 사람을 꼭 만나고 싶은 마음',
    button: '카카오톡으로 상담하기', link: 'https://pf.kakao.com/_Nxmxacn' },
  { id: 'vicino', name: '비치노 원팬 파스타 (VICINO)',
    desc: '팬에 붓고 2분, 우리 집 부엌이 레스토랑으로 변하는 원팬 파스타 광고',
    heart: '지친 저녁에도 나를 잘 대접하고 싶은 마음',
    button: '비치노 보러 가기', link: 'https://naver.me/5fItk5j3' },
  { id: 'lomaximo', name: '로막시모 올리브오일 (LoMáximo)',
    desc: '잿빛 세상에 초록 기름이 닿는 순간 식탁이 제 색을 찾는 올리브오일 광고',
    heart: '평범한 한 끼도 한 방울로 깨어나게 하고 싶은 마음',
    button: '초록 올리브오일 보러 가기', link: 'https://app.shopping.naver.com/bridge/s/Fjm052ly' },
  { id: 'burger', name: '버거스테이지 (BURGER STAGE)', tall: true,
    desc: '번부터 통새우, 패티까지 한 겹씩 떠올랐다가 한 입으로 모이는 통새우칠리버거 광고',
    heart: '지금 당장 크게 한 입 베어 물고 싶은 마음',
    button: '버거스테이지 오시는 길 보기', link: 'https://m.place.naver.com/restaurant/1012920351/home' },
];
// 사이트를 여는 영상. 말머리 글 옆에 둔다
const OPENER = { id: 'ipgim', name: '입김' };

const big = w => `assets/works/${w.id}.mp4`, small = w => `assets/works/${w.id}-s.mp4`, still = w => `assets/works/${w.id}.webp`;
const viewer = $('viewer'), vv = $('viewerVideo'), vWait = $('viewerWait');
let cur = null;                                    // 크게 보고 있는 영상

/* 큰 영상은 받으면서 튼다. 서버가 영상을 중간부터 보내 주지 못하는 곳에서는 아이폰이 못 틀기 때문에, 그런 곳에서만 통째로 받아서 튼다 */
let ranged = null;                                 // true 받으면서 틀 수 있다, false 통째로 받아야 한다, null 아직 모른다
let probing = null;
function probe() {
  if (probing) return probing;
  const ac = new AbortController();
  probing = fetch(big(STORES[0]), { headers: { Range: 'bytes=0-1' }, signal: ac.signal })
    .then(r => { ranged = r.status === 206; ac.abort(); }).catch(() => { ranged = false; });
  return probing;
}
function whole(w) {                                // 통째로 받은 영상은 다시 볼 때를 위해 들고 있는다
  if (!w.blob) w.blob = fetch(big(w)).then(r => r.ok ? r.blob() : Promise.reject())
    .then(b => URL.createObjectURL(new Blob([b], { type: 'video/mp4' }))).catch(() => big(w));
  return w.blob;
}
function playBig(w, url) {
  if (cur !== w) return;                           // 받는 사이에 닫았다
  vv.src = url; vv.muted = muted;
  const pr = vv.play();
  if (pr) pr.catch(() => {});                      // 막히면 영상의 재생 단추를 눌러서 본다
}
function openWork(w) {
  cur = w;
  $('viewerBy').textContent = w.name;
  $('viewerDesc').textContent = w.desc || ''; $('viewerDesc').hidden = !w.desc;
  $('viewerHeart').hidden = !w.heart; $('viewerHeart').querySelector('b').textContent = w.heart || '';
  const link = $('viewerLink');
  link.hidden = !w.link; if (w.link) { link.href = w.link; link.textContent = w.button; }
  viewer.classList.toggle('is-tall', !!w.tall);
  vv.poster = still(w); vWait.hidden = false;
  cards.forEach(c => c.v.pause());
  viewer.showModal();
  if (ranged) playBig(w, big(w));                  // 누른 동작 안에서 바로 틀어야 폰에서 소리가 난다
  else probe().then(() => ranged ? playBig(w, big(w)) : whole(w).then(u => playBig(w, u)));
}
vv.addEventListener('playing', () => { vWait.hidden = true; });
viewer.addEventListener('close', () => {           // 닫기 단추, 바깥 누르기, Esc 모두 여기로 온다
  cur = null;
  vv.pause(); vv.removeAttribute('src'); vv.load();
  cards.forEach(c => { if (c.vis) c.v.play().catch(() => {}); });
});
$('viewerClose').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
function syncWorks() { if (cur) vv.muted = muted; }

const cards = [];
const inSight = new IntersectionObserver(es => es.forEach(e => {
  const c = cards[e.target.dataset.i];
  c.vis = e.isIntersecting;
  if (!c.vis) { c.v.pause(); return; }
  probe();
  if (reduce || cur) return;                       // 움직임 줄이기를 켠 기기에서는 사진만 보인다
  load(c.v, small(c.w));
  if (c.v.readyState >= 2) c.v.play().catch(() => {});
}), { threshold: 0.5 });
// 영상 칸: 대표 사진 위에 미리보기가 돌고, 누르면 크게 본다
function shot(w) {
  const el = document.createElement('button');
  el.type = 'button'; el.className = 'wk-shot'; el.dataset.i = cards.length;
  el.setAttribute('aria-label', `${w.name} 영상 크게 보기`);
  el.innerHTML = `<img src="${still(w)}" alt="" loading="lazy"><video muted playsinline loop preload="none"></video><span class="wk-more" aria-hidden="true">크게 보기</span>`;
  if (w.tall) { el.classList.add('is-tall'); el.style.setProperty('--still', `url(${still(w)})`); }
  const v = el.querySelector('video'), c = { w, v, vis: false };
  v.muted = true;
  v.addEventListener('canplay', () => { if (c.vis && !cur) v.play().catch(() => {}); });
  v.addEventListener('playing', () => el.classList.add('is-live'));
  el.addEventListener('click', () => openWork(w));
  cards.push(c);
  inSight.observe(el);
  return el;
}
STORES.forEach(w => {
  const el = document.createElement('article');
  el.className = 'wk';
  el.innerHTML = `<div class="wk-cap"><h3></h3><p class="wk-desc"></p><p class="wk-heart"><span>담은 마음</span><b></b></p><a class="btn wk-link" target="_blank" rel="noopener"></a></div>`;
  el.prepend(shot(w));
  el.querySelector('h3').textContent = w.name;
  el.querySelector('.wk-desc').textContent = w.desc;
  el.querySelector('.wk-heart b').textContent = w.heart;
  const a = el.querySelector('a'); a.textContent = w.button; a.href = w.link;
  $('worksGrid').appendChild(el);
});
$('leadFilm').appendChild(shot(OPENER));

/* ───── 견적서 ───── */
const SHEETS = {
  film: { title: '광고 영상 · 릴스', sub: '제품의 매력을 짧고 선명하게',
    basis: '영상 길이 · 장면 수 · 생성 및 편집 범위 · 자막과 음성 · 화면 비율',
    files: '협의한 해상도·비율의 최종 영상. 추가 비율과 편집 원본은 별도 협의합니다.' },
  page: { title: '상세페이지 · 제품 이미지', sub: '궁금한 정보를, 구매로 이어지게',
    basis: '제품 수 · 페이지 분량 · 촬영 자료 유무 · 합성 및 이미지 제작 범위',
    files: '협의한 크기의 최종 이미지. 문구 작성과 원본 파일 범위는 사전에 정합니다.' },
  store: { title: '스토어 콘텐츠 · 메뉴판', sub: '매일 만나는 브랜드의 인상',
    basis: '품목과 시안 수 · 문구 분량 · 게시 또는 인쇄 규격 · 제공 자료 상태',
    files: '선택한 채널에 맞는 최종 파일. 인쇄용 파일은 사양을 확인한 뒤 안내합니다.' },
};
const sheet = $('sheet');
function showSheet(k) {
  const s = SHEETS[k];
  $('sheetTitle').textContent = s.title; $('sheetSub').textContent = s.sub;
  $('sheetBasis').textContent = s.basis; $('sheetFiles').textContent = s.files;
  document.querySelectorAll('.est-tab').forEach(t => {
    const on = t.dataset.k === k;
    t.classList.toggle('is-on', on); t.setAttribute('aria-selected', String(on));
  });
  if (!reduce) { sheet.classList.remove('is-in'); void sheet.offsetWidth; sheet.classList.add('is-in'); }
}
document.querySelectorAll('.est-tab').forEach(t => t.addEventListener('click', () => showSheet(t.dataset.k)));
showSheet('film');

/* ───── 미모 소개: 이음의 현재 사이트와 같은 순서. 인사 → 질문 → 손짓(손끝에서 케이크 영상) ───── */
const film = $('mimoFilm'), mv = $('mimoVideo'), cake = $('cake'), cv = $('cakeVideo'), cap = $('mimoCap'), offer = $('mimoOffer');
const clip = n => `assets/mimo/mimo-${n}.mp4`;
const STEPS = [
  { clip: 'welcome', cap: 'Welcome.', lead: 1.5, voice: true },                 // lead: 목소리가 시작되는 지점으로 건너뛴다
  { clip: 'question', cap: 'What can I do for you?', lead: 0.9, voice: true },
  { clip: 'hand', cap: '', lead: 0, voice: false },
];
const HAND_CONTACT = 2.0, HAND_PLAY = 2.65;   // 손끝이 닿는 시각, 케이크가 재생되는 시각(초)
let step = 0, now = 'idle', seen = false, hraf = 0;

function stopCake() { cancelAnimationFrame(hraf); cv.pause(); cake.hidden = true; cake.classList.remove('is-on'); }
function idle() {
  now = 'idle'; cap.textContent = '';
  mv.loop = true; mv.src = clip('idle'); start(mv, false);
}
function act(i) {
  const st = STEPS[i]; step = (i + 1) % STEPS.length; now = st.clip;
  stopCake(); offer.classList.remove('is-on'); cap.textContent = st.cap;
  mv.loop = false; mv.src = clip(st.clip);
  if (st.lead) mv.addEventListener('loadedmetadata', () => { try { mv.currentTime = st.lead; } catch (e) {} }, { once: true });
  start(mv, st.voice && !muted);
  if (st.clip === 'hand') {
    load(cv, 'assets/mimo/cake.mp4');
    if (cv.currentSrc) { cv.muted = false; const pr = cv.play(); cv.pause(); if (pr) pr.catch(() => {}); }   // 누른 김에 케이크 소리도 허락받는다
    watchHand();
  }
}
function watchHand() {                      // 손끝이 닿으면 창이 열리고, 이어서 케이크 영상이 나온다
  cancelAnimationFrame(hraf);
  const tick = () => {
    if (now !== 'hand') return;
    if (mv.currentTime >= HAND_CONTACT && cake.hidden) { cake.hidden = false; void cake.offsetWidth; cake.classList.add('is-on'); }
    if (mv.currentTime >= HAND_PLAY) {
      mv.pause();                           // 케이크가 나오는 동안 미모는 손짓한 채로 멈춘다(한 번에 영상 하나)
      const go = () => {
        if (now !== 'hand') return;
        if (!cv.currentSrc) { hraf = requestAnimationFrame(go); return; }   // 케이크 영상을 아직 받는 중이면 기다린다
        try { cv.currentTime = 0; } catch (e) {}
        start(cv, !muted);
      };
      go();
      return;
    }
    hraf = requestAnimationFrame(tick);
  };
  hraf = requestAnimationFrame(tick);
}
mv.addEventListener('ended', () => {
  if (now === 'question') offer.classList.add('is-on');
  if (now === 'hand') return;               // 손짓은 케이크가 끝난 뒤에 돌아간다
  idle();
});
cv.addEventListener('ended', () => { stopCake(); idle(); });
cv.addEventListener('error', () => { if (!cv.src.startsWith('blob:') && now === 'hand') { stopCake(); idle(); } });
$('mimoTouch').addEventListener('click', () => act(step));
document.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => act(+b.dataset.step)));
new IntersectionObserver(es => {
  if (es[0].isIntersecting) { if (!seen) { seen = true; idle(); load(cv, 'assets/mimo/cake.mp4'); } else if (now === 'idle' && mv.paused) start(mv, false); }
  else { mv.pause(); cv.pause(); }
}, { threshold: 0.3 }).observe(film);

/* ───── 문의: 내용을 정리하고 복사만 한다. 보내지 않는다 ───── */
const ask = $('ask'), out = $('askOut'), text = $('askText');
ask.addEventListener('submit', e => {
  e.preventDefault();
  const kinds = [...ask.querySelectorAll('input[name=kind]:checked')].map(i => i.value);
  const lines = [
    '[MIMO 제작 문의]',
    `필요한 작업: ${kinds.length ? kinds.join(', ') : '아직 정하지 않았어요'}`,
    `사용할 곳: ${$('place').value || '아직 정하지 않았어요'}`,
    `희망 일정: ${$('when').value || '아직 정하지 않았어요'}`,
    '',
    '스토어와 만들고 싶은 이야기:',
    $('story').value.trim() || '(상담하면서 말씀드릴게요)',
  ];
  text.textContent = lines.join('\n');
  out.hidden = false;
  out.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
});
$('askCopy').addEventListener('click', () => {
  const done = () => { $('askCopy').textContent = '복사했어요'; setTimeout(() => { $('askCopy').textContent = '문의 내용 복사'; }, 1800); };
  const pick = () => { const r = document.createRange(); r.selectNodeContents(text); const s = getSelection(); s.removeAllRanges(); s.addRange(r); $('askCopy').textContent = '선택했어요. 길게 눌러 복사하세요'; };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text.textContent).then(done, pick); else pick();
});
/* 카카오톡으로 보내기: 채팅창이 열리기 전에 문의 내용을 먼저 복사해 둔다. 복사가 막힌 브라우저에서는 링크만 열린다 */
$('askKakao').addEventListener('click', () => { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text.textContent).catch(() => {}); });

/* 화면 안 이동 */
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = document.getElementById(a.getAttribute('href').slice(1));
  if (!t) return;
  e.preventDefault();
  t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}));

/* ───── 큰 제목: 글자가 왼쪽부터 하나씩 나온다. 한 번만 한다 ───── */
function letters(h) {                                // 글자마다 감싼다. 낱말은 묶어서 줄이 낱말 가운데서 끊기지 않게 한다
  const toks = [];                                   // [글자, 감싸던 요소]. 줄바꿈은 '\n', 띄어쓰기는 ' '
  h.childNodes.forEach(n => {
    if (n.nodeName === 'BR') toks.push(['\n']);
    else [...n.textContent].forEach(c => toks.push([/\s/.test(c) ? ' ' : c, n.nodeType === 1 ? n : null]));
  });
  h.setAttribute('aria-label', toks.map(t => t[0]).join('').replace(/\s+/g, ' ').trim());   // 읽어 주는 기기에는 한 문장으로
  h.textContent = '';
  let i = 0, word = null, run = null, runOf;
  toks.forEach(([c, el]) => {
    if (c === '\n' || c === ' ') { word = null; h.appendChild(c === ' ' ? document.createTextNode(' ') : document.createElement('br')); return; }
    if (!word) { word = h.appendChild(document.createElement('span')); word.className = 'wd'; runOf = undefined; }
    if (runOf !== el) { runOf = el; run = el ? word.appendChild(el.cloneNode(false)) : word; }
    const s = run.appendChild(document.createElement('span'));
    s.className = 'ch'; s.style.setProperty('--i', i++); s.textContent = c;
  });
}
if (!reduce) {
  const seenH = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); seenH.unobserve(e.target); }
  }), { threshold: 0.6 });
  document.querySelectorAll('.lead h2, .sec-head h2, .works h2').forEach(h => { letters(h); h.classList.add('rv'); seenH.observe(h); });
  // 말머리의 나머지 줄은 큰 글자에 이어 한 줄씩 나타난다
  const lead = $('lead');
  lead.classList.add('rv-lines');
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { lead.classList.add('is-seen'); o.disconnect(); } }, { threshold: 0.6 }).observe(lead.querySelector('h2'));
}
})();
