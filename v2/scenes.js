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

  // Коробка на месте элемента from раскрывается до элемента to, белый круг закрашивает её из середины.
  const unfold = (doc, tl, at, from, to, dur) => {
    const el = doc.createElement('div'), dot = doc.createElement('i')
    el.className = 'unf'; el.append(dot); doc.body.append(el)
    const box = (r, round) => ({left: r.left, top: r.top, width: r.width, height: r.height, borderRadius: round})
    const live = get => Object.fromEntries(['left', 'top', 'width', 'height', 'borderRadius'].map(k => [k, () => get()[k]]))
    tl.fromTo(el, {visibility: 'hidden'}, {visibility: 'visible', duration: .01}, at)
      .fromTo(el, live(() => box(from(), from().round)), {...live(() => box(to(), to().round)), duration: dur, ease: 'power3.inOut'}, at + .01)
      .fromTo(dot, {scale: 0}, {scale: 1, duration: dur * .75, ease: 'power2.inOut'}, at + dur * .5)
      .to(el, {backgroundColor: '#fff', duration: .01}, at + dur * 1.25).to(dot, {opacity: 0, duration: .01}, at + dur * 1.25 + .01) // иначе по краю остаётся цветная нитка
    return el
  }
  // Персонаж ассистента: летит из кнопки в середину коробки, оттуда на своё место.
  const face = (doc, svg, color) => {
    const el = doc.createElement('div')
    el.className = 'unf-c'; el.style.color = color; el.innerHTML = svg.outerHTML.replace(/acr/g, 'fly') // свои имена масок: у спрятанной кнопки маска тоже спрятана
    doc.body.append(el)
    return el
  }
  const rect = (el, round) => Object.assign(el.getBoundingClientRect().toJSON(), {round})
  const spot = (r, size, k = 1) => ({x: r.left + r.width / 2 - size * k / 2, y: r.top + r.height / 2 - size * k / 2, scale: k})
  const pick = (get, o = {}) => ({x: () => get().x, y: () => get().y, scale: () => get().scale, ...o})

  const before = doc => {
    const {q, rise, narrow} = kit(doc), tl = gsap.timeline({paused: true}), panel = q('panel'), pill = q('pill'), icon = pill.querySelector('svg'), at = narrow ? .5 : 1.3
    const home = rect(pill), mark = rect(icon), size = 26
    const goal = () => rect(panel, narrow ? 0 : 24)
    if (!narrow) {
      const cur = cursor(doc)
      tl.fromTo(cur, {autoAlpha: 0}, {autoAlpha: 1, duration: .2}, .1)
        .fromTo(cur, {x: () => rect(pill).left + 330, y: () => rect(pill).top - 170}, {x: () => rect(pill).left + rect(pill).width * .7, y: () => rect(pill).top + 28, duration: .9, ease: 'power2.inOut'}, .15)
        .to(cur, {scale: .85, duration: .1, yoyo: true, repeat: 1}, 1.08)
        .to(cur, {autoAlpha: 0, duration: .25}, at + .15)
    }
    const veil = doc.createElement('i')
    veil.className = 'veil'; panel.before(veil)
    tl.fromTo(veil, {autoAlpha: 0}, {autoAlpha: 1, duration: .7, ease: 'power2.out'}, at)
      .to(doc.querySelectorAll('.corner-nav'), {autoAlpha: 0, duration: .4}, at)
      .fromTo(pill, {visibility: 'visible'}, {visibility: 'hidden', duration: .01}, at)
    const label = doc.createElement('span'), dude = face(doc, icon, '#000')
    const sheet = unfold(doc, tl, at, () => rect(pill, 26), goal, 1.1)
    label.className = 'unf-l'; label.textContent = pill.textContent.trim(); doc.body.append(label)
    tl.fromTo(label, {visibility: 'visible', opacity: 0}, {opacity: 1, duration: .01}, at)
      .fromTo(label, {x: () => rect(icon).right + 8, y: () => rect(pill).top + 26 - label.offsetHeight / 2}, {x: () => rect(icon).right + 8, y: () => rect(pill).top + 26 - label.offsetHeight / 2, duration: .01}, 0)
      .to(label, {opacity: 0, duration: .3}, at + .06)
      .fromTo(dude, {visibility: 'hidden'}, {visibility: 'visible', duration: .01}, at)
      .fromTo(dude, pick(() => spot(rect(icon), size)), pick(() => spot(goal(), size, 2.4), {duration: 1.1, ease: 'power3.inOut'}), at + .01)
      .to(dude, pick(() => spot(rect(q('slot')), size, 22 / size), {duration: .65, ease: 'power3.inOut'}), at + 1.3)
      .fromTo(panel, {autoAlpha: 0}, {autoAlpha: 1, duration: .3}, at + 1.45)
    rise(tl, q('q'), at + 1.5)
    rise(tl, q('a0'), at + 1.9)
    ;['a1', 'a2', 'a3'].forEach((name, i) => rise(tl, q(name), at + 2.05 + i * .16))
    // Ассистента закрывают: окно сжимается в панель, которая стоит рядом со звонком. Последний кадр равен первому кадру звонка.
    tl.rest = tl.duration()
    const close = panel.querySelector('[aria-label=Minimize]'), shut = tl.rest + (narrow ? .2 : 1.1)
    const side = () => {
      const me = doc.defaultView.frameElement, frame = me.parentElement.querySelector('[data-scene=live]'), box = frame?.contentDocument?.querySelector('[data-s=box]')
      if (!box) return {...goal(), bg: '#FFF'}
      const r = box.getBoundingClientRect(), k = me.clientWidth / frame.clientWidth, css = frame.contentWindow.getComputedStyle(box)
      return {left: r.left * k, top: r.top * k, width: r.width * k, height: r.height * k, round: parseFloat(css.borderTopLeftRadius) * k, bg: frame.contentWindow.getComputedStyle(box.querySelector('.cc-morph-surface > span')).backgroundColor}
    }
    if (!narrow) {
      const cur = cursor(doc), mid = () => { const r = rect(close); return [r.left + r.width / 2, r.top + r.height / 2] }
      tl.fromTo(cur, {autoAlpha: 0, x: () => mid()[0] - 150, y: () => mid()[1] + 170}, {autoAlpha: 1, x: () => mid()[0], y: () => mid()[1], duration: .8, ease: 'power2.inOut'}, shut - .95)
        .to(cur, {scale: .85, duration: .1, yoyo: true, repeat: 1}, shut - .12)
        .to(cur, {autoAlpha: 0, duration: .25}, shut + .15)
    }
    tl.to(close, {scale: .8, duration: .1, yoyo: true, repeat: 1}, shut - .12)
      .to([panel, dude], {autoAlpha: 0, duration: .3}, shut + .05)
      .to(veil, {backgroundColor: '#000', duration: .6}, shut + .1)
      .to(sheet, {left: () => side().left, top: () => side().top, width: () => side().width, height: () => side().height, borderRadius: () => side().round, duration: 1, ease: 'power3.inOut'}, shut + .15)
      .to(sheet, {backgroundColor: () => side().bg, duration: .7, ease: 'power2.inOut'}, shut + .3)
      .set({}, {}, shut + 1.2)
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
    const ask = q('ask'), field = doc.defaultView.getComputedStyle(ask).backgroundColor, sheet = doc.defaultView.getComputedStyle(panel).backgroundColor
    tl.fromTo(panel, {backgroundColor: 'rgba(241,242,243,0)'}, {backgroundColor: sheet, duration: .4}, 1.61)
      .fromTo(ask, {backgroundColor: '#F1F2F3'}, {backgroundColor: field, duration: .4}, 1.61)
      .fromTo(q('hide'), {autoAlpha: 0}, {autoAlpha: 1, duration: .3}, 1.8)
    words(tl, lines[2], 3.21, .11)
    words(tl, lines[3], 5.01, .16)
    answer(h2, 6.01)
    // Звонок завершают: окно встречи закрывается, карточка ассистента раскрывается в страницу отчёта.
    const narrow = doc.documentElement.clientWidth < 521, done = tl.duration() + 1.5, end = q('end'), box = q('box')
    if (!narrow) {
      const cur = cursor(doc)
      tl.fromTo(cur, {autoAlpha: 0, x: () => rect(end).left + 150, y: () => rect(end).top - 120}, {autoAlpha: 1, x: () => rect(end).left + 28, y: () => rect(end).top + 20, duration: .6, ease: 'power2.inOut'}, done - .5)
        .to(cur, {autoAlpha: 0, duration: .2}, done + .25)
    }
    tl.fromTo(end, {scale: 1}, {scale: .88, duration: .1, yoyo: true, repeat: 1}, done + .1)
      .fromTo(q('call'), {autoAlpha: 1, scale: 1}, {autoAlpha: 0, scale: .94, duration: .4, ease: 'power2.in'}, done + .3)
    const page = () => { const [x, y] = narrow ? [10, 10] : [32, 24], w = doc.documentElement.clientWidth, h = doc.documentElement.clientHeight; return {left: x, top: y, width: w - 2 * x, height: h - 2 * y, round: 14} }
    const open = unfold(doc, tl, done + .55, () => rect(box, 24), page, 1.2)
    open.insertAdjacentHTML('beforeend', '<div class="web-t"><i></i><i></i><i></i><span>Qantara investor relations</span></div>')
    tl.fromTo(q('card'), {autoAlpha: 1}, {autoAlpha: 0, duration: .01}, done + .57)
      .to(open.querySelector('.web-t'), {opacity: 1, duration: .35}, done + 1.45)
      .set({}, {}, done + 1.85)
    tl.rest = done - .6
    tl.ready = t => due.forEach(([el, at]) => { el.style.display = t >= at ? '' : 'none' })
    tl.settle = tail
    tl.ready(0); tail()
    // Сначала видна только панель, в которую сжался ассистент: окно звонка и её содержимое появляются следом.
    const all = gsap.timeline({paused: true}), lead = .9
    all.add(tl.paused(false), lead)
      .fromTo(q('call'), {autoAlpha: 0, scale: .94}, {autoAlpha: 1, scale: 1, duration: .6, ease: out}, .05)
      .fromTo([...box.children].filter(el => !el.matches('.cc-morph-surface')), {opacity: 0}, {opacity: 1, duration: .4}, .35)
    return Object.assign(all, {rest: tl.rest + lead, ready: t => tl.ready(t - lead), settle: tail})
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
