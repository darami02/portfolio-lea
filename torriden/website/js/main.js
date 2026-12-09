/* =========================================================
   Torriden Redesign – Main Page scripts
   ========================================================= */

/* 무한 루프용 복제본: 스크린리더·키보드 탭 이동에서만 제외
   (inert 는 클릭까지 막아 복제 카드 선택이 안 되므로 사용하지 않음) */
function hideClone(el) {
  el.setAttribute('aria-hidden', 'true');
  el.querySelectorAll('a, button').forEach((f) => f.setAttribute('tabindex', '-1'));
}

/* ===== 공용 슬라이더 =====
   - 무한 루프: 앞뒤에 복제 슬라이드를 붙여 끊김 없이 순환
   - 자동 넘김, 마우스 올리면 일시정지
   - 드래그/스와이프, 키보드(←, →: 화면에 가장 많이 보이는 슬라이더만)
   - 옵션
       interval : 자동 넘김 간격(ms)
       onChange : (index, total) => {}  슬라이드가 바뀔 때 호출
   - 반환값 { next, prev, goTo } */
const sliders = [];

function createSlider(root, { interval = 5000, onChange = () => {}, pauseOnHover = true } = {}) {
  const track = root.querySelector('[data-slider-track]');
  const originals = [...track.children];
  const total = originals.length;

  // 앞: 마지막 복제 / 뒤: 첫 번째 복제
  const firstClone = originals[0].cloneNode(true);
  const lastClone  = originals[total - 1].cloneNode(true);
  [firstClone, lastClone].forEach(hideClone);
  track.append(firstClone);
  track.prepend(lastClone);
  const slides = [...track.children];   // [last', 1 … n, first']

  let pos = 1;          // 트랙 위치 (1 = 첫 슬라이드)
  let timer = null;
  let busy = false;
  let paused = false;

  const realIndex = (p) => (p - 1 + total) % total;

  function setPosition(animate) {
    track.classList.toggle('is-animating', animate);
    track.style.transform = `translateX(${-pos * 100}%)`;
  }

  function setActive(silent) {
    const prevActive = track.querySelector('.is-active img');
    const target = slides[pos].querySelector('img');

    // 복제 → 원본 순간이동 때는 줌 상태를 그대로 넘겨 이어서 진행
    if (silent && prevActive && target) {
      const current = getComputedStyle(prevActive).transform;
      target.style.transition = 'none';
      target.style.transform = current;
      slides[pos].classList.add('is-instant');        // 다른 레이어 연출도 즉시 완료 상태로
      slides.forEach((s, i) => s.classList.toggle('is-active', i === pos));
      void target.offsetWidth;
      target.style.transition = '';
      target.style.transform = '';
      slides[pos].classList.remove('is-instant');
      return;
    }
    slides.forEach((s, i) => s.classList.toggle('is-active', i === pos));
    onChange(realIndex(pos), total);
  }

  function restart() {
    clearTimeout(timer);
    if (!paused && !document.hidden) timer = setTimeout(next, interval);
  }

  let safety = null;
  function finish() {
    clearTimeout(safety);
    if (pos === 0)         { pos = total; setPosition(false); setActive(true); }
    if (pos === total + 1) { pos = 1;     setPosition(false); setActive(true); }
    busy = false;
  }
  function go(to) {
    if (busy) return;
    busy = true;
    pos = to;
    setPosition(true);
    setActive(false);
    // transitionend 가 누락돼도(탭 전환·화면 크기 변경 중) 슬라이더가 멈추지 않게
    clearTimeout(safety); safety = setTimeout(finish, 1500);
    restart();
  }

  const next = () => go(pos + 1);
  const prev = () => go(pos - 1);
  const goTo = (index) => go(index + 1);

  // 복제 슬라이드에 도착하면 진짜 슬라이드로 순간 이동
  track.addEventListener('transitionend', (e) => {
    if (e.target !== track) return;
    finish();
  });

  // 마우스 올리면 일시정지
  if (pauseOnHover) {
    root.addEventListener('mouseenter', () => { paused = true; clearTimeout(timer); });
    root.addEventListener('mouseleave', () => { paused = false; restart(); });
  }

  // 드래그 / 스와이프 (버튼 위에서는 동작 안 함)
  let startX = null, dx = 0;
  root.addEventListener('pointerdown', (e) => {
    if (busy || e.target.closest('button, a')) return;
    if (e.pointerType === 'mouse') e.preventDefault();   // 글자 선택·이미지 끌기 방지 → 드래그가 바로 슬라이드로
    startX = e.clientX; dx = 0;
    root.setPointerCapture(e.pointerId);
    track.classList.remove('is-animating');
  });
  root.addEventListener('pointermove', (e) => {
    if (startX === null) return;
    dx = e.clientX - startX;
    track.style.transform = `translateX(calc(${-pos * 100}% + ${dx}px))`;
  });
  const endDrag = () => {
    if (startX === null) return;
    startX = null;
    const limit = root.offsetWidth * 0.12;
    if (dx < -limit) next();
    else if (dx > limit) prev();
    else setPosition(true);
  };
  root.addEventListener('pointerup', endDrag);
  root.addEventListener('pointercancel', endDrag);

  document.addEventListener('visibilitychange', restart);

  // 시작
  setPosition(false);
  setActive(false);
  restart();

  const api = { root, next, prev, goTo };
  sliders.push(api);
  return api;
}

