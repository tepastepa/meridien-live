// Движение внутри настоящих экранов Деска. Каждая функция получает документ сцены и возвращает таймлайн на паузе.
(() => {
  const out = 'power3.out'
  const kit = doc => {
    const q = name => doc.querySelector(`[data-s="${name}"]`)
    const rise = (tl, el, at, y = 14) => el && tl.fromTo(el, {autoAlpha: 0, y}, {autoAlpha: 1, y: 0, duration: .6, ease: out}, at)
    // Реплика появляется по словам, как в живой расшифровке.
    const words = (tl, el, at, step) => tl.fromTo(el, {autoAlpha: 0}, {autoAlpha: 1, duration: .2}, at)
      .fromTo(el.querySelectorAll('p span'), {opacity: 0}, {opacity: 1, duration: .16, stagger: step, ease: 'none'}, at + .1)
    return {q, rise, words, narrow: doc.documentElement.clientWidth < 521}
  }
  // Отчёт в Деске прокручивается внутри своего контейнера, а не всем документом.
  const scroller = doc => [...doc.querySelectorAll('.content, .screen-fade, .app-shell, body')].find(el => el.scrollHeight > el.clientHeight + 20 && /auto|scroll/.test(doc.defaultView.getComputedStyle(el).overflowY)) || doc.scrollingElement
  const cursor = doc => {
    const el = doc.createElement('div')
    el.className = 'cur'
    el.innerHTML = '<svg viewBox="0 0 28 28" width="28" height="28"><path d="M6 4l15.5 9.2-7 1.7-3.6 6.4z" fill="#fff" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/></svg>'
    doc.body.append(el)
    return el
  }

  const before = doc => {
    const {q, rise, narrow} = kit(doc), tl = gsap.timeline({paused: true}), panel = q('panel'), open = q('open'), t = narrow ? .6 : 2, ask = t + 1.9
    const arrow = q('a1').querySelector('.lq-c')
    arrow.style.transition = 'none'
    if (narrow) tl.fromTo(panel, {autoAlpha: 0, y: 70}, {autoAlpha: 1, y: 0, duration: .7, ease: out}, .1)
    else {
      const cur = cursor(doc), button = q('prepare'), r = button.getBoundingClientRect(), row = q('a1').querySelector('p').getBoundingClientRect()
      gsap.set(panel, {autoAlpha: 0, y: 70})
      tl.fromTo(cur, {autoAlpha: 0, x: r.left - 190, y: r.top + 210}, {autoAlpha: 1, duration: .25}, .3)
        .to(cur, {x: r.left + r.width / 2, y: r.top + r.height / 2, duration: .95, ease: 'power2.inOut'}, .4)
        .to(button, {scale: .94, duration: .1, yoyo: true, repeat: 1}, 1.4)
        .fromTo(panel, {autoAlpha: 0, y: 70}, {autoAlpha: 1, y: 0, duration: .7, ease: out}, 1.6)
        .to(cur, {x: row.left + 150, y: row.top + row.height / 2, duration: .9, ease: 'power2.inOut'}, ask - 1)
        .to(cur, {scale: .85, duration: .1, yoyo: true, repeat: 1}, ask - .1)
        .to(cur, {autoAlpha: 0, duration: .3}, ask + .7)
    }
    const veil = doc.createElement('i')
    veil.className = 'veil'; panel.before(veil)
    tl.fromTo(veil, {autoAlpha: 0}, {autoAlpha: 1, duration: .6, ease: 'power2.out'}, narrow ? .1 : 1.6)
    tl.to(doc.querySelectorAll('.corner-nav'), {autoAlpha: 0, duration: .4}, narrow ? .1 : 1.6)
    rise(tl, q('q'), t)
    rise(tl, q('a0'), t + .6)
    ;['a1', 'a2', 'a3', 'a4'].forEach((name, i) => rise(tl, q(name), t + .8 + i * .14))
    tl.fromTo(open, {height: 0, opacity: 0}, {height: 'auto', opacity: 1, duration: .6, ease: 'power3.inOut'}, ask)
      .fromTo(arrow, {rotation: 0}, {rotation: 90, duration: .3, ease: out}, ask)
    return tl
  }

  const live = doc => {
    const {q, words} = kit(doc), tl = gsap.timeline({paused: true})
    const log = q('log'), panel = q('panel'), hist = q('hist'), gap = panel.parentElement
    const tail = () => {
      gap.style.transition = 'none'
      gap.style.height = panel.offsetHeight - 8 + 'px'
      log.scrollTop = log.scrollHeight
      hist.scrollTop = hist.scrollHeight
    }
    const answer = (el, at) => tl.fromTo(el, {height: 0, autoAlpha: 0}, {height: 'auto', autoAlpha: 1, duration: .55, ease: 'power3.inOut'}, at)
      .fromTo([...el.firstElementChild.children], {autoAlpha: 0, y: 10}, {autoAlpha: 1, y: 0, duration: .45, stagger: .12, ease: out}, at + .2)
    const lines = ['l1', 'l2', 'l3', 'l4'].map(q), [h1, h2] = ['h1', 'h2'].map(q)
    // Место в панели занимает только то, что уже прозвучало: при прокрутке назад реплики так же уходят.
    const due = [[lines[1], .3], [h1, 1.6], [lines[2], 3.2], [lines[3], 5], [h2, 6]]
    ;[h1, h2].forEach(el => { el.style.overflow = 'hidden' })
    words(tl, lines[1], .31, .15)
    answer(h1, 1.61)
    words(tl, lines[2], 3.21, .11)
    words(tl, lines[3], 5.01, .16)
    answer(h2, 6.01)
    tl.ready = t => due.forEach(([el, at]) => { el.style.display = t >= at ? '' : 'none' })
    tl.settle = tail
    tl.ready(0); tail()
    return tl
  }

  // Опубликованный отчёт в браузере: страница на двух языках, строки приходят парами.
  const publish = doc => {
    const {q, rise} = kit(doc), tl = gsap.timeline({paused: true})
    tl.fromTo(q('cover'), {autoAlpha: 0}, {autoAlpha: 1, duration: .6}, .1)
    rise(tl, doc.querySelector('.web-h'), .3)
    ;['rh', 'r0', 'r1', 'r2', 'r3'].forEach((name, i) => rise(tl, q(name), .7 + i * .25))
    return tl
  }

  // Обложка отчёта для плитки: стоит на месте.
  const after = () => gsap.timeline({paused: true})

  window.SCENES = {before, live, publish, after}
})()
