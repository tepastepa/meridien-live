// PDF и телефон рядом с ноутбуком. Корпуса, просмотрщик и рука перенесены с сайта Méridien Reporting (hero/hand.js), внутри — отчёт о звонке.
(() => {
  const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e }
  const COVER = '<img src="/meridien-live/v2/cover.svg" alt="">'
  const I = {menu:'<svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',file:'<svg viewBox="0 0 24 24" fill="none"><path d="M6 3h8l4 4v14H6z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 3v4h4" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',up:'<svg viewBox="0 0 24 24" fill="none"><path d="m6 15 6-6 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',dn:'<svg viewBox="0 0 24 24" fill="none"><path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',minus:'<svg viewBox="0 0 24 24" fill="none"><path d="M6 12h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',plus:'<svg viewBox="0 0 24 24" fill="none"><path d="M6 12h12M12 6v12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',find:'<svg viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="2"/><path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',print:'<svg viewBox="0 0 24 24" fill="none"><path d="M7 9V3h10v6" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><rect x="3" y="9" width="18" height="8" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M7 14h10v7H7z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',save:'<svg viewBox="0 0 24 24" fill="none"><path d="M12 3v11m0 0-4.5-4.5M12 14l4.5-4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 16v4h16v-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
  const QUAD=[[290.9,117.7],[559.5,101.2],[634.5,715.4],[368.6,750.4]];function homog(w,h,q){const[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q;const sx=x0-x1+x2-x3,sy=y0-y1+y2-y3,dx1=x1-x2,dx2=x3-x2,dy1=y1-y2,dy2=y3-y2,den=dx1*dy2-dx2*dy1;const g=(sx*dy2-dx2*sy)/den,hh=(dx1*sy-sx*dy1)/den;const a=x1-x0+g*x1,b=x3-x0+hh*x3,d=y1-y0+g*y1,e=y3-y0+hh*y3;return`matrix3d(${[a/w,d/w,0,g/w,b/h,e/h,0,hh/h,0,0,1,0,x0,y0,0,1].map(v=>+v.toFixed(8)).join(",")})`}

  const FIG = [['Revenue', 'الإيرادات', '$1.36 bn', '$1.22 bn'], ['Net profit', 'صافي الربح', '$318 m', '$279 m'], ['Volumes, TEU', 'أحجام المناولة', '4.82 m', '4.42 m']]
  const table = (head, lang) => `<table><tr><th>${head}</th><th>2025</th><th>2024</th></tr>${FIG.map(r => `<tr><td>${r[lang]}</td><td dir="ltr">${r[2]}</td><td dir="ltr">${r[3]}</td></tr>`).join('')}</table>`
  const talk = list => list.map(([q, a]) => `<p class="tr-q"><b>${q[0]}</b>${q[1]}</p><p class="tr-a"><b>${a[0]}</b>${a[1]}</p>`).join('')
  const EN = [
    [['Lina Noor', 'What drove revenue growth this year?'], ['Omar Ali', 'Container volumes rose nine percent on&nbsp;the&nbsp;same fourteen berths.']],
    [['Lina Noor', 'Which customers contributed most?'], ['Omar Ali', 'We do not disclose revenue by&nbsp;customer.']],
    [['Lina Noor', 'Why did the&nbsp;EBITDA margin rise?'], ['Omar Ali', 'Revenue grew 11.4% while costs grew 8.6%. The&nbsp;margin reached 46.2%.']],
  ]
  const AR = [
    [['لينا نور', 'ما الذي دفع نمو الإيرادات هذا العام؟'], ['عمر علي', 'ارتفعت أحجام الحاويات بنسبة 9% على الأرصفة الأربعة عشر نفسها.']],
    [['لينا نور', 'أي العملاء أسهموا أكثر؟'], ['عمر علي', 'لا نفصح عن الإيرادات حسب العميل.']],
    [['لينا نور', 'لماذا ارتفع هامش EBITDA؟'], ['عمر علي', 'نمت الإيرادات بنسبة 11.4% بينما نمت التكاليف بنسبة 8.6%. وبلغ الهامش 46.2%.']],
    [['لينا نور', 'كيف تغيّر صافي الربح؟'], ['عمر علي', 'ارتفع إلى 318 مليون دولار، مقابل 279 مليون دولار في 2024.']],
    [['لينا نور', 'ما نسبة إشغال المجمعات اللوجستية؟'], ['عمر علي', 'بلغت نسبة الإشغال 93%.']],
    [['لينا نور', 'كم وفّرت رافعات الساحات الكهربائية؟'], ['عمر علي', 'خفّضت فاتورة الوقود بمقدار 19 مليون دولار.']],
  ]

  const ipad = () => {
    const thumb = n => `<p class="hi-th${n < 3 ? ' on' : ''}"><i>${n === 1 ? '<b class="tr-tc"></b>' : ''}<b></b><b></b><b></b><b></b><b></b></i><span>${n}</span></p>`
    const e = el('figure', 'hr-ipad ui-dk', `<div class="hr-ipad-in"><div class="hi-box"><div class="hi-scr">
      <div class="hi-tabs"><span>Home</span><span>Tools</span><span class="hi-tab"><span class="hi-ic">${I.file}</span>Qantara_results_call.pdf<span class="hi-x">×</span></span></div>
      <div class="hi-tb0"><span class="hi-rt"><span class="hi-ic">${I.save}</span><span class="hi-ic">${I.print}</span><span class="hi-ic">${I.find}</span></span><i class="hi-sep"></i><span class="hi-nav"><span class="hi-ic">${I.up}</span><span class="hi-ic">${I.dn}</span><span class="hi-pn"><b>1</b> / 4</span></span><i class="hi-sep"></i><span class="hi-zm"><span class="hi-ic">${I.minus}</span><span class="hi-zv">85%</span><span class="hi-ic">${I.plus}</span></span><i class="hi-sep"></i><span class="hi-ic">${I.menu}</span></div>
      <div class="hi-rail">${[1, 2, 3, 4].map(thumb).join('')}</div>
      <div class="hi-cv"><div class="hi-sp">
        <div class="hi-pg tr-pg"><header>${COVER}<b>Qantara</b><div><h5>Results call</h5><p>12 March 2026</p></div></header>
          <h6>Growth on&nbsp;the&nbsp;same fourteen berths</h6><p>Container volumes rose 9% to&nbsp;4.82&nbsp;million TEU. Revenue reached $1.36&nbsp;billion, up&nbsp;11.4%. EBITDA was $629&nbsp;million, a&nbsp;margin of&nbsp;46.2%.</p>${table('Key figures', 0)}</div>
        <div class="hi-pg tr-pg tr-p2"><h6>CFO remarks</h6><p>Growth came from volumes, up&nbsp;9% on&nbsp;the&nbsp;same fourteen berths. Tariff reviews at&nbsp;two terminals added $22&nbsp;million.</p><h6>Questions &amp;&nbsp;answers</h6>${talk(EN)}</div>
      </div></div></div></div></div>`)
    e.setAttribute('role', 'img'); e.setAttribute('aria-label', 'A tablet with the transcript report of the results call as a PDF')
    return e
  }

  const hand = () => {
    const e = el('div', 'hr-handw ui-dk', '<div class="hr-hand"></div>'), inner = e.firstChild
    const scr = el('div', 'hp-scr', `<div class="tr-m" lang="ar" dir="rtl"><header>${COVER}<b>قنطرة</b><div><h5>مكالمة النتائج</h5><p>12 مارس 2026</p></div></header><div class="tr-mb">
      ${table('أبرز الأرقام', 1)}<h6>كلمة المدير المالي</h6><p>جاء النمو من ارتفاع أحجام المناولة بنسبة 9% على الأرصفة الأربعة عشر نفسها. وأضافت مراجعة التعرفة في محطتين 22 مليون دولار.</p>
      <h6>الأسئلة والأجوبة</h6>${talk(AR)}</div></div>`)
    const c = QUAD.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0])
    scr.style.transform = homog(390, 844, QUAD.map(([x, y]) => [c[0] + (x - c[0]) * 1.012, c[1] + (y - c[1]) * 1.012]))
    const img = new Image(); img.alt = ''; img.src = '/meridien-live/v2/hand-light.webp'
    inner.append(scr, img)
    e.setAttribute('role', 'img'); e.setAttribute('aria-label', 'A phone in hand with the same report in Arabic')
    return {el: e, page: scr.firstChild}
  }

  window.DEV = {ipad, hand}
})()