// 키보드 ← → : 화면에 가장 많이 보이는 슬라이더만 움직임
document.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const vh = window.innerHeight;
  let best = null, bestArea = 0;
  sliders.forEach((s) => {
    const r = s.root.getBoundingClientRect();
    const visible = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
    if (visible > bestArea) { bestArea = visible; best = s; }
  });
  if (!best) return;
  e.key === 'ArrowRight' ? best.next() : best.prev();
});

/* ===== Main Banner ===== */
(function () {
  const banner = document.querySelector('.banner');
  const header = document.querySelector('.header');
  if (!banner) return;

  const originals = [...banner.querySelectorAll('.banner__slide')];
  createSlider(banner, {
    interval: 5000,
    pauseOnHover: false,      // 배너가 화면 전체라 마우스가 늘 위에 있음 → 멈추지 않고 계속 넘김
    onChange(index) {
      // 슬라이드마다 data-theme 으로 헤더 글자색 전환
      const theme = originals[index].dataset.theme;
      banner.dataset.theme = theme;
      header.dataset.slide = index;      // 슬라이드별 메뉴 색 예외 처리용 (2번째 = 1)
      if (!header.classList.contains('is-scrolled')) header.dataset.theme = theme;
    },
  });
})();

/* ===== Best Customer Pick ===== */
(function () {
  const section = document.querySelector('.best');
  if (!section) return;

  const fill = section.querySelector('.best__progress i');
  const slider = createSlider(section, {
    interval: 4500,
    onChange(index, total) {
      // 진행 막대: 현재 순서만큼 채움 (1/5 → 5/5)
      fill.style.width = `${((index + 1) / total) * 100}%`;
    },
  });

  section.querySelector('.best__arrow--prev').addEventListener('click', slider.prev);
  section.querySelector('.best__arrow--next').addEventListener('click', slider.next);
})();

/* ===== New Item 갤러리 =====
   카드 한 칸씩 왼쪽으로 흐르며 무한 순환
   - 원본 세트를 앞뒤로 복제해 [복제 | 원본 | 복제] 로 만들고,
     원본 구간을 벗어나면 같은 카드 위치로 순간 이동
   - 3초마다 자동, 마우스 올리면 정지, 드래그 가능 */
