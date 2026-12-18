/* 소셜링 대시보드 공통: 월간 성과보고 (자동 분석 + 시트 코멘트) */
(function () {
  const R = window.SR;
  const { el, clean } = R;

  /* ---------- 시트 '월간 성과보고' 탭 읽기 ----------
     제목 줄: 월 | 프로젝트 | 구분 | 내용 | 작성자(선택)
     월: 2026-11 / 2026.11 / 2026년 11월
     구분: 성과 · 이슈 · 개선(또는 계획·액션) */
  const KIND = (s) => (/성과|잘|좋|good/i.test(s) ? 'good' : /이슈|문제|리스크|위험|issue/i.test(s) ? 'issue' : 'todo');
  R.parseReportNotes = function (grid) {
    const hi = grid.findIndex((r) => { const c = r.map(clean); return c.includes('내용') && c.some((x) => x.startsWith('프로젝트')); });
    if (hi < 0) return [];
    const h = grid[hi].map(clean); const i = (t) => h.findIndex(t);
    const I = { m: i((c) => c === '월' || c.startsWith('보고 월') || c === '기준 월'), p: i((c) => c.startsWith('프로젝트')), k: i((c) => c === '구분'), t: i((c) => c === '내용'), w: i((c) => /작성|담당/.test(c)) };
    const out = [];
    for (const r of grid.slice(hi + 1)) {
      const text = clean(r[I.t]); if (!text) continue;
      const mm = String(r[I.m] || '').match(/(\d{4})\D{1,3}(\d{1,2})/); if (!mm) continue;
      out.push({ month: `${mm[1]}-${String(+mm[2]).padStart(2, '0')}`, project: clean(r[I.p]) || '종합', kind: KIND(clean(r[I.k])), text, who: I.w >= 0 ? clean(r[I.w]) : '' });
    }
    return out;
  };

  /* ---------- 문구 도우미 ---------- */
  R.mom = (a, b) => (a != null && b ? a / b - 1 : null);
  R.sp = (d, digits = 0) => (d == null ? '—' : (d >= 0 ? '+' : '−') + Math.abs(d * 100).toFixed(digits) + '%');
  R.spp = (d) => (d == null ? '—' : (d >= 0 ? '+' : '−') + Math.abs(d * 100).toFixed(2) + '%p');

  const KL = { good: '주요 성과', issue: '이슈', todo: '개선 필요점' };
  const statusOf = (items) => {
    const g = items.filter((x) => x.kind === 'good').length, b = items.filter((x) => x.kind === 'issue').length;
    if (b > g) return ['주의', 'st-bad']; if (g > b) return ['양호', 'st-ok']; return ['보합', 'st-flat'];
  };
  function metricTable(rows) {
    const t = el('table', 'mt'); const th = el('tr'); ['지표', '이번 달', '전월', '증감', '최근 3개월 평균'].forEach((x, j) => th.appendChild(el('th', j === 0 ? 'l' : j === 4 ? 'wide-col' : null, x)));
    const thead = el('thead'); thead.appendChild(th); const tb = el('tbody');
    rows.forEach((r) => {
      const tr = el('tr'); const f = (v) => (v == null || isNaN(v) ? '—' : r.f(r.rate || Math.abs(v) < 10 ? v : Math.round(v)));
      const d = el('td');
      if (r.cur != null && r.prev != null && (r.rate || r.prev !== 0)) {
        const ch = r.rate ? r.cur - r.prev : r.cur / r.prev - 1; const good = r.lower ? ch <= 0 : ch >= 0;
        d.className = Math.abs(ch) < 1e-9 ? 'flat' : good ? 'up' : 'down'; d.textContent = r.rate ? R.spp(ch) : R.sp(ch, 1);
      } else { d.textContent = '—'; d.className = 'flat'; }
      tr.append(el('td', 'l', r.label), el('td', 'b', f(r.cur)), el('td', null, f(r.prev)), d, el('td', 'wide-col', f(r.avg)));
      tb.appendChild(tr);
    });
    t.append(thead, tb); const w = el('div', 'tw'); w.appendChild(t); return w;
  }
  function insightCols(items) {
    const wrap = el('div', 'ins');
    ['good', 'issue', 'todo'].forEach((k) => {
      const col = el('div', 'ins-col k-' + k); col.appendChild(el('h4', null, KL[k]));
      const ul = el('ul'); const xs = items.filter((x) => x.kind === k).sort((a, b) => (a.src === b.src ? (b.score || 0) - (a.score || 0) : a.src === 'manual' ? -1 : 1));
      if (!xs.length) ul.appendChild(el('li', 'none', k === 'issue' ? '특이 이슈 없음' : '—'));
      xs.forEach((x) => { const li = el('li', x.src === 'manual' ? 'man' : null); li.appendChild(el('span', null, x.text)); if (x.src === 'manual') li.appendChild(el('em', null, x.who ? '코멘트 · ' + x.who : '담당자 코멘트')); ul.appendChild(li); });
      col.appendChild(ul); wrap.appendChild(col);
    });
    return wrap;
  }

  /* ---------- 그리기 ----------
     opt = { root, month, months(선택지), onMonth, title, projects: [{ name, c, alias:RegExp, metrics, items, empty }], notes } */
  R.renderReport = function (opt) {
    const { root, month } = opt;
    const notes = (opt.notes || []).filter((n) => n.month === month);
    const used = new Set();
    const projects = opt.projects.map((p) => {
      const man = notes.filter((n) => !used.has(n) && p.alias.test(n.project)).map((n) => { used.add(n); return { kind: n.kind, text: n.text, who: n.who, src: 'manual' }; });
      return { ...p, items: [...man, ...(p.items || []).map((x) => ({ ...x, src: 'auto' }))] };
    });
    const overall = notes.filter((n) => !used.has(n) && /종합|전체|공통/.test(n.project)); overall.forEach((n) => used.add(n));
    // 시트에만 있는 프로젝트(예: 인플루언서 시딩)는 코멘트 카드로 따로 보여줌
    d3.groups(notes.filter((n) => !used.has(n)), (n) => n.project).forEach(([name, ns]) => projects.push({ name, c: '#8a8f96', metrics: [], items: ns.map((n) => ({ kind: n.kind, text: n.text, who: n.who, src: 'manual' })), manualOnly: true }));

    /* 머리 */
    const head = el('div', 'card rep-head');
    const top = el('div', 'card-h');
    const ttl = el('div'); ttl.append(el('div', 'eyebrow', 'MONTHLY REPORT'), el('h2', 'rep-title', opt.title(month)));
    const ctl = el('div', 'rep-ctl');
    const sel = el('select'); sel.setAttribute('aria-label', '보고 월'); opt.months.slice().reverse().forEach((m) => sel.appendChild(new Option(R.mdot(m), m, false, m === month))); sel.onchange = () => opt.onMonth(sel.value);
    const pr = el('button', 'pbtn', '인쇄 · PDF 저장'); pr.type = 'button'; pr.onclick = () => window.print();
    ctl.append(sel, pr); top.append(ttl, ctl); head.appendChild(top);
    const chips = el('div', 'rep-chips');
    projects.filter((p) => !p.manualOnly).forEach((p) => { const c = el('a', 'chip'); c.href = '#rp-' + p.name; c.onclick = (e) => { e.preventDefault(); document.getElementById('rp-' + p.name)?.scrollIntoView({ behavior: 'smooth' }); }; const [s, cls] = p.empty ? ['기록 없음', 'st-flat'] : statusOf(p.items); c.style.setProperty('--c', p.c); c.append(el('i'), el('span', null, p.name), el('b', cls, s)); chips.appendChild(c); });
    head.appendChild(chips);

    /* 종합 요약 */
    const sum = el('div', 'card rep-sum'); sum.appendChild(el('h2', null, '한눈에 보기'));
    const auto = projects.flatMap((p) => p.items.filter((x) => x.src === 'auto').map((x) => ({ ...x, text: `[${p.name}] ${x.text}` })));
    const pickTop = (k, n) => auto.filter((x) => x.kind === k).sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, n);
    const sItems = [...overall.map((n) => ({ kind: n.kind, text: n.text, who: n.who, src: 'manual' })), ...pickTop('good', 3), ...pickTop('issue', 3), ...pickTop('todo', 3)];
    sum.appendChild(insightCols(sItems));
    const miss = projects.filter((p) => p.empty && !p.manualOnly);
    if (miss.length) sum.appendChild(el('p', 'rep-miss', '이 달 기록 없음: ' + miss.map((p) => `${p.name}${p.last ? ` (마지막 ${R.mdot(p.last)})` : ''}`).join(' · ') + ' — 시트 입력 여부를 확인해 주세요.'));

    /* 프로젝트별 */
    const grid = el('div', 'rep-grid');
    projects.forEach((p) => {
      const c = el('div', 'card proj'); c.id = 'rp-' + p.name; c.style.setProperty('--c', p.c);
      const h = el('div', 'card-h'); const t = el('h2'); t.append(el('i', 'dot'), document.createTextNode(p.name));
      const [s, cls] = p.empty ? ['기록 없음', 'st-flat'] : statusOf(p.items); h.append(t, el('span', 'pill ' + cls, s)); c.appendChild(h);
      if (p.sub) c.appendChild(el('p', 'sub', p.sub));
      if (p.empty) { c.appendChild(el('div', 'empty', p.empty)); if (p.items.length) c.appendChild(insightCols(p.items)); }
      else { if (p.metrics && p.metrics.length) c.appendChild(metricTable(p.metrics)); if (p.extra) c.appendChild(p.extra); c.appendChild(insightCols(p.items)); }
      if (p.empty && p.extra) c.appendChild(p.extra);
      grid.appendChild(c);
    });
    const foot = el('p', 'rep-foot', '자동 분석: 시트 수치로 전월·최근 3개월 평균과 비교해 ±10% 이상 변한 지표, 눈에 띄는 콘텐츠·캠페인을 골라 적어요. 담당자 코멘트: 구글 시트 \'월간 성과보고\' 탭에 적은 내용이 맨 위에 붙어요.');
    root.replaceChildren(head, sum, grid, foot);
    return { projects, overall: sItems };
  };
})();
