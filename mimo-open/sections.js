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
  if (pr) pr.catch(e => { if (e && e.name === 'NotAllowedError') { v.muted = true; v.play().catch(() => {}); } });   // 소리가 막혔을 때만 소리 없이 튼다. 다른 영상으로 바뀌어 끊긴 것(AbortError)은 그냥 둔다
}

/* ───── 스토어 카드와 여는 영상 ─────
   카드에서는 작은 미리보기(소리 없음)가 화면에 들어올 때만 돌고, 누르면 큰 영상을 소리와 함께 본다.
   매장 목록은 stores.js 에 있다. 영상을 넣고 빼는 법도 거기 적었다. */
const STORES = window.STORES, OPENER = window.OPENER;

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
// 이름을 적고, 작품 제목이 있으면 그 아래에 작게 붙인다
function named(h, w) {
  h.textContent = w.name;
  if (w.title) { h.append(' '); const t = document.createElement('span'); t.className = 'wk-title'; t.textContent = w.title; h.appendChild(t); }
}
function openWork(w) {
  cur = w;
  named($('viewerBy'), w);
  $('viewerDesc').textContent = w.desc || ''; $('viewerDesc').hidden = !w.desc;
  $('viewerHeart').hidden = !w.heart; $('viewerHeart').querySelector('b').textContent = w.heart || '';
  const link = $('viewerLink');
  link.hidden = !w.link; if (w.link) { link.href = w.link; link.textContent = w.button; }
  viewer.classList.toggle('is-tall', !!w.tall);
  vv.poster = still(w); vWait.hidden = false;
  cards.forEach(c => c.v.pause());
  window.DRAGON_PAUSE = true;                      // 영상을 크게 보는 동안 용은 그리기를 쉰다
  viewer.showModal();
  if (ranged) playBig(w, big(w));                  // 누른 동작 안에서 바로 틀어야 폰에서 소리가 난다
  else probe().then(() => ranged ? playBig(w, big(w)) : whole(w).then(u => playBig(w, u)));
}
vv.addEventListener('playing', () => { vWait.hidden = true; });
viewer.addEventListener('close', () => {           // 닫기 단추, 바깥 누르기, Esc 모두 여기로 온다
  cur = null;
  vv.pause(); vv.removeAttribute('src'); vv.load();
  window.DRAGON_PAUSE = false;
  pick();
});
$('viewerClose').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
function syncWorks() { if (cur) vv.muted = muted; }