(function () {
  const gallery = document.querySelector('.newitem__gallery');
  if (!gallery) return;

  const track = gallery.querySelector('.newitem__track');
  const originals = [...track.children];
  const n = originals.length;
  const INTERVAL = 3000;

  originals.forEach((li) => {
    const c = li.cloneNode(true); hideClone(c); track.append(c);
  });
  [...originals].reverse().forEach((li) => {
    const c = li.cloneNode(true); hideClone(c); track.prepend(c);
  });

  let index = n;           // 원본 첫 카드
  let timer = null, paused = false, busy = false;

  const stepPx = () => {
    const cards = track.children;
    return cards[1].offsetLeft - cards[0].offsetLeft;
  };
  function setPosition(animate, extra = 0) {
    track.classList.toggle('is-animating', animate);
    track.style.transform = `translateX(${-index * stepPx() + extra}px)`;
  }
  // 맨 앞 카드 상품에 맞춰 배경·텍스트 교체
  const section = gallery.closest('.newitem');
  const scenes = section.querySelectorAll('.newitem__scene');
  const infos = section.querySelectorAll('.newitem__info');
  let shown = 0;
  function showItem(i) {
    if (i === shown) return;
    shown = i;
    scenes.forEach((s) => s.classList.toggle('is-active', +s.dataset.item === i));
    infos.forEach((el) => {
      const on = +el.dataset.item === i;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-hidden', on ? 'false' : 'true');
      el.inert = !on;
    });
  }

  // 이동이 끝나면: 복제 구간이면 원본 위치로 순간 이동 + 다음 조작 허용
  let safety = null;
  function finish() {
    clearTimeout(safety);
    if (index >= 2 * n) { index -= n; setPosition(false); }
    if (index < n)      { index += n; setPosition(false); }
    busy = false;
  }
  function go(to) {
    if (busy) return;
    busy = true;
    index = to;
    setPosition(true);
    showItem(((index % n) + n) % n);
    // 화면 크기 변경·탭 전환 등으로 transitionend 가 오지 않아도 조작이 멈추지 않게
    clearTimeout(safety); safety = setTimeout(finish, 1200);
    restart();
  }
  track.addEventListener('transitionend', (e) => {
    if (e.target !== track) return;
    finish();
  });
  function restart() {
    clearTimeout(timer);
    if (!paused && !document.hidden) timer = setTimeout(() => go(index + 1), INTERVAL);
  }

  gallery.addEventListener('mouseenter', () => { paused = true; clearTimeout(timer); });
  gallery.addEventListener('mouseleave', () => { paused = false; restart(); });
  document.addEventListener('visibilitychange', restart);
  window.addEventListener('resize', () => { if (busy) finish(); setPosition(false); });   // 크기 바뀌면 카드 간격 다시 계산

  // 드래그: 끌어낸 거리만큼 칸 이동 (클릭과 구분)
  let startX = null, dx = 0, clickOnly = false;
  gallery.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') e.preventDefault();
    startX = e.clientX; dx = 0;
    clickOnly = busy;                 // 이동 중에는 드래그 대신 클릭만 받음
    gallery.setPointerCapture(e.pointerId);
    if (!clickOnly) track.classList.remove('is-animating');
  });
  gallery.addEventListener('pointermove', (e) => {
    if (startX === null) return;
    dx = e.clientX - startX;
    if (!clickOnly) setPosition(false, dx);
  });
  const endDrag = (e) => {
    if (startX === null) return;
    startX = null;
    // 거의 움직이지 않았으면 '클릭' → 누른 카드로 이동 + 배경·텍스트 교체
    if (e && e.type === 'pointerup' && Math.abs(dx) < 6) {
      const card = document.elementsFromPoint(e.clientX, e.clientY)
        .map((el) => el.closest && el.closest('.newitem__card')).find(Boolean);
      if (!clickOnly) setPosition(true);
      if (card) {
        const i = [...track.children].indexOf(card);
        if (i !== index) { busy = false; go(i); }
      }
      return;
    }
    if (clickOnly) return;
    const moved = Math.round(-dx / stepPx());
    const limit = stepPx() * 0.15;
    if (Math.abs(dx) < limit) { setPosition(true); return; }
    go(index + (moved || (dx < 0 ? 1 : -1)));
  };
  gallery.addEventListener('pointerup', endDrag);
  gallery.addEventListener('pointercancel', endDrag);
  // 드래그 직후 링크 클릭 방지
  gallery.addEventListener('click', (e) => { if (Math.abs(dx) > 5) { e.preventDefault(); e.stopPropagation(); } }, true);

  // 카드 링크 기본 이동(#) 막기 — 이동은 pointerup 에서 처리
  track.addEventListener('click', (e) => { if (e.target.closest('.newitem__card a')) e.preventDefault(); });

  setPosition(false);
  shown = -1; showItem(0);            // 처음은 마스크팩(첫 카드)으로 맞춤
  restart();
})();

