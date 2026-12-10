(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = (cb, opt) => new IntersectionObserver(es => es.forEach(cb), opt);

  /* hero H1: words rise */
  if (!reduce) $$('[data-words]').forEach(h => {
    let n = 0;
    const label = h.textContent.replace(/\s+/g, ' ').trim();
    const walk = node => [...node.childNodes].forEach(c => {
      if (c.nodeType !== 3 || !c.textContent.trim()) return;
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(t => {
        if (!t.trim()) return f.append(t);
        const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
        const i = document.createElement('i'); i.textContent = t; i.style.setProperty('--i', n++); w.append(i); f.append(w);
      });
      c.replaceWith(f);
    });
    walk(h); h.setAttribute('aria-label', label);
  });

  /* mobile menu */
  const mb = $('.menu-btn'), nav = $('#nav');
  const setMenu = o => { nav.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); mb.setAttribute('aria-label', o ? 'Fechar menu' : 'Abrir menu'); };
  mb.addEventListener('click', () => setMenu(mb.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* videos play only when visible */
  const vids = $$('video');
  if (reduce) vids.forEach(v => { v.removeAttribute('autoplay'); v.pause(); });
  else {
    const vio = io(e => { const v = e.target; if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: .25 });
    vids.forEach(v => { v.pause(); vio.observe(v); });
  }

  /* clones: one source of truth for the model sites (antes/depois, service cards) */
  $$('[data-clone]').forEach(t => { const s = $(t.dataset.clone); if (!s) return; const c = s.cloneNode(true); $$('img', c).forEach(i => { i.alt = ''; i.loading = 'lazy'; }); t.append(c); });

  /* desktop-layout miniatures: scale a 1280x800 page into its frame */
  const fit = s => s.style.setProperty('--k', s.clientWidth / 1280);
  const ro = new ResizeObserver(es => es.forEach(e => fit(e.target)));
  $$('.screen.scaled, .screen.fixh').forEach(s => { fit(s); ro.observe(s); });

  /* hero browser: cycles the models every 3s with the F5 wipe */
  const hs = $('#hero-screen');
  if (hs && !reduce) {
    const sw = $('.sweep', hs);
    $$('#track .mcard .ch.c1').forEach(m => {
      const l = document.createElement('div'); l.className = 'l';
      const c = m.cloneNode(true); $$('img', c).forEach(i => { i.alt = ''; });
      l.append(c); hs.insertBefore(l, sw);
    });
    const layers = $$('.l', hs); let k = 0, timer = null;
    const next = () => {
      sw.classList.remove('go'); void sw.offsetWidth; sw.classList.add('go');
      setTimeout(() => { layers[k].classList.remove('cur'); k = (k + 1) % layers.length; layers[k].classList.add('cur'); }, 250);
    };
    io(e => { clearInterval(timer); if (e.isIntersecting) timer = setInterval(next, 3000); }, { threshold: .2 }).observe(hs);
  }

  /* FAQ: close the others */
  $$('details').forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('details').forEach(o => { if (o !== d) o.open = false; }); }));

  /* models track keys follow the swipe (mobile) */
  const track = $('#track'), keys = $$('#pk .key'), light = n => keys.forEach((k, j) => k.classList.toggle('on', j <= n));
  track.addEventListener('scroll', () => { const c = $('.mcard', track); if (c) light(Math.round(track.scrollLeft / (c.offsetWidth + parseFloat(getComputedStyle(track).columnGap || 0)))); }, { passive: true });

  /* number keys jump to a model (tap fallback for the swipe; on desktop they scroll the pinned track) */
  keys.forEach((k, i) => k.addEventListener('click', () => {
    const card = $$('.mcard', track)[i];
    const st = window.ScrollTrigger && ScrollTrigger.getAll().find(s => s.pin === $('#mods-pin'));
    if (st) scrollTo({ top: st.start + (st.end - st.start) * i / 3, behavior: 'smooth' });
    else track.scrollTo({ left: card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2, behavior: 'smooth' });
  }));

  if (reduce || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    html.classList.add('static');
    $$('.st').forEach(s => s.classList.add('on'));
    keys.forEach(k => k.classList.add('on'));
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const hd = () => parseFloat(getComputedStyle(html).getPropertyValue('--hd')) || 64;
  /* play a looping timeline only while its section is on screen */
  const whileVisible = (el, tl, th = .35) => io(e => e.isIntersecting ? tl.play() : tl.pause(), { threshold: th }).observe(el);

  const feat = $('#feat'), fsIn = $('#fs .inner'), obj = $('.fs-obj'), s1 = $('.s1', obj), s3 = $('.s3', obj), ann = $('.fs-ann');
  const ad = $('#antes-depois'), demo = $('#ad-demo');
  const setP = p => { demo.style.setProperty('--p', p.toFixed(4)); ad.classList.toggle('after', p > .5); };

  const mm = gsap.matchMedia();
  mm.add({ mobile: '(max-width: 899px)', desktop: '(min-width: 900px)' }, ctx => {
    const mobile = ctx.conditions.mobile;
    const P = mobile
      ? { a: { left: '66%', top: '80%', scale: .95, rotation: 12 }, b: { left: '68%', top: '57%', scale: .72, rotation: 0 } }
      : { a: { left: '74%', top: '52%', scale: 1.25, rotation: 12 }, b: { left: '50%', top: '60%', scale: 1.05, rotation: 0 } };
    gsap.set(obj, { xPercent: -50, yPercent: -50, ...P.a });

    if (mobile) {
      /* ---- MOBILE: everything animates by itself when it comes into view ---- */
      /* reveal blocks once */
      $$('.sc, .pr-in > *, .mods-intro, .ph, .ig, .mo-cta, .faq-in > *, .cta-in > div').forEach(el => gsap.from(el, { y: 28, opacity: 0, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));

      /* antes/depois: the F5 wipe plays back and forth */
      const adt = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.2, yoyo: true, delay: .4 });
      const o = { p: 0 }; adt.to(o, { p: 1, duration: 2.2, ease: 'power2.inOut', onUpdate: () => setP(o.p) });
      whileVisible(ad, adt);

      /* Brasa 47: chapter 1 -> anatomy -> back, on a loop */
      const ft = gsap.timeline({ paused: true, repeat: -1, defaults: { ease: 'power2.inOut' } });
      ft.to({}, { duration: 1.8 })
        .to(fsIn, { yPercent: -50, duration: 1 }).to(obj, { ...P.b, duration: 1 }, '<')
        .to(s1, { yPercent: -26, duration: .6 }).to(s3, { yPercent: 26, duration: .6 }, '<')
        .to(ann, { autoAlpha: 1, duration: .3 }, '-=.2')
        .to({}, { duration: 3.2 })
        .to(ann, { autoAlpha: 0, duration: .25 }).to([s1, s3], { yPercent: 0, duration: .4 })
        .to(fsIn, { yPercent: 0, duration: 1 }).to(obj, { ...P.a, duration: 1 }, '<');
      whileVisible(feat, ft);

      /* models: each card's page scrolls itself while visible; the carousel advances by itself until touched */
      $$('.mcard').forEach(c => whileVisible(c, gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.4, yoyo: true, delay: .8 }).to($('.inner', c), { yPercent: -50, duration: 2.6, ease: 'power1.inOut' }), .6));
      let auto = null, touched = false;
      const stop = () => { touched = true; clearInterval(auto); };
      ['touchstart', 'pointerdown', 'wheel'].forEach(ev => track.addEventListener(ev, stop, { passive: true }));
      keys.forEach(k => k.addEventListener('click', stop));
      io(e => { clearInterval(auto); if (e.isIntersecting && !touched) auto = setInterval(() => {
        const c = $('.mcard', track), step = c.offsetWidth + parseFloat(getComputedStyle(track).columnGap || 0);
        track.scrollTo({ left: track.scrollLeft + step > track.scrollWidth - track.clientWidth - 4 ? 0 : track.scrollLeft + step, behavior: 'smooth' });
      }, 5200); }, { threshold: .5 }).observe(track);

      /* how it works: keys light up one by one */
      const sts = $$('.st'), fill = $('#line i'), line = $('#line'), ks = sts.map(s => $('.key', s)), sw = $('#steps-w');
      const place = () => { const r = sw.getBoundingClientRect(), a = ks[0].getBoundingClientRect(), b = ks[4].getBoundingClientRect();
        Object.assign(line.style, { left: a.left - r.left + a.width / 2 - 1.5 + 'px', top: a.top - r.top + a.height / 2 + 'px', height: b.top - a.top + 'px', width: '3px' }); };
      place(); addEventListener('resize', place);
      gsap.set(fill, { transformOrigin: '50% 0', scaleY: 0 });
      const stl = gsap.timeline({ scrollTrigger: { trigger: sw, start: 'top 70%', once: true } });
      stl.to(fill, { scaleY: 1, duration: 2.4, ease: 'none' }, 0);
      sts.forEach((s, i) => stl.call(() => s.classList.add('on'), null, i * .6));
    } else {
      /* ---- DESKTOP: scroll-driven (mouse/trackpad) ---- */
      gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: .6 } })
        .to('.hero-txt', { y: -90, opacity: 0, ease: 'none' }, 0)
        .to('.par-b', { y: -50, ease: 'none' }, 0)
        .to('.par-p', { y: -200, rotation: 7, ease: 'none' }, 0)
        .to('.hero .fivo', { y: -110, ease: 'none' }, 0);

      const cards = $$('.sc');
      cards.forEach((c, i) => {
        if (i === cards.length - 1) return;
        gsap.timeline({ scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: () => 'top ' + (hd() + 20), scrub: true } })
          .to(c, { scale: .94, ease: 'none' }, 0).to($('.sc-dim', c), { opacity: .5, ease: 'none' }, 0);
      });

      ScrollTrigger.create({ trigger: ad, start: 'top top', end: '+=140%', pin: true, anticipatePin: 1, scrub: true,
        onUpdate: s => setP(gsap.utils.clamp(0, 1, (s.progress - .1) / .75)) });

      const ft = gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: { trigger: feat, start: 'top top', end: '+=170%', pin: '.feat-pin', scrub: .6, anticipatePin: 1, invalidateOnRefresh: true } });
      ft.to(fsIn, { yPercent: -50, duration: 1 }, .3)
        .to(obj, { ...P.b, duration: 1 }, .3)
        .to(s1, { yPercent: -26, duration: .6 }, 1)
        .to(s3, { yPercent: 26, duration: .6 }, 1)
        .to(ann, { autoAlpha: 1, duration: .25 }, 1.15)
        .to({}, { duration: .6 });

      const mods = $('#mods-pin'), done = {};
      mods.closest('.mods').classList.add('pinned');
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      gsap.to(track, { x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: mods, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: true, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: s => { const i = Math.round(s.progress * 3); light(i);
            if (!done[i]) { done[i] = 1; gsap.to($$('.mcard')[i].querySelector('.inner'), { yPercent: -50, duration: 3.4, ease: 'power1.inOut', delay: .3 }); } } } });

      const mo = $('#motion'), p1 = $('.p1', mo), p2 = $('.p2', mo), i1 = $('.i1', mo), i2 = $('.i2', mo), cta = $('.mo-cta', mo);
      const off = el => { let x = 0, y = 0; for (let n = el; n && n !== mo; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return { x, y }; };
      const geo = () => { const a = off(p1), w = p1.offsetWidth, h = p1.offsetHeight, s = Math.min(.8 * innerHeight / h, .84 * innerWidth / w);
        return { dx: innerWidth / 2 - (a.x + w / 2), dy: innerHeight / 2 - (a.y + h / 2) + hd() / 2, s }; };
      gsap.timeline({ scrollTrigger: { trigger: mo, start: 'top top', end: '+=230%', pin: true, scrub: .5, anticipatePin: 1, invalidateOnRefresh: true } })
        .fromTo(p1, { x: () => geo().dx, y: () => geo().dy, scale: .45, zIndex: 9 }, { x: () => geo().dx, y: () => geo().dy, scale: () => geo().s, duration: .45, ease: 'power1.out' }, 0)
        .to(p1, { x: 0, y: 0, scale: 1, duration: .3, ease: 'power2.inOut' }, .6)
        .fromTo(p2, { x: () => innerWidth * .8, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .28, ease: 'power2.out' }, .68)
        .fromTo(i1, { x: () => -innerWidth * .8, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .28, ease: 'power2.out' }, .74)
        .fromTo(i2, { x: () => innerWidth * .8, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .28, ease: 'power2.out' }, .78)
        .fromTo(cta, { autoAlpha: 0 }, { autoAlpha: 1, duration: .2 }, .8)
        .to({}, { duration: .12 });

      const sw = $('#steps-w'), line = $('#line'), fill = $('i', line), sts = $$('.st'), ks = sts.map(s => $('.key', s));
      const place = () => { const r = sw.getBoundingClientRect(), a = ks[0].getBoundingClientRect(), b = ks[4].getBoundingClientRect();
        Object.assign(line.style, { left: a.left - r.left + a.width / 2 + 'px', top: a.top - r.top + a.height / 2 - 1.5 + 'px', width: b.left - a.left + 'px', height: '3px' });
        gsap.set(fill, { transformOrigin: '0 50%' }); };
      place(); ScrollTrigger.addEventListener('refreshInit', place);
      gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: sw, start: 'top 75%', end: 'bottom 35%', scrub: true,
        onUpdate: s => sts.forEach((el, i) => el.classList.toggle('on', s.progress >= i / 4 - .001 && s.progress > 0)) } });
    }

    /* final CTA: Fivo jumps in (both) */
    gsap.set('#cta-fivo', { transformOrigin: '50% 100%' });
    gsap.timeline({ scrollTrigger: { trigger: '#contato', start: 'top 60%', toggleActions: 'play none none none' } })
      .fromTo('#cta-fivo', { yPercent: 115 }, { yPercent: -10, duration: .5, ease: 'power2.out' })
      .to('#cta-fivo', { yPercent: 0, scaleY: .84, scaleX: 1.1, duration: .12, ease: 'power1.in' })
      .to('#cta-fivo', { scaleY: 1, scaleX: 1, duration: .5, ease: 'elastic.out(1,.45)' });
  });

  addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
