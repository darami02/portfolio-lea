{
  const header = document.getElementById('header');
  const menuBtn = header.querySelector('.menu-btn');
  const mobileNav = document.getElementById('gnb-mobile');

  // 모바일 메뉴 열기/닫기
  const setMenu = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    mobileNav.toggleAttribute('inert', !open);          // 닫혀 있을 때는 탭 이동·읽기 제외
    mobileNav.setAttribute('aria-hidden', String(!open));
    header.classList.toggle('is-open', open);
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));

  // 메뉴 항목을 누르거나, 메뉴 밖을 누르거나, Esc를 누르면 닫기
  mobileNav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', (e) => {
    if (header.classList.contains('is-open') && !header.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
  });

  // 화면이 넓어지면 모바일 메뉴 닫기
  window.matchMedia('(min-width: 1025px)').addEventListener('change', (e) => {
    if (e.matches) {
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', '메뉴 열기');
      mobileNav.setAttribute('inert', '');
      mobileNav.setAttribute('aria-hidden', 'true');
      header.classList.remove('is-open');
    }
  });
}

/* ================= Define Your Style ================= */
{
  // 상품 데이터 — 사뿐 공식몰 기준 (하객룩은 시안 상품)
  const P = {
    // 하객룩
    daphne:  { name: '다프니 메리제인 슬링백 플랫슈즈 (3cm)', img: 'style-01.jpg', price: 59900 },
    alicia:  { name: '앨리시 리본 플랫슈즈 (1cm)',           img: 'style-02.jpg', price: 43270, was: 50900, rate: 15 },
    arins:   { name: '아린스 베이직 슬링백 (1 / 5cm)',        img: 'style-03.jpg', price: 57900 },
    selini:  { name: '셀리니 리본 펌프스힐 (5 / 7cm)',        img: 'style-04.jpg', price: 59900 },
    irobe:   { name: '이로베 스퀘어 슬링백힐 (5cm)',          img: 'style-05.jpg', price: 59900 },
    kaela:   { name: '카엘라 메리제인 플랫슈즈 (3cm)',        img: 'style-08.jpg', price: 57900 },
    // 데일리룩
    rosena:  { name: '로제나 라운드 플랫슈즈 (1cm)',           img: 'daily-01.jpg', price: 59900 },
    nivre:   { name: '니브레 메리제인 플랫슈즈 (1cm)',         img: 'daily-02.jpg', price: 52900 },
    leonard: { name: '레너드 라운드 셔링 로퍼 (2.5cm)',        img: 'daily-03.jpg', price: 69900 },
    della:   { name: '드엘라 스퀘어 플랫슈즈 (2cm)',           img: 'daily-04.jpg', price: 62900 },
    denrobe: { name: '덴로브 스퀘어 로퍼 (3cm)',               img: 'daily-05.jpg', price: 57900 },
    joyce:   { name: '조이스 투웨이 스트랩 샌들 (1.5cm)',      img: 'daily-06.jpg', price: 34930, was: 49900, rate: 30 },
    kerison: { name: '케리슨 라운드 페니로퍼 (2cm)',           img: 'daily-07.jpg', price: 59900 },
    serni:   { name: '세르니 리본 슬링백 플랫슈즈 (2cm)',      img: 'daily-08.jpg', price: 44720, was: 55900, rate: 20 },
    // 데이트룩
    reneline:{ name: '르네린 메쉬 리본 샌들 뮬 (5cm)',         img: 'date-01.jpg', price: 34930, was: 49900, rate: 30 },
    kaylin:  { name: '케일린 스트랩 샌들힐 (5 / 7cm)',         img: 'date-02.jpg', price: 37030, was: 52900, rate: 30 },
    belua:   { name: '벨루아 리본 슬링백 플랫슈즈 (3cm)',      img: 'date-03.jpg', price: 47520, was: 55900, rate: 15 },
    lemar:   { name: '레마르 리본 슬링백 플랫슈즈 (3cm)',      img: 'date-04.jpg', price: 50320, was: 62900, rate: 20 },
    cloan:   { name: '클로안 리본 샌들 뮬 (5cm)',              img: 'date-05.jpg', price: 29940, was: 49900, rate: 40 },
    sage:    { name: '세이지 메리제인 펌프스힐 (6.5cm)',       img: 'date-06.jpg', price: 59900 },
    twilly:  { name: '트윌리 스틸레토 슬링백힐 (5 / 7 / 9cm)', img: 'date-07.jpg', price: 59900 },
    letive:  { name: '레티브 에나멜 리본 펌프스힐 (4cm)',      img: 'date-08.jpg', price: 62900 },
    // 여행룩
    kimer:   { name: '키메르 스트랩 플랫샌들 (2cm)',           img: 'travel-01.jpg', price: 39920, was: 49900, rate: 20 },
    brenche: { name: '브렌체 스퀘어 스트랩 샌들 (1.5cm)',      img: 'travel-02.jpg', price: 24950, was: 49900, rate: 50 },
    raelin:  { name: '라엘린 라운드 스트랩 샌들 (2cm)',        img: 'travel-03.jpg', price: 33530, was: 47900, rate: 30 },
    marian:  { name: '마리안 스퀘어 플랫폼 샌들 (3cm)',        img: 'travel-04.jpg', price: 39130, was: 55900, rate: 30 },
    jardin:  { name: '자르딘 메쉬 플랫 샌들 (1cm)',            img: 'travel-05.jpg', price: 34930, was: 49900, rate: 30 },
    montana: { name: '몬타나 메리제인 플랫슈즈 (2.5cm)',       img: 'travel-06.jpg', price: 55900 },
    daelin:  { name: '다엘린 스퀘어 쪼리 샌들 (1.5cm)',        img: 'travel-07.jpg', price: 38430, was: 54900, rate: 30 },
    evorin:  { name: '에보린 메쉬 스트랩 샌들 (2.5cm)',        img: 'travel-08.jpg', price: 38430, was: 54900, rate: 30 },
    // 출근룩
    morian:  { name: '모리안 스퀘어 펌프스힐 (4cm)',           img: 'look-office-01.jpg', price: 59900 },
    irena:   { name: '이레나 투톤 스퀘어 슬링백힐 (5 / 7cm)',  img: 'look-office-02.jpg', price: 59900 },
    lessie:  { name: '르시에 버클 스트랩 슬링백힐 (5cm)',      img: 'look-office-03.jpg', price: 47920, was: 59900, rate: 20 },
    movina:  { name: '모비나 스퀘어 슬링백힐 (4 / 6cm)',       img: 'look-office-05.jpg', price: 47920, was: 59900, rate: 20 },
    freya:   { name: '프레아 스틸레토 슬링백힐 (5 / 7cm)',     img: 'look-office-06.jpg', price: 47920, was: 59900, rate: 20 },
    beiren:  { name: '베이렌 에나멜 슬링백힐 (5 / 7cm)',       img: 'look-office-07.jpg', price: 47920, was: 59900, rate: 20 },
    elenne:  { name: '엘렌느 스퀘어 스트랩 샌들힐 (5cm)',      img: 'look-office-08.jpg', price: 37030, was: 52900, rate: 30 },
  };
  // 탭별 배치: 아이보리 → 브라운 → 블랙 → 베이지 순으로 색이 번갈아 보이도록
  const LOOKS = {
    guest:  ['daphne', 'alicia', 'arins', 'selini', 'irobe', 'lemar', 'sage', 'kaela'],
    daily:  ['rosena', 'nivre', 'leonard', 'della', 'serni', 'denrobe', 'joyce', 'kerison'],
    date:   ['reneline', 'kaylin', 'cloan', 'lemar', 'belua', 'sage', 'letive', 'twilly'],
    travel: ['kimer', 'brenche', 'evorin', 'marian', 'daelin', 'raelin', 'montana', 'jardin'],
    office: ['freya', 'morian', 'irobe', 'irena', 'beiren', 'lessie', 'movina', 'elenne'],
  };

  const won = (n) => n.toLocaleString('ko-KR') + '원';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const card = (p) => `
    <li class="product-card">
      <a href="#">
        <span class="product-card__thumb">
          <img src="images/products/${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" draggable="false"${p.fit ? ` style="object-fit:${esc(p.fit)};object-position:left center"` : ''} />
        </span>
        <span class="product-card__name" title="${esc(p.name)}">${esc(p.name)}</span>
        <span class="price">
          ${p.rate ? `<span class="price__rate">${p.rate}%</span>` : ''}
          <span class="price__now">${won(p.price)}</span>
          ${p.was ? `<span class="price__was"><span class="sr-only">정가 </span>${won(p.was)}</span>` : ''}
        </span>
      </a>
    </li>`;

  const track = document.getElementById('style-track');
  const slider = track.parentElement;
  const bar = document.getElementById('style-progress');
  const tabs = document.querySelectorAll('.style__tab');

  const render = (look) => {
    track.innerHTML = LOOKS[look].map((k) => card(P[k])).join('');
    slider.scrollLeft = 0;
    updateProgress();
  };

  // 프로그래스 바: 보이는 비율만큼 길이, 스크롤 위치만큼 이동
  const updateProgress = () => {
    const max = slider.scrollWidth - slider.clientWidth;
    const w = 1 / Math.max(track.children.length, 1);   // 카드 1장 분량 길이
    bar.style.width = (w * 100) + '%';
    const t = max > 0 ? slider.scrollLeft / max : 0;
    bar.style.transform = `translateX(${(t * (1 - w) / w) * 100}%)`;
  };
  slider.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);

  // 탭 전환 (← → 키 이동 지원)
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      render(tab.dataset.look);
    });
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus(); next.click();
    });
  });

  // 마우스 드래그로 넘기기
  let startX = 0, startLeft = 0, moved = false, down = false;
  slider.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    down = true; moved = false; startX = e.clientX; startLeft = slider.scrollLeft;
  });
  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 5) { moved = true; slider.classList.add('is-dragging'); }
    if (moved) slider.scrollLeft = startLeft - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    if (moved) {
      slider.classList.remove('is-dragging');
      // 가장 가까운 카드로 맞춤
      const cardW = track.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap);
      slider.scrollTo({ left: Math.round(slider.scrollLeft / cardW) * cardW, behavior: 'smooth' });
    }
  });

  render('guest');
}

