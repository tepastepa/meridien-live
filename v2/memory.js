// Память: сетка прошлых отчётов на фоне, перед ней крутится шар Méridien.
(() => {
  const host = document.querySelector('.m3'); if (!host) return
  const cv = host.appendChild(document.createElement('canvas')), g = cv.getContext('2d'), TAU = Math.PI * 2, BG = '#E7E8EA', INK = '#0A0A0A'
  // Листы стоят ровной сеткой от середины плитки, пунктиром и еле видно: главный здесь шар.
  const ROWS = [[.16, .6], [.34, .84], [.46, .84], [.58, .84], [.7, .5]]
  const grid = (g, W, H, U) => {
    const w = U * .17, h = w * 1.414, gap = U * .05, nx = Math.ceil(W / 2 / (w + gap)), ny = Math.ceil(H / 2 / (h + gap))
    g.strokeStyle = INK; g.globalAlpha = .2; g.lineWidth = 1
    for (let i = -nx; i <= nx; i++) for (let j = -ny; j <= ny; j++) {
      const x = Math.round(W / 2 + i * (w + gap) - w / 2) + .5, y = Math.round(H / 2 + j * (h + gap) - h / 2) + .5
      g.setLineDash([3, 3]); g.beginPath(); g.roundRect(x, y, Math.round(w), Math.round(h), 4)
      for (const [at, to] of ROWS) { const t = Math.round(y + h * at) + .5; g.moveTo(x + w * .16, t); g.lineTo(x + w * to, t) }
      g.stroke()
    }
  }
  // Доли шара как в знаке: полосы между меридианами, разрезанные двумя параллелями.
  const BANDS = [[-1.5, -.46], [-.4, .4], [.46, 1.5]], STRIPS = 8, TILT = -.3
  const globe = (x, y, R, spin) => {
    const spot = (lat, lon) => { const X = Math.cos(lat) * Math.sin(lon + spin), Y = Math.sin(lat), Z = Math.cos(lat) * Math.cos(lon + spin), c = Math.cos(TILT), s = Math.sin(TILT); return [X, Y * c - Z * s, Y * s + Z * c] }
    g.fillStyle = BG; g.beginPath(); g.arc(x, y, R + 7, 0, TAU); g.fill(); g.fillStyle = INK
    for (const [la, lb] of BANDS) for (let i = 0; i < STRIPS; i++) {
      const a = i / STRIPS * TAU + .045, b = (i + 1) / STRIPS * TAU - .045, pts = [], n = 12
      for (let k = 0; k <= n; k++) pts.push(spot(la, a + (b - a) * k / n))
      for (let k = 0; k <= n; k++) pts.push(spot(la + (lb - la) * k / n, b))
      for (let k = 0; k <= n; k++) pts.push(spot(lb, b + (a - b) * k / n))
      for (let k = 0; k <= n; k++) pts.push(spot(lb + (la - lb) * k / n, a))
      if (pts.every(p => p[2] < 0)) continue
      // Точки за горизонтом прижимаем к краю шара, иначе полоса просвечивала бы насквозь.
      g.beginPath(); for (const [X, Y, Z] of pts) { const m = Z < 0 ? Math.hypot(X, Y) || 1 : 1; g.lineTo(x + X / m * R, y + Y / m * R) } g.fill()
    }
  }
  const back = document.createElement('canvas'), still = matchMedia('(prefers-reduced-motion: reduce)').matches
  let W = 0, H = 0, U = 0, d = 1, T = 4
  const draw = () => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(back, 0, 0)
    g.setTransform(d, 0, 0, d, 0, 0); globe(W / 2, H / 2, U * .2, T * .35)
  }
  const size = () => {
    d = Math.min(2, devicePixelRatio || 1); W = host.clientWidth; H = host.clientHeight; U = Math.min(W, H)
    cv.width = back.width = W * d; cv.height = back.height = H * d
    const b = back.getContext('2d'); b.setTransform(d, 0, 0, d, 0, 0); grid(b, W, H, U); draw()
  }
  size(); addEventListener('resize', size)
  if (still) return
  // Крутится, только пока плитка на экране.
  let on = false, t0 = 0
  const tick = now => { if (!on) return; T += Math.min(.05, (now - t0) / 1000); t0 = now; draw(); requestAnimationFrame(tick) }
  new IntersectionObserver(es => { const was = on; on = es.at(-1).isIntersecting; if (on && !was) { t0 = performance.now(); requestAnimationFrame(tick) } }).observe(host)
})()