const cards = [];
const MAX_LIVE = 2;                                // 미리보기는 한 번에 두 개까지만 돈다. 여러 개가 같이 돌면 폰과 노트북이 버벅인다
function pick() {                                  // 화면 가운데에 가까운 카드부터 튼다
  if (reduce || cur) return;                       // 움직임 줄이기를 켠 기기에서는 사진만 보인다
  const mid = innerHeight / 2;
  cards.filter(c => c.vis)
    .map(c => { const r = c.el.getBoundingClientRect(); return [Math.abs((r.top + r.bottom) / 2 - mid), c]; })
    .sort((a, b) => a[0] - b[0])
    .forEach(([, c], i) => {
      c.live = i < MAX_LIVE;
      if (!c.live) { c.v.pause(); return; }
      load(c.v, small(c.w));
      if (c.v.readyState >= 2) c.v.play().catch(() => {});
    });
}
const inSight = new IntersectionObserver(es => {
  es.forEach(e => {
    const c = cards[e.target.dataset.i];
    c.vis = e.isIntersecting;
    if (!c.vis) { c.live = false; c.v.pause(); }
  });
  if (cards.some(c => c.vis)) probe();
  pick();
}, { threshold: 0.5 });
let picking = false;
addEventListener('scroll', () => {                 // 보이는 카드가 셋 이상일 때만, 내리는 동안 가운데 카드로 바꿔 튼다
  if (picking || cards.filter(c => c.vis).length <= MAX_LIVE) return;
  picking = true;
  requestAnimationFrame(() => { picking = false; pick(); });
}, { passive: true });
// 영상 칸: 대표 사진 위에 미리보기가 돌고, 누르면 크게 본다
function shot(w) {
  const el = document.createElement('button');
  el.type = 'button'; el.className = 'wk-shot'; el.dataset.i = cards.length;
  el.setAttribute('aria-label', `${w.name} 영상 크게 보기`);
  el.innerHTML = `<img src="${still(w)}" alt="" loading="lazy"><video muted playsinline loop preload="none"></video><span class="wk-more" aria-hidden="true">크게 보기</span>`;
  if (w.tall) { el.classList.add('is-tall'); el.style.setProperty('--still', `url(${still(w)})`); }
  const v = el.querySelector('video'), c = { w, v, el, vis: false, live: false };
  v.muted = true;
  v.addEventListener('canplay', () => { if (c.live && !cur) v.play().catch(() => {}); });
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
  named(el.querySelector('h3'), w);
  el.querySelector('.wk-desc').textContent = w.desc;
  el.querySelector('.wk-heart b').textContent = w.heart;
  const a = el.querySelector('a'); a.textContent = w.button; a.href = w.link; a.setAttribute('aria-label', `${w.button} (새 창)`);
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
// 「미모가 만들어 드리는 것」의 칸을 누르면 견적 안내로 내려가며 같은 항목이 열린다
document.querySelectorAll('.make-card').forEach(a => a.addEventListener('click', () => showSheet(a.dataset.k)));

/* ───── 미모 소개: 이음의 현재 사이트와 같은 순서. 인사 → 질문 → 손짓(손끝에서 케이크 영상) ───── */
const film = $('mimoFilm'), mv = $('mimoVideo'), cake = $('cake'), cv = $('cakeVideo'), cap = $('mimoCap'), offer = $('mimoOffer');
const clip = n => `assets/mimo/mimo-${n}${n === 'idle' ? '' : '-cut'}.mp4`;   // 인사·질문·손짓은 앞을 잘라 낸 파일(-cut)을 쓴다. 원본은 같은 폴더에 그대로 있다
const STEPS = [
  { clip: 'welcome', cap: 'Welcome.', voice: true },
  { clip: 'question', cap: 'What can I do for you?', voice: true },
  { clip: 'hand', cap: '', voice: false },
];
const HAND_CONTACT = 1.55, HAND_PLAY = 2.20;   // 손끝이 닿는 시각, 케이크가 재생되는 시각(초). 자른 파일 기준
// 소개 칸이 화면에 들어오기 전에 세 영상을 받아 둔다. 누른 뒤에 받기 시작하면 한 박자 늦는다.
// 쓰는 순서대로 하나씩 받는다(한꺼번에 받으면 느린 망에서 첫 인사가 밀린다)
const got = {}, ORDER = ['welcome', 'question', 'hand'];
let asking = '', stopAsk = null, preOn = false;
function pre() {
  if (!preOn || asking) return;
  const n = ORDER.find(k => !got[k]);
  if (!n) return;
  asking = n; stopAsk = new AbortController();
  fetch(clip(n), { signal: stopAsk.signal }).then(r => r.ok ? r.blob() : Promise.reject())
    .then(b => { got[n] = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); asking = ''; pre(); })
    .catch(e => { asking = ''; if (!e || e.name !== 'AbortError') preOn = false; });   // 받다 실패하면 그만둔다. 누르면 주소에서 바로 튼다
}
new IntersectionObserver((es, o) => {
  if (!es[0].isIntersecting) return;
  o.disconnect(); preOn = true; pre();
}, { rootMargin: '120% 0px' }).observe(film);
let step = 0, now = 'idle', seen = false, hraf = 0;

function stopCake() { cancelAnimationFrame(hraf); cv.pause(); cake.hidden = true; cake.classList.remove('is-on'); }
function idle() {
  now = 'idle'; cap.textContent = '';
  mv.loop = true; mv.src = clip('idle'); start(mv, false);
  pre();
}
function act(i) {
  const st = STEPS[i]; step = (i + 1) % STEPS.length; now = st.clip;
  stopCake(); offer.classList.remove('is-on'); cap.textContent = st.cap;
  if (!got[st.clip] && asking) stopAsk.abort();   // 아직 못 받았으면 받던 것을 멈추고 주소에서 바로 튼다(둘이 같이 받으면 더 늦다). 나머지는 쉬는 동작으로 돌아갈 때 이어 받는다
  mv.loop = false; mv.src = got[st.clip] || clip(st.clip);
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
