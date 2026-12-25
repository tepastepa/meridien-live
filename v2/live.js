// Méridien Live. Сцены продукта, строки, вопросы, форма и меню. Первый экран — hero.js, шапка — logo.js.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches, out = 'power3.out'
  gsap.registerPlugin(ScrollTrigger)
  ScrollTrigger.config({ignoreMobileResize: true})
  if (!still) root.classList.add('anim')
  /* ── сцены ── */
  const frames = $$('iframe')
  // Экран ноутбука показан целиком, на телефоне и в плитке — ближе.
  const fit = frame => {
    const box = frame.parentElement, w = box.clientWidth, h = box.clientHeight, tile = frame.closest('.tile')
    const base = tile ? Math.max(330, w / .98) : w < 560 ? Math.max(285, w / 1.14) : ['live', 'publish'].includes(frame.dataset.scene) ? 900 : 860, k = w / base
    frame.style.width = base + 'px'; frame.style.height = Math.ceil(h / k) + 'px'; frame.style.transform = `scale(${k})`
  }
  // Где сцена останавливается, если её не ведёт прокрутка: у звонка за этой точкой идёт переход в отчёт.
  const rest = frame => (frame.tl.rest ?? frame.tl.duration()) / frame.tl.duration()
  const renew = frame => { const t = frame.tl.time(); frame.tl.time(0, true).invalidate().time(t); frame.tl.settle?.() }
  const open = frame => frame.ready ??= new Promise(done => {
    fit(frame)
    frame.addEventListener('load', async () => {
      const doc = frame.contentDocument, name = frame.dataset.scene, tile = !!frame.closest('.tile')
      if (tile) doc.documentElement.classList.add('v-tile')
      await doc.fonts.ready
      frame.tl = SCENES[name](doc, tile)
      seek(frame, still || tile ? rest(frame) : frame.k ?? 0)
      frame.contentWindow.addEventListener('resize', () => renew(frame))
      if (name === 'live') { const first = frames.find(f => f.dataset.scene === 'before'); if (first.tl) renew(first) } // ассистент сжимается в панель звонка: её место известно только теперь
      frame.dispatchEvent(new Event('scene'))
      done(frame) // сам таймлайн отдавать нельзя: у него есть then, и await ждал бы конца движения
    }, {once: true})
    frame.src = frame.dataset.src
  })
  // Сцена стоит на доле k своего движения: её ведёт прокрутка, вперёд и назад.
  function seek(frame, k) {
    frame.k = k
    const tl = frame.tl; if (!tl || frame.at === k) return
    const t = Math.max(.001, k * tl.duration())
    frame.at = k; tl.ready?.(t); tl.time(t); tl.settle?.()
  }
  // На лежачем телефоне экран не закреплён, шаги листают вкладки: там сцена идёт сама.
  const play = async frame => { await open(frame); if (!still) gsap.fromTo(frame, {k: 0}, {k: rest(frame), duration: frame.tl.duration() * rest(frame), ease: 'none', overwrite: true, onUpdate: () => seek(frame, frame.k)}) }
  const hold = frame => gsap.killTweensOf(frame)

  /* ── строки ── */
  const lines = (el, o = {}) => still || gsap.fromTo($$('.ln > span', el), {yPercent: 112, y: 0}, {yPercent: 0, duration: .9, ease: out, stagger: .08, overwrite: true, ...o})
  const enter = (el, run, start = 'top 80%') => still ? run() : ScrollTrigger.create({trigger: el, start, once: true, onEnter: run})
  $$('.head, .fq-head, .cf-in').forEach(el => enter(el, () => {
    lines(el)
    gsap.fromTo($$('.head-lead:not(:has(.ln)), .fc-body, .cf-priv', el), {opacity: 0, y: 16}, {opacity: 1, y: 0, duration: .6, delay: .2, stagger: .12, ease: out})
  }))
  $$('.fb-g, .fb-bot').forEach(el => enter(el, () => lines(el, {stagger: .03}), 'top 96%'))

  /* ── первый экран ── */
  const {edgeHover} = F8, wide = innerWidth > 899
  $$('.fc-cap, .cl-card, .fq-bg').forEach(el => edgeHover(el))
  const hero = HERO.mount({play, hold, seek, fit, rest})
  window.__lReady = true
  if (innerWidth > 899) { const f = $$('.hr-scr iframe'); open(f[0]).then(() => open(f[1])).then(() => open(f[2])) } else $$('.hr-scr iframe[data-scene]').forEach(open)

  /* ── плитки: неподвижные кадры ── */
  const grid = $('.tri-g')
  new IntersectionObserver((es, ob) => { if (es.some(e => e.isIntersecting)) { $$('iframe', grid).forEach(open); ob.disconnect() } }, {rootMargin: '120%'}).observe(grid)

  /* ── вопросы ── */
  $$('.fq-q').forEach(b => { b.onclick = () => {
    const card = b.closest('.fq-card'), a = $('.fq-a', card), on = !card.classList.contains('is-open')
    card.classList.toggle('is-open', on); b.setAttribute('aria-expanded', on)
    gsap.killTweensOf(a)
    if (on) a.hidden = false
    const done = () => { if (!on) a.hidden = true; a.style.height = ''; ScrollTrigger.refresh() }
    if (still) return done()
    gsap.fromTo(a, {height: on ? 0 : a.offsetHeight, opacity: on ? 0 : 1, paddingBottom: on ? 0 : 24}, {height: on ? 'auto' : 0, opacity: on ? 1 : 0, paddingBottom: on ? 24 : 0, duration: .56, ease: out, onComplete: () => { gsap.set(a, {clearProps: 'all'}); done() }})
  } })

  /* ── запрос демо: открывает готовое письмо на info@mrdn.world, отправляет его сам человек ── */
  $$('.fc-form').forEach(form => {
    const err = $('.cf-err', form), {name, email} = form.elements
    const check = () => [name, email].filter(el => {
      const bad = !el.value.trim() || el === email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim())
      el.setAttribute('aria-invalid', bad); el.closest('.fc-fl').classList.toggle('err', bad)
      return bad
    })
    form.addEventListener('input', () => { for (const el of [name, email]) el.closest('.fc-fl').classList.toggle('on', !!el.value); if (!err.hidden) { err.hidden = !check().length } })
    form.addEventListener('submit', e => {
      e.preventDefault()
      const bad = check(), ok = $('.fc-ok', form), body = $('.fc-body', form)
      if (bad.length) {
        err.hidden = false; $('span', err).textContent = bad[0] === name ? 'Enter your name.' : 'Enter a work email, such as name@company.com.'
        return bad[0].focus()
      }
      location.href = 'mailto:info@mrdn.world?subject=' + encodeURIComponent('Demo request: Méridien Live') + '&body=' + encodeURIComponent(`Name: ${name.value.trim()}\r\nWork email: ${email.value.trim()}`)
      err.hidden = true; ok.style.minHeight = body.offsetHeight + 'px'; body.hidden = true; body.style.display = 'none'; ok.hidden = false; ok.tabIndex = -1; ok.focus({preventScroll: true})
      still || gsap.from(ok, {opacity: 0, y: 12, duration: .6, ease: out})
      orbit(.1)
    })
  })

  /* ── свет обходит последнюю карточку ── */
  const card = $('.cl-card')
  function orbit(delay) {
    if (still) return
    const run = document.createElement('i')
    run.className = 'cl-glo on'; run.setAttribute('aria-hidden', 'true'); run.innerHTML = '<i class="cl-rg"><i class="cl-dot"></i><i class="cl-dot"></i><i class="cl-dot"></i></i>'
    card.append(run)
    const w = card.offsetWidth, h = card.offsetHeight, o = {t: 0}, dots = $$('.cl-dot', run)
    const at = t => { let d = ((t % 1) + 1) % 1 * 2 * (w + h); if (d < w / 2) return [w / 2 + d, 0]; d -= w / 2; if (d < h) return [w, d]; d -= h; if (d < w) return [w - d, h]; d -= w; return d < h ? [0, h - d] : [d - h, 0] }
    gsap.timeline({delay, onComplete: () => run.remove()}).to(run, {opacity: 1, duration: .3}, 0)
      .to(o, {t: 1, duration: 2.4, ease: 'power2.inOut', onUpdate: () => dots.forEach((d, i) => { const [x, y] = at(o.t - i * .022); d.style.transform = `translate3d(${x}px,${y}px,0)`; d.style.opacity = [1, .55, .25][i] })}, 0)
      .to(run, {opacity: 0, duration: .5}, 1.95)
  }
  enter(card, () => { still || gsap.from(card, {opacity: 0, y: 28, duration: .9, ease: out}); orbit(.55) }, 'top 70%')

  /* ── меню и переходы ── */
  const burger = $('.lgc-burger'), menu = $('#menu'), panel = $('.mn-panel'), dock = $('.dock')
  const toggle = on => {
    if (on === root.classList.contains('menu-open')) return
    const r = hd.getBoundingClientRect()
    for (const [k, v] of [['x', r.left], ['y', r.top], ['w', Math.min(640, r.width)]]) menu.style.setProperty('--mn-' + k, v + 'px')
    burger.setAttribute('aria-expanded', on); burger.setAttribute('aria-label', on ? 'Close menu' : 'Menu')
    gsap.killTweensOf([panel, '.mn-veil', '.mn-t', '.mi-l', '.mn-n'])
    if (on) root.classList.add('menu-open')
    if (still) { gsap.set('.mn-veil', {opacity: 1}); if (!on) root.classList.remove('menu-open'); return }
    gsap.to('.mn-veil', {opacity: on ? 1 : 0, duration: .4})
    gsap.fromTo(panel, {clipPath: on ? 'inset(0% 0% 92% 0% round 32px)' : 'inset(0% 0% 0% 0% round 32px)', opacity: on ? 0 : 1}, {clipPath: on ? 'inset(0% 0% 0% 0% round 32px)' : 'inset(0% 0% 92% 0% round 32px)', opacity: on ? 1 : 0, duration: on ? .7 : .35, ease: on ? 'power3.inOut' : 'power2.in', onComplete: () => { if (!on) root.classList.remove('menu-open') }})
    if (on) { gsap.fromTo('.mn-t', {yPercent: 112}, {yPercent: 0, duration: .8, stagger: .05, delay: .2, ease: out}); gsap.fromTo('.mi-l, .mn-n', {opacity: 0}, {opacity: 1, duration: .5, stagger: .03, delay: .35}) }
  }
  burger.onclick = () => toggle(!root.classList.contains('menu-open'))
  $('.mn-veil').onclick = () => toggle(false)
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { toggle(false); burger.focus() } })
  function jump(y) { scrollTo({top: Math.max(0, y), behavior: still ? 'instant' : 'smooth'}) }
  const reach = id => {
    const i = ['before', 'during', 'after'].indexOf(id)
    if (i >= 0) return hero.go(i)
    if (id === 'why') return hero.why()
    const el = document.getElementById(id); if (!el) return
    if (id === 'top') return jump(0)
    const inner = $('.tri-g, .fq-head, .cl-card', el) || el
    jump(inner.getBoundingClientRect().top + scrollY - 104)
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return
    e.preventDefault(); toggle(false); reach(a.hash.slice(1)); history.replaceState(null, '', a.hash === '#top' ? location.pathname : a.hash)
  })
  // Нижняя кнопка уходит у формы и после последней. Запас сверху: всё, что ниже формы, тоже считается «у формы».
  const near = new Map(), away = (el, rootMargin) => new IntersectionObserver(es => { near.set(el, es.at(-1).isIntersecting); dock.classList.toggle('away', [...near.values()].some(Boolean)) }, {rootMargin}).observe(el)
  away($('#demo'), '20000px 0px 0px')
  // На первом экране своя кнопка: нижняя появляется, когда он уехал.
  const early = on => { near.set('hero', on); dock.classList.toggle('away', [...near.values()].some(Boolean)) }
  $('#top').addEventListener('stage', e => early(e.detail < .5)); early(scrollY < innerHeight * .4)

  addEventListener('resize', () => frames.filter(f => f.closest('.tile')).forEach(fit)) // экраны ноутбука подгоняет hero.js
  document.fonts.ready.then(() => { frames.forEach(f => f.src && f.closest('.tile') && fit(f)); ScrollTrigger.refresh(); if (location.hash) setTimeout(() => reach(location.hash.slice(1)), 60) })
})()