/* ================= 빈 링크(#) 클릭 시 맨 위로 튀지 않게 =================
   실제 주소가 정해지기 전까지 href="#"인 링크는 클릭해도 이동하지 않음.
   (상단·하단 로고는 index.html로 연결되어 있어 그대로 동작) */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href="#"]');
  if (a) e.preventDefault();
});

/* ================= 로고 클릭 → 새로고침 =================
   상단바·푸터 로고 모두 페이지를 새로 불러와 맨 위 첫 화면에서 시작.
   (미리보기·일부 환경에서 새로고침 후 스크롤 위치가 남는 문제를 막기 위해 위치 복원을 끔) */
document.querySelectorAll('.logo a, .footer__logo').forEach((logo) => {
  logo.addEventListener('click', (e) => {
    e.preventDefault();
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    location.reload();
  });
});

/* ================= Scroll Reveal ================= */
{
  const root = document.documentElement;
  if (root.classList.contains('js-reveal')) {
    const SEL = [
      '.main-banner__copy',
      '.style__head', '.style__slider',
      '.new .sec-head', '.new__feature', '.new__grid > li',
      '.best .sec-head', '.best__list > li',
      '.promo__text',
      '.concept__intro', '.concept__list > li',
      '.review__head', '.review__list > li', '.review__visual',
      '.brand__content',
      '.insta__title', '.insta__tags', '.insta__list > li',
      '.store__content',
    ].join(',');
    const targets = document.querySelectorAll(SEL);

    // 목록 안의 카드는 순서대로 0.08초씩 늦게 (최대 4칸)
    targets.forEach((el) => {
      if (el.tagName === 'LI') {
        const i = [...el.parentElement.children].indexOf(el);
        el.style.setProperty('--reveal-delay', `${Math.min(i, 4) * 0.08}s`);
      }
    });

    // 카드 목록은 목록 단위로 감지 — 모바일 가로 스크롤에서 화면 밖 카드가 숨은 채 남지 않도록
    const observed = new Set();
    targets.forEach((el) => observed.add(el.tagName === 'LI' ? el.parentElement : el));

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        if (el.matches('ul, ol')) {
          [...el.children].forEach((li) => li.classList.add('is-revealed'));
        } else {
          el.classList.add('is-revealed');
        }
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    observed.forEach((el) => io.observe(el));

    // 빠르게 스크롤해 화면을 건너뛴 요소도 지나가면 바로 보이도록 보완
    const reveal = (el) => {
      if (el.matches('ul, ol')) [...el.children].forEach((li) => li.classList.add('is-revealed'));
      else el.classList.add('is-revealed');
      io.unobserve(el);
      observed.delete(el);
    };
    let ticking = false;
    addEventListener('scroll', () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        observed.forEach((el) => { if (el.getBoundingClientRect().top < innerHeight * 0.92) reveal(el); });
      });
    }, { passive: true });
  }
}