/* ===== Product Line-up: 칸 클릭 → 라인별 무드 화면 =====
   - 무드 화면이 있는 라인만 열림 (data-line 으로 연결)
   - 무드 화면 클릭 또는 ESC 로 닫힘 */
(function () {
  const section = document.querySelector('.lineup');
  if (!section) return;
  let current = null;

  function open(mood, trigger) {
    current = { mood, trigger };
    mood.classList.add('is-open');
    mood.querySelector('video')?.play().catch(() => {});
    mood.setAttribute('aria-hidden', 'false');
    mood.setAttribute('tabindex', '-1');
    mood.focus({ preventScroll: true });
  }
  function close() {
    if (!current) return;
    const { mood, trigger } = current;
    mood.classList.remove('is-open');
    const v = mood.querySelector('video');
    if (v) setTimeout(() => { v.pause(); v.currentTime = 0; }, 800);   // 닫힘 페이드 후 정지
    mood.setAttribute('aria-hidden', 'true');
    trigger.focus({ preventScroll: true });
    current = null;
  }

  section.querySelectorAll('.lineup__item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mood = section.querySelector(`.lineup__mood[data-line="${btn.dataset.line}"]`);
      if (mood) open(mood, btn);
    });
  });
  section.querySelectorAll('.lineup__mood').forEach((m) => m.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
})();

/* ===== Skin Care: 카테고리 탭 =====
   탭을 누르면 활성 표시가 바뀌고 제품 목록이 다시 떠오름
   (index.html 의 template[data-tab] 으로 탭별 제품 연결) */
(function () {
  const section = document.querySelector('.skincare');
  if (!section) return;
  const tabs = [...section.querySelectorAll('.skincare__tab')];
  const list = section.querySelector('.skincare__list');

  // 탭 순서별 제품 세트 (template)
  const sets = {};
  section.querySelectorAll('.skincare__set').forEach((t) => { sets[t.dataset.tab] = t; });
  // 이미지 미리 불러오기 → 탭 바꿀 때 깜빡임 없음
  Object.values(sets).forEach((t) => t.content.querySelectorAll('img').forEach((img) => { new Image().src = img.src; }));

  tabs.forEach((tab, i) => tab.addEventListener('click', () => {
    if (tab.classList.contains('is-active')) return;
    tabs.forEach((t) => {
      t.classList.toggle('is-active', t === tab);
      t.setAttribute('aria-selected', t === tab);
    });
    if (sets[i]) list.replaceChildren(sets[i].content.cloneNode(true));   // 제품이 준비된 탭만 교체
    list.classList.remove('is-visible');
    void list.offsetWidth;            // 애니메이션 다시 시작
    list.classList.add('is-visible');
  }));

  // 제품 카드는 목록이 화면에 들어오면 차례로 등장
  new IntersectionObserver((entries, io) => {
    if (entries[0].isIntersecting) { list.classList.add('is-visible'); io.disconnect(); }
  }, { threshold: 0.2 }).observe(list);
})();

/* ===== Care by Skin Concern: 스크롤 단계 전환 =====
   섹션을 지나는 스크롤 진행률(0~1)을 3등분해 단계(0,1,2)를 정하고,
   해당 단계의 배경·카드에 .is-active 를 붙임 */
