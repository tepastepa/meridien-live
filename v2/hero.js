// Первый экран. Перенесён с сайта Méridien Reporting: сцена, сжатие устройства, затемнение (hero/hero.js),
// свет по кромке корпуса (concepts/hero/v2.js). Своё здесь только одно: шаги Before, During, After листает прокрутка.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover) and (pointer: fine)').matches

  /* ── свет кромки под курсором ── */
  const edgeHover = (el, host = el, r = 180) => {
    if (!el || RM || !fine) return
    const g = document.createElement('i')
    g.className = 'eh-glo'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = '<i class="eh-ring"><i class="eh-spot"></i></i>'
    el.append(g)
    const ring = g.firstChild, spot = ring.firstChild
    let mx = -1e4, my = -1e4, raf = 0, lit = false
    const draw = () => {
      raf = 0
      const b = el.getBoundingClientRect(), x = mx - b.left, y = my - b.top
      const a = Math.max(0, 1 - Math.hypot(Math.max(0, -x, x - b.width), Math.max(0, -y, y - b.height)) / r)
      if (!a && !lit) return
      lit = a > 0; spot.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; ring.style.opacity = a.toFixed(3)
    }
    const kick = () => { raf ||= requestAnimationFrame(draw) }
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX; my = e.clientY; kick() } }, {passive: true})
    addEventListener('scroll', kick, {passive: true})
    document.documentElement.addEventListener('pointerleave', () => { mx = my = -1e4; kick() })
  }
  window.F8 = {RM, $, $$, clamp, edgeHover}

  // scenes: {open, play, hold, fit} — сцены продукта из live.js
  window.HERO = {mount(scenes) {
    const sec = $('#top'), hd = $('#hd'), root = document.documentElement
    const MODE = RM || innerHeight < 560 && innerWidth >= 600 ? 'flat' : innerWidth >= 900 ? 'desk' : 'ph'
    root.classList.add('m-' + MODE)
    for (const q of ['(min-width: 600px)', '(min-width: 900px)', '(min-height: 560px)']) matchMedia(q).addEventListener('change', () => innerWidth >= 600 && location.reload())
    const pin = $('.hr-cv', sec), st = $('.hr-st', sec), grp = $('.hr-grp', sec), lap = $('.hr-lap', sec), lapIn = $('.hr-lap-in', sec), scr = $('.hr-scr', sec)
    const copy = $('.hr-copy', sec), head = $('.hr-head', sec), tabsEl = $('.hr-tabs', head), tabs = $$('button', tabsEl)
    const frames = $$('iframe', scr), ttl = $('.hr-ttl', head), titles = $$('.hr-h2', head), glow = $('.c2-glow', sec)
    const fly = $('.fly', sec), ph = MODE === 'ph', flat = MODE === 'flat'
    // Прокрутка: 0 — первый экран, дальше пролетает строка про три часа, 2 — шаг Before. Дальше у каждой сцены свой отрезок, между ними пауза.
    // С отметки TRIO рядом с отчётом в браузере встают тот же отчёт в PDF и на телефоне, как на Reporting.
    const N = 8.95, RUN = [[1.95, 3.2], [4.05, 6.6], [6.6, 7.15]], SHUT = [3.4, 4.05], TURN = [4.05, 6.6], END = [3.3, 5.8, 7.25], TRIO = 7.35, LIFT = 188
    if (MODE !== 'desk') { pin.className = 'hr-pin'; sec.classList.replace('is-dk', 'is-flow'); if (ph) sec.classList.add('is-ph') }
    root.classList.remove('pre')

    /* ── шаг: заголовок, вкладка, экран ── */
    let act = -1, armed = false
    const setAct = i => {
      if (i === act) return
      const was = act; act = i
      tabs.forEach((b, j) => b.setAttribute('aria-pressed', j === i))
      titles.forEach((h, j) => {
        const b = $('b', h), on = j === i
        h.setAttribute('aria-hidden', !on)
        if (RM || was < 0) return gsap.set(b, {yPercent: on ? 0 : 115})
        if (on) gsap.fromTo(b, {yPercent: i > was ? 115 : -115}, {yPercent: 0, duration: .7, delay: .08, ease: 'power3.out', overwrite: true})
        else if (j === was) gsap.to(b, {yPercent: i > was ? -115 : 115, duration: .4, ease: 'power2.in', overwrite: true})
        else gsap.set(b, {yPercent: 115, overwrite: true})
      })
      sec.classList.toggle('is-after', i === 2)
      frames.forEach((f, j) => {
        // Окно переходит из экрана в экран: последний кадр одного равен первому кадру следующего.
        if (RM || flat || was < 0 || Math.abs(i - was) === 1) gsap.set(f, {autoAlpha: j === i ? 1 : 0, overwrite: true})
        else if (j === i) gsap.to(f, {autoAlpha: 1, duration: .35, delay: .1, ease: 'power2.out', overwrite: true})
        else gsap.to(f, {autoAlpha: 0, duration: .25, delay: .1, overwrite: true})
        if (flat && j !== i) scenes.hold(f)
      })
      if (armed) scenes.play(frames[i])
    }

    if (flat) {
      grp.after(ttl)
      $('.hr-bg', sec).style.height = copy.offsetTop + copy.offsetHeight + 'px'
      frames.forEach(scenes.fit)
      setAct(0); tabs.forEach((b, i) => { b.onclick = () => { armed ||= i !== act; setAct(i) } })
      addEventListener('resize', () => frames.forEach(scenes.fit))
      window.__hr = {}
      const dk = () => { const past = scrollY > copy.offsetHeight * .7; hd.classList.toggle('dk', past); sec.dispatchEvent(new CustomEvent('stage', {detail: +past})) }
      addEventListener('scroll', dk, {passive: true})
      new IntersectionObserver((es, ob) => { if (es.at(-1).isIntersecting) { ob.disconnect(); if (armed) return; armed = true; scenes.play(frames[act]) } }, {threshold: .25}).observe(lap)
      return {why: () => scrollTo({top: fly.getBoundingClientRect().top + scrollY - 104, behavior: RM ? 'instant' : 'smooth'}), go: i => { setAct(i); scrollTo({top: head.getBoundingClientRect().top + scrollY - 100, behavior: RM ? 'instant' : 'smooth'}) }}
    }

    /* ── PDF, сайт и телефон ── */
    const pad = DEV.ipad(), dev = DEV.hand(), report = frames[2]
    // На телефоне экран шага узкий, поэтому в ноутбук ставим тот же отчёт в ширину компьютера.
    let web = null, wide = null
    if (ph) { web = document.createElement('div'); web.className = 'hr-web'; wide = document.createElement('iframe'); wide.src = report.dataset.src; wide.title = ''; wide.tabIndex = -1; wide.setAttribute('aria-hidden', 'true'); web.append(wide); scr.append(web) }
    grp.insertBefore(pad, lap); grp.append(dev.el)
    const more = $('.hr-more', sec)
    const fitWide = () => { const k = scr.clientWidth / 900; Object.assign(wide.style, {width: '900px', height: Math.ceil(scr.clientHeight / k) + 'px', transform: `scale(${k})`}) }

    /* ── кадр ── */
    const G = {}, FT = {x: 0, y: 0, k: 1, dy: 0, x1: 0, y1: 0, k1: 1, mv: false}, CV = {d: 1}
    const place = () => {
      const d = CV.d, k = FT.k1 + (FT.k - FT.k1) * d
      st.style.transform = `translate(${(FT.x1 + (FT.x - FT.x1) * d).toFixed(1)}px, ${(FT.y1 + (FT.y + FT.dy - FT.y1) * d).toFixed(1)}px) scale(${k.toFixed(5)})`
    }
    const fitDesk = () => {
      const vw = pin.clientWidth, vh = pin.clientHeight, k = Math.min(vw / 1440, vh / 900), hb = hd.offsetTop + hd.offsetHeight, KT = head.offsetTop, KG = 24, INK = 16
      const gTop = KT + tabsEl.offsetHeight + 24, tTop = 900 - 68 - ttl.offsetHeight // вкладки, экран, под ним заголовок и ссылка
      ttl.style.top = tTop - KT + 'px'; $('.hr-more', sec).style.top = tTop + ttl.offsetHeight + 8 + 'px'
      G.s = Math.min(1.16, (tTop - 28 - gTop) / 461); G.y = gTop - 398; G.s3 = Math.min(1, (tTop - 60 - gTop) / 461); G.y3 = G.y + Math.max(0, tTop - 60 - gTop - 461 * G.s3) * .5;
      FT.x = (vw - 1440 * k) / 2; FT.y = Math.max(0, vh - 900 * k) * .35; FT.k = k
      FT.dy = Math.max(0, Math.ceil(hb + 36 - (FT.y + k * (copy.offsetTop + INK))))
      let k1 = k, y1 = Math.max(0, vh - 900 * k) * .5
      if (y1 + k * KT < hb + KG) { k1 = Math.min(k, (vh - hb - KG) / (900 - KT)); y1 = Math.max(Math.max(0, vh - 900 * k1) * .5, hb + KG - KT * k1) }
      FT.k1 = k1; FT.y1 = y1; FT.x1 = (vw - 1440 * k1) / 2; FT.mv = k1 !== k || y1 !== FT.y; grp.style.setProperty('--hr-k', k1.toFixed(4))
      place()
    }
    const fitPhone = () => {
      const vw = pin.clientWidth, SV = $('.hr-svh', sec).offsetHeight, wide = vw >= 600, top0 = 90, dock = 14 + 56 + 14
      const hH = ttl.offsetHeight, tH = tabsEl.offsetHeight, dTop = top0 + tH + 16
      const dw = wide ? Math.min(vw - 96, 640) : vw - 32, room = SV - dock - 14 - hH - 18 - dTop, dh = Math.min(room, wide ? dw / 1.35 : 580), shift = Math.round((room - dh) * .4)
      head.style.top = top0 + shift + 'px'; ttl.style.top = tH + 16 + dh + 18 + 'px'
      Object.assign(lap.style, {width: dw + 'px', left: (vw - dw) / 2 + 'px', top: dTop + shift + 'px'})
      scr.style.height = dh - 16 + 'px'
      G.y = Math.max(copy.offsetTop + copy.offsetHeight + 32, SV * .51) - dTop - shift
      // На телефоне три устройства стоят стопкой: PDF выглядывает сверху, ноутбук во всю ширину, рука с телефоном справа снизу.
      const free = room - shift, w3 = Math.min(dw, free * .72), u = w3 / 358, left = (vw - w3) / 2, T = dTop + shift + Math.max(0, free - 500 * u) / 2, kp = .55 * u, kh = .62 * u
      Object.assign(G, {dw, sh: dh - 16, w3, h3: w3 * 461 / 720 - 16, l0: (vw - dw) / 2, l3: left, y3: T + 116 * u - dTop - shift, kp, kh, px: left, py: T, hx: left + w3 - 295 * u, hy: T + 170 * u})
      $('.hr-more', sec).style.top = T + 116 * u + G.h3 + 16 + 18 + 'px'
    }
    let redraw = null
    const fit = () => { ph ? fitPhone() : fitDesk(); frames.forEach(scenes.fit); redraw?.() }
    fit()

    /* ── прокрутка: из-за ноутбука вылетает строка про три часа, экран уменьшается как на Reporting, дальше шаги на нём же ── */
    let trig
    // На последнем шаге отчёт листается вниз на ноутбуке и на телефоне, вперёд и назад за прокруткой.
    const turn = gsap.parseEase('power1.inOut')
    const trio = p => {
      const k = turn(clamp((p - TRIO - .55) / .95)), page = (wide || report).contentDocument?.querySelector('.web-p')
      if (page) page.scrollTop = k * (page.scrollHeight - page.clientHeight)
      dev.page.style.transform = `translateY(${(-k * Math.max(0, dev.page.offsetHeight - 844)).toFixed(1)}px)`
    }
    // Ассистент сначала открывается и ждёт, потом его закрывают и начинается звонок.
    const share = (p, [a, b]) => clamp((p - a) / (b - a)), part = (p, run, f, i) => { if (i) return share(p, run); const r = f.tl ? scenes.rest(f) : 1; return share(p, run) * r + share(p, SHUT) * (1 - r) }
    const state = p => { hd.classList.toggle('dk', p > 1.3); setAct(TURN.filter(t => p >= t).length); frames.forEach((f, i) => scenes.seek(f, part(p, RUN[i], f, i))); sec.dispatchEvent(new CustomEvent('stage', {detail: p})); trio(p) }
    // Строка про три часа: выходит из-за верхней кромки ноутбука и без остановки уезжает вверх, на 20% быстрее страницы.
    const lapTop = t => ph ? lap.offsetTop + G.y * (1 - t) : 398 + G.y * t + LIFT * (1 - t) * (1 + (G.s - 1) * t)
    const under = () => ph ? hd.offsetTop + hd.offsetHeight : (hd.offsetTop + hd.offsetHeight - (FT.y + FT.y1) / 2) / FT.k
    const FLY = .2, pace = () => 1.2 * (sec.offsetHeight - pin.offsetHeight) / N / (ph ? 1 : FT.k)
    // Точка чтения для меню: строка ровно посередине между шапкой и ноутбуком, который в это время тоже едет.
    const io = gsap.parseEase('power2.inOut')
    const read = () => { let p = .8; for (let i = 0; i < 6; i++) p = FLY + (lapTop(0) + 40 - (under() + lapTop(io(p / 2)) - fly.offsetHeight) / 2) / pace(); return p }
    gsap.set(fly, {xPercent: -50})
    const tl = gsap.timeline({paused: true, defaults: {ease: 'none'}})
    if (ph) tl.fromTo(lap, {y: () => G.y}, {y: 0, duration: 2, ease: 'power2.inOut'}, 0)
    else tl.fromTo(lap, {y: LIFT, scale: 1.43333}, {y: 0, scale: 1, duration: 2, ease: 'power2.inOut'}, 0)
      .fromTo(grp, {y: 0, scale: 1}, {y: () => G.y, scale: () => G.s, duration: 2, ease: 'power2.inOut'}, 0)
      .fromTo(CV, {d: 1}, {d: 0, duration: 2, ease: 'power2.inOut', onUpdate: () => { if (FT.dy || FT.mv) place() }}, 0)
    tl.to(copy, {y: ph ? -110 : -150, autoAlpha: 0, duration: .38, ease: 'power2.in'}, 0)
      .to($('.hr-bg', sec), {opacity: 0, duration: .55}, 1.05) // тёмный первый экран сменяется светлой страницей, когда строка про три часа прочитана
      .fromTo($$('.ln > span', head), {yPercent: 115}, {yPercent: 0, duration: .3, ease: 'power3.out'}, 1.7)
      .fromTo(tabsEl, {autoAlpha: 0, y: 16}, {autoAlpha: 1, y: 0, duration: .3, ease: 'power3.out'}, 1.68)
      .fromTo('.c2-x', {opacity: 1}, {opacity: .6, duration: .6, ease: 'power2.in', immediateRender: false}, .2)
      .fromTo('.c2-back', {opacity: 1}, {opacity: 0, duration: .5, ease: 'power2.in', immediateRender: false}, 0)
      .fromTo(fly, {y: () => lapTop(0) + 40}, {y: () => lapTop(0) + 40 - pace() * 1.35, duration: 1.35}, FLY)
      .fromTo(fly, {visibility: 'hidden'}, {visibility: 'visible', duration: .01}, FLY).set(fly, {visibility: 'hidden'}, FLY + 1.35)
    const mo = {duration: .9, ease: 'power2.inOut', immediateRender: false}, up = {duration: .6, ease: 'power3.out'}
    if (ph) tl.fromTo(lap, {y: 0, left: () => G.l0, width: () => G.dw}, {y: () => G.y3, left: () => G.l3, width: () => G.w3, ...mo}, TRIO)
      .fromTo(scr, {height: () => G.sh}, {height: () => G.h3, ...mo, onUpdate: fitWide}, TRIO)
      .fromTo(pad, {x: () => G.px - 120, y: () => G.py + 60, scale: () => G.kp, autoAlpha: 0}, {x: () => G.px, y: () => G.py, autoAlpha: 1, ...up}, TRIO + .35)
      .fromTo(dev.el, {x: () => G.hx, y: () => G.hy + 260, scale: () => G.kh, autoAlpha: 0}, {y: () => G.hy, autoAlpha: 1, ...up}, TRIO + .4)
    else tl.fromTo(grp, {scale: () => G.s, y: () => G.y}, {scale: () => G.s3, y: () => G.y3, ...mo}, TRIO)
      .fromTo(pad, {x: -160, y: 140, autoAlpha: 0}, {x: 0, y: 0, autoAlpha: 1, ...up}, TRIO + .3)
      .fromTo(dev.el, {y: 460, autoAlpha: 0}, {y: 0, autoAlpha: 1, ...up}, TRIO + .35)
    if (ph) tl.fromTo(web, {autoAlpha: 0}, {autoAlpha: 1, duration: .16}, TRIO).fromTo(wide, {opacity: 0}, {opacity: 1, duration: .2}, TRIO + .16) // через чёрный экран, чтобы отчёты не просвечивали друг через друга
    tl.fromTo(more, {autoAlpha: 0, y: 10}, {autoAlpha: 1, y: 0, duration: .18, ease: 'power2.out'}, TRIO + .8)
      .set({}, {}, N)
    // Шапка (logo.js) раскрывается за первый шаг, а не за всю прокрутку.
    const first = {progress: () => clamp(tl.time()), eventCallback: (...a) => tl.eventCallback(...a)}
    tl.eventCallback('onUpdate', () => state(tl.time()))
    trig = ScrollTrigger.create({trigger: sec, start: 'top top', end: () => '+=' + (sec.offsetHeight - pin.offsetHeight), animation: tl, scrub: ph ? .4 : .6, invalidateOnRefresh: true})
    // Подгонка ставит размеры первого шага, а пересчёт прокрутки сбрасывает начатое: таймлайн возвращает кадр, на котором стоял.
    redraw = () => { const t = tl.time(); if (!t) return; tl.time(0, true).time(t, true); if (ph) fitWide(); else place(); state(t) }
    ScrollTrigger.addEventListener('refresh', redraw)
    ScrollTrigger.addEventListener('refreshInit', fit)
    let rz = 0
    addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(fit, 80) })
    state(0)
    frames.forEach(f => f.addEventListener('scene', () => state(tl.time())))
    const at = i => trig.start + (trig.end - trig.start) * i / N
    const go = i => scrollTo({top: at(END[i]), behavior: 'smooth'}), why = () => scrollTo({top: at(read()), behavior: 'smooth'})
    tabs.forEach((b, i) => { b.onclick = () => go(i) })

    /* ── свет по кромке корпуса, как в v2.js ── */
    const ring = $('.c2-ring', sec), [sa, sb, sm] = ring.children, room = $('.c2-room', sec), P = {s: 0}
    const W = lap.offsetWidth, H = lap.offsetHeight
    const REST = ph ? [innerWidth / 2, lap.offsetTop + G.y + 60] : [720, 600], R0 = .55, R = {x: REST[0], y: REST[1], o: 0, tx: REST[0], ty: REST[1], to: R0}
    const put = () => { room.style.transform = `translate3d(${R.x.toFixed(1)}px,${R.y.toFixed(1)}px,0)`; room.style.opacity = R.o.toFixed(3) }
    let rr = 0
    const step = () => { rr = 0; R.x += (R.tx - R.x) * .12; R.y += (R.ty - R.y) * .12; R.o += (R.to - R.o) * .12; put(); if (Math.abs(R.tx - R.x) > .5 || Math.abs(R.ty - R.y) > .5 || Math.abs(R.to - R.o) > .004) rr = requestAnimationFrame(step) }
    const aim = (x, y, o) => { R.tx = x; R.ty = y; R.to = o; rr ||= requestAnimationFrame(step) }
    const run = () => {
      const s = P.s * (W / 2 + H), x0 = s < W / 2 ? W / 2 - s : 0, y0 = s < W / 2 ? 0 : s - W / 2
      sa.style.transform = `translate3d(${x0.toFixed(1)}px,${y0.toFixed(1)}px,0)`; sb.style.transform = `translate3d(${(W - x0).toFixed(1)}px,${y0.toFixed(1)}px,0)`
    }
    put(); run()

    /* ── выход ── */
    const en = gsap.timeline({paused: true, defaults: {ease: 'power3.out'}})
    en.fromTo(hd, {autoAlpha: 0, y: -12}, {autoAlpha: 1, y: 0, duration: .7, clearProps: 'transform,opacity,visibility'}, 0)
      .fromTo($$('.hr-h .ln > span', copy), {yPercent: 115}, {yPercent: 0, duration: .9, stagger: .12}, .25)
      .fromTo($('.hr-sub .ln > span', copy), {yPercent: 115}, {yPercent: 0, duration: .8}, .6)
      .fromTo($('.hr-btn', copy), {autoAlpha: 0, y: 16}, {autoAlpha: 1, y: 0, duration: .6}, .75)
      .fromTo([lapIn, '.c2-x', ring], {y: 300}, {y: 0, duration: 1.4}, .6)
      .set(ring, {opacity: 1}, 1.2).fromTo([sa, sb], {opacity: 0}, {opacity: 1, duration: .25, ease: 'none'}, 1.2)
      .fromTo(P, {s: 0}, {s: 1, duration: 1.7, ease: 'power2.inOut', onUpdate: run}, 1.2)
      .fromTo(glow, {opacity: 0}, {opacity: 1, duration: 1.4, ease: 'power2.out'}, 1.6)
      .fromTo(R, {o: 0}, {o: R0, duration: 1.6, ease: 'power2.out', onUpdate: put}, 1.6)
      .to([sa, sb], {opacity: 0, duration: .5, ease: 'power2.in'}, 2.5)
    if (scrollY < 8 && !location.hash) en.play(); else en.progress(1)

    if (fine && !ph) {
      let raf = 0, mx = 0, my = 0, on = false
      const draw = () => {
        raf = 0
        const r = lap.getBoundingClientRect(), lx = (mx - r.left) / r.width * W, ly = (my - r.top) / r.height * H
        const o = Math.hypot(Math.max(0, -lx, lx - W), Math.max(0, -ly, ly - H)), d = o > 0 ? o : Math.max(0, Math.min(lx, W - lx, ly, H - ly))
        sm.style.transform = `translate3d(${lx.toFixed(1)}px,${ly.toFixed(1)}px,0)`; sm.style.opacity = (on ? clamp(1 - d / 150) : 0).toFixed(3)
      }
      sec.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse' || en.isActive()) return
        mx = e.clientX; my = e.clientY; on = true; gsap.set(ring, {opacity: 1}); raf ||= requestAnimationFrame(draw)
        const r = lap.getBoundingClientRect(), s = st.getBoundingClientRect(), k = clamp(1 - Math.hypot(Math.max(0, r.left - mx, mx - r.right), Math.max(0, r.top - my, my - r.bottom)) / 360)
        aim((mx - s.left) / s.width * 1440, (my - s.top) / s.height * 900, .62 + .18 * k)
      })
      sec.addEventListener('pointerleave', () => { on = false; gsap.to(sm, {opacity: 0, duration: .4}); aim(REST[0], REST[1], R0) })
    }

    /* ── подсказка прокрутки ── */
    const cue = $('.hr-scroll', sec)
    cue.classList.toggle('hr-sc-mid', innerWidth < 600)
    if (innerWidth < 600) { cue.classList.add('hr-sc-ui'); cue.style.setProperty('--hr-cue-b', '18px') }
    const top = () => sec.classList.toggle('is-scrolled', scrollY > 8)
    addEventListener('scroll', top, {passive: true}); top()

    window.__hr = {tl: first, FT, en, trig, N, RUN, SHUT, END, TRIO, read}
    return {go, why}
  }}
})()