/* ================= 가로 스크롤 목록: 마우스로도 끌어서 넘기기 =================
   좁은 화면에서 카테고리·SOFT OFFICE 상품은 옆으로 넘겨 보는 목록이 되는데,
   터치는 기본으로 되지만 마우스는 끌 수 없어서 드래그와 세로 휠을 가로 이동으로 연결 */
{
  document.querySelectorAll('.category__list, .concept__list').forEach((list) => {
    const scrollable = () => list.scrollWidth > list.clientWidth + 1;
    let down = false, moved = false, startX = 0, startLeft = 0;

    list.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !scrollable()) return;
      down = true; moved = false; startX = e.clientX; startLeft = list.scrollLeft;
      list.classList.add('is-grabbing');
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      list.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      list.classList.remove('is-grabbing');
    });
    // 끌어서 넘긴 직후의 클릭은 링크 이동으로 처리하지 않음
    list.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    list.addEventListener('dragstart', (e) => e.preventDefault());

    // 마우스 휠(세로)을 가로 이동으로 — 목록 끝에 닿으면 페이지 스크롤로 넘김
    list.addEventListener('wheel', (e) => {
      if (!scrollable() || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const max = list.scrollWidth - list.clientWidth;
      const next = list.scrollLeft + e.deltaY;
      if ((e.deltaY < 0 && list.scrollLeft <= 0) || (e.deltaY > 0 && list.scrollLeft >= max - 1)) return;
      e.preventDefault();
      list.scrollLeft = Math.max(0, Math.min(max, next));
    }, { passive: false });
  });
}