(function () {
  const section = document.querySelector('.concern');
  if (!section) return;
  const stage = section.querySelector('.concern__stage');
  const bgs = [...section.querySelectorAll('.concern__bg')];
  const cards = [...section.querySelectorAll('.concern__card')];
  const total = cards.length;
  let current = 0;

  function update() {
    const rect = section.getBoundingClientRect();
    const scrollable = section.offsetHeight - stage.offsetHeight;
    const stickyTop = parseFloat(getComputedStyle(stage).top);   // 화면에 고정되는 위치
    const progress = Math.min(1, Math.max(0, (stickyTop - rect.top) / scrollable));
    const step = Math.min(total - 1, Math.floor(progress * total));
    if (step === current) return;
    section.classList.toggle('is-reverse', step < current);   // 위로 올릴 때는 빠르게 전환
    current = step;
    section.dataset.step = step;
    bgs.forEach((b, i) => b.classList.toggle('is-active', i === step));
    cards.forEach((c, i) => c.classList.toggle('is-active', i === step));
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

/* ===== Event (Fade Slide) =====
   - 3초마다 다음 장이 서서히 겹쳐 나타남 (마지막 → 첫 장도 자연스럽게)
   - 마우스를 올려도 멈추지 않음, 점 클릭 / 좌우 스와이프로 이동 */
(function () {
  const section = document.querySelector('.event');
  if (!section) return;
  const slides = [...section.querySelectorAll('.event__slide')];
  const dots = [...section.querySelectorAll('.event__dots button')];
  const INTERVAL = 3000;
  let index = 0, timer = null, paused = false;

  function show(i) {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, n) => {
      s.classList.toggle('is-active', n === index);
      s.setAttribute('aria-hidden', n !== index);
      s.inert = n !== index;            // 보이지 않는 슬라이드의 링크는 탭 이동에서 제외
    });
    dots.forEach((d, n) => {
      d.classList.toggle('is-active', n === index);
      d.setAttribute('aria-selected', n === index);
    });
    restart();
  }
  function restart() {
    clearTimeout(timer);
    if (!paused && !document.hidden) timer = setTimeout(() => show(index + 1), INTERVAL);
  }

  dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
  document.addEventListener('visibilitychange', restart);

  // 스와이프 / 드래그
  let startX = null;
  section.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button')) return;
    if (e.pointerType === 'mouse') e.preventDefault();
    startX = e.clientX;
  });
  section.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
  });

  // 키보드 ← → (화면에 이 섹션이 가장 많이 보일 때)
  sliders.push({ root: section, next: () => show(index + 1), prev: () => show(index - 1) });

  show(0);
})();

/* ===== Brand Value: 스크롤 4단계 전환 =====
   0 슬로건 → 1 핵심 가치 카드 → 2 가치 설명 공개 → 3 Conscious Beauty */
(function () {
  const section = document.querySelector('.brand');
  if (!section) return;
  const stage = section.querySelector('.brand__stage');
  const scenes = [...section.querySelectorAll('.brand__scene')];
  const values = section.querySelector('.brand__scene--values');
  const STEP_SCENE = [0, 1, 1, 2];        // 단계 → 보여줄 장면
  const STEPS = STEP_SCENE.length;
  let current = -1;
  let reachedEnd = false, done = false, lastY = scrollY;

  // 마지막 장면(Conscious Beauty)까지 본 뒤 위로 스크롤하면
  // 섹션을 한 화면 높이로 접어서 장면이 다시 거꾸로 반복되지 않게 함
  function finish() {
    done = true;
    const before = stage.getBoundingClientRect().top;
    section.classList.add('is-done');
    const after = stage.getBoundingClientRect().top;
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollBy(0, after - before);          // 화면에 보이던 위치 그대로 유지
    html.style.scrollBehavior = prev;
  }

  // 로고 클릭으로 맨 위로 갈 때: 이 섹션을 지나왔다면 먼저 접어 두고 올라감
  window.__brandFinish = () => { if (!done && reachedEnd) finish(); };

  function update() {
    if (done) return;
    const goingUp = scrollY < lastY;
    lastY = scrollY;
    if (reachedEnd && goingUp) { finish(); return; }
    const rect = section.getBoundingClientRect();
    const stickyTop = parseFloat(getComputedStyle(stage).top);
    const scrollable = section.offsetHeight - stage.offsetHeight;
    const progress = Math.min(1, Math.max(0, (stickyTop - rect.top) / scrollable));
    const step = Math.min(STEPS - 1, Math.floor(progress * STEPS));
    if (rect.top < innerHeight * 0.7) section.classList.add('is-visible');   // 슬로건 첫 등장
    if (step === STEPS - 1) reachedEnd = true;
    if (step === current) return;
    current = step;
    section.dataset.step = step;
    scenes.forEach((s, i) => s.classList.toggle('is-active', i === STEP_SCENE[step]));
    values.classList.toggle('is-revealed', step === 2);
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

/* ===== Customer Support: 탭 =====
   ALL : 카테고리별 대표 글 4개 (처음 화면)
   그 외 탭 : 카드 4장이 모두 그 카테고리 글로 바뀜 */
(function () {
  const section = document.querySelector('.support');
  if (!section) return;
  const tabs = [...section.querySelectorAll('.support__tabs button')];
  const wrap = section.querySelector('.support__cards');
  const cards = [...wrap.querySelectorAll('.support__card')];

  // 탭별 글 목록 { label, title, period?, text, layout }
  const POSTS = {
    notice: [
      { title: '토리든 가품 피해 방지 안내', text: cards[0].querySelector('.support__card-text').innerHTML },
      { title: '연휴 기간 배송 및 고객센터 운영 안내', text: '연휴 기간에는 택배사 휴무로 출고 및 배송이 <br />평소보다 지연될 수 있습니다. <br />고객센터는 연휴 다음 영업일부터 순차적으로 <br />답변 드리니 양해 부탁드립니다.' },
      { title: '개인정보처리방침 개정 안내', text: '보다 안전한 개인정보 보호를 위해 <br />개인정보처리방침 일부 내용이 개정되었습니다. <br />변경된 항목은 공식몰 하단 개인정보처리방침에서 <br />확인하실 수 있습니다.' },
      { title: '공식몰 회원 등급 혜택 변경 안내', text: '회원 등급별 적립률과 쿠폰 혜택이 새롭게 바뀝니다. <br />등급은 최근 6개월 구매 금액을 기준으로 산정되며, <br />자세한 내용은 마이페이지에서 확인해 주세요.' },
    ],
    faq: [
      { title: '제 피부 타입에 어떤 제품이 맞을까요?', text: cards[1].querySelector('.support__card-text').innerHTML },
      { title: '주문 후 배송은 얼마나 걸리나요?', text: '결제 완료 후 평일 기준 1~3일 이내 출고되며, <br />출고 후 1~2일 정도 소요됩니다. <br />제주 및 도서산간 지역은 배송이 <br />조금 더 걸릴 수 있습니다.' },
      { title: '교환·반품은 어떻게 신청하나요?', text: '상품 수령 후 7일 이내 마이페이지 &gt; 주문내역에서 <br />교환·반품을 신청하실 수 있습니다. <br />개봉 및 사용한 제품은 교환·반품이 <br />어려울 수 있으니 참고해 주세요.' },
      { title: '적립금은 언제 사용할 수 있나요?', text: '구매 확정 후 적립금이 지급되며, <br />지급된 적립금은 다음 주문부터 바로 사용하실 수 있습니다. <br />적립금 유효기간은 지급일로부터 1년입니다.' },
    ],
    event: [
      { title: '같이 쓰면 딱 좋은<span aria-hidden="true">✨</span> 꿀 조합 SET', period: '이벤트 기간: 03.17 ~ 03.31', text: '기획 세트 할인특가, MD추천 꿀 조합 구성 <br />구매 금액별 사은품 증정' },
      { title: '신규 회원 첫 구매 10% 할인', period: '이벤트 기간: 상시 진행', text: '회원가입 즉시 첫 구매 쿠폰 발급 <br />전 제품 사용 가능 (일부 세트 제외)' },
      { title: '다이브인 포토 리뷰 이벤트', period: '이벤트 기간: 03.10 ~ 03.24', text: '포토 리뷰 작성 시 적립금 2,000원 지급 <br />베스트 리뷰 10분께 본품 증정' },
      { title: '셀메이징 신제품 런칭 기념 1+1', period: '이벤트 기간: 03.20 ~ 03.27', text: '셀메이징 립 에센스 1+1 한정 판매 <br />선착순 500명 한정 수량' },
    ],
    qna: [
      { title: '로그인 후 이용 가능합니다.', text: '로그인 후 이용 가능합니다.' },
      { title: '1:1 문의하기', text: '주문·배송·교환 등 궁금한 점을 남겨주시면 <br />영업일 기준 24시간 이내에 답변 드립니다.' },
      { title: '상품 문의하기', text: '제품 성분, 사용 방법, 피부 고민 등 <br />상품에 대해 무엇이든 물어보세요.' },
      { title: '고객센터 1600-3584', text: '평일 10:00 ~ 17:00 (점심 12:00 ~ 13:00) <br />주말 및 공휴일은 휴무입니다.' },
    ],
  };
  const LABEL = { notice: 'Notice', faq: 'FAQ', event: 'EVENT', qna: '1:1문의 / 상품문의' };
  const LAYOUT = { notice: 'default', faq: 'default', event: 'event', qna: 'short' };

  // ALL 화면은 처음 HTML 그대로 보관
  const original = cards.map((c) => ({ html: c.innerHTML, cat: c.dataset.cat, layout: c.dataset.layout }));

  function fill(card, cat, post) {
    card.dataset.cat = cat;
    card.dataset.layout = LAYOUT[cat];
    card.innerHTML =
      `<span class="support__label">${LABEL[cat]}</span>` +
      `<strong class="support__card-title">${post.title}</strong>` +
      (post.period ? `<span class="support__period">${post.period}</span>` : '') +
      `<p class="support__card-text">${post.text}</p>`;
  }

  let timer = null;
  tabs.forEach((tab) => tab.addEventListener('click', () => {
    if (tab.classList.contains('is-active')) return;
    const filter = tab.dataset.filter;
    tabs.forEach((t) => {
      t.classList.toggle('is-active', t === tab);
      t.setAttribute('aria-selected', t === tab);
    });
    clearTimeout(timer);
    wrap.classList.add('is-swapping');           // 내용 살짝 사라짐
    timer = setTimeout(() => {
      cards.forEach((card, i) => {
        if (filter === 'all') {
          card.innerHTML = original[i].html;
          card.dataset.cat = original[i].cat;
          card.dataset.layout = original[i].layout;
        } else {
          fill(card, filter, POSTS[filter][i]);
          if (i === 3) card.dataset.layout = 'short';   // 오른쪽 아래 카드는 아래가 잘려 있어 본문을 위로 붙임
        }
      });
      requestAnimationFrame(() => wrap.classList.remove('is-swapping'));   // 새 내용 떠오름
    }, 300);
  }));
})();

/* ===== 스크롤 등장: 화면에 15% 이상 들어오면 .is-visible ===== */
(function () {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
})();

/* ===== Header: 배너를 지나면 흰 배경으로 ===== */
(function () {
  const header = document.querySelector('.header');
  const banner = document.querySelector('.banner');
  if (!header || !banner) return;

  const onScroll = () => {
    const passed = window.scrollY > banner.offsetHeight - header.offsetHeight;
    header.classList.toggle('is-scrolled', passed);
    header.dataset.theme = passed ? 'dark' : (banner.dataset.theme || 'light');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ===== 링크 동작 =====
   - 상단바·푸터의 토리든 로고: 페이지 새로고침 (맨 위 첫 화면부터 다시 시작)
   - 그 외 아직 연결되지 않은 링크(#): 눌러도 제자리 */
(function () {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href="#"]');
    if (!a) return;
    e.preventDefault();
    a.blur();                         // 클릭 후 포커스가 남아 상단바가 호버 상태로 고정되지 않게
    if (a.matches('.header__logo, .footer__logo')) {
      history.scrollRestoration = 'manual';   // 새로고침 후 이전 스크롤 위치로 돌아가지 않게
      window.scrollTo(0, 0);
      location.reload();
    }
  });
})();

/* ===== 태블릿·모바일 메뉴 (1024px 이하) =====
   햄버거 버튼으로 전체 메뉴 열고 닫기 · ESC / 메뉴 선택 / 화면 커지면 닫힘 */
(function () {
  const header = document.querySelector('.header');
  const btn = document.querySelector('.header__menu');
  const nav = document.getElementById('gnb');
  if (!header || !btn || !nav) return;
  const mq = window.matchMedia('(max-width: 1024px)');

  function setOpen(open) {
    header.classList.toggle('is-menu-open', open);
    document.documentElement.classList.toggle('is-locked', open);   // 뒤 페이지 스크롤 잠금
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  }
  btn.addEventListener('click', () => setOpen(!header.classList.contains('is-menu-open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  header.querySelector('.header__logo')?.addEventListener('click', () => setOpen(false));   // 로고(맨 위로) 눌러도 메뉴 닫힘
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-menu-open')) { setOpen(false); btn.focus(); }
  });
  mq.addEventListener('change', () => { if (!mq.matches) setOpen(false); });
})();
