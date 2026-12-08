(function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  // Dane: Scena A (Indeks, 1990 = 100)
  const YEARS = [1990, 1995, 2000, 2005, 2010, 2015, 2020, 2024];
  const X_TICKS = [1990, 2000, 2010, 2024];
  const ENERGY = [100, 92, 88, 90, 81, 69, 54, 48];
  const TRANSPORT = [100, 107, 117, 125, 121, 120, 109, 124];

  // Dane: Scena B (Udział w emisjach z transportu drogowego)
  const VEHICLES = [
    { label: 'Samochody osobowe', value: 61, color: '#D95D24', accent: true },
    { label: 'Ciężarówki', value: 26, color: '#8C857B', accent: false },
    { label: 'Auta dostawcze', value: 11, color: '#ABA49A', accent: false },
    { label: 'Autobusy', value: 2, color: '#C7C1B7', accent: false }
  ];

  // Dane: Scena C (Zmiana emisji z transportu drogowego, 2005–2024)
  const COUNTRIES = [
    { name: 'Szwecja', value: -24, color: '#1D4ED8', leader: true },
    { name: 'Dania', value: -12, color: '#1D4ED8', leader: true },
    { name: 'Francja', value: -4, color: '#8C857B', leader: false },
    { name: 'Niemcy', value: 2, color: '#8C857B', leader: false },
    { name: 'Hiszpania', value: 9, color: '#D95D24', leader: false, high: true },
    { name: 'Polska', value: 48, color: '#D95D24', leader: false, high: true }
  ];

  const HEADER_META = {
    '2':  { title: 'Emisje z sektora energetycznego', unit: 'Indeks, 1990 = 100' },
    '3A': { title: 'Emisje z sektora energetycznego', unit: 'Indeks, 1990 = 100' },
    '3B': { title: 'Emisje z sektora energetycznego', unit: 'Indeks, 1990 = 100' },
    '4':  { title: 'Energetyka kontra transport drogowy', unit: 'Indeks, 1990 = 100' },
    '5A': { title: 'Energetyka kontra transport drogowy', unit: 'Indeks, 1990 = 100' },
    '5B': { title: 'Kto generuje emisje na drogach?', unit: 'Udział w transporcie drogowym (%)' },
    '6':  { title: 'Zmiana emisji z transportu w wybranych krajach', unit: 'Lata 2005–2024 (%)' }
  };

  const STEP_ORDER = ['2', '3A', '3B', '4', '5A', '5B', '6'];

  const graphicEl = document.getElementById('scrolly-graphic');
  const captionEl = document.getElementById('chart-caption');
  const unitEl = document.getElementById('chart-unit');
  const tooltipEl = document.getElementById('chart-tooltip');
  const sceneA = document.getElementById('scene-a');
  const sceneB = document.getElementById('scene-b');
  const sceneC = document.getElementById('scene-c');
  const stepEls = Array.from(document.querySelectorAll('.step'));
  const step5AEl = document.querySelector('[data-step="5A"]');

  let activeStep = null;
  let transportLen = 0;

  function svgEl(tag, attrs = {}, text = '') {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    if (text !== '') el.textContent = text;
    return el;
  }

  function showTooltip(e, heading, detail) {
    tooltipEl.innerHTML = `<strong style="font-weight:700;">${heading}</strong><br><span style="color:#D6D0C4;">${detail}</span>`;
    tooltipEl.style.left = `${e.clientX}px`;
    tooltipEl.style.top = `${e.clientY - 10}px`;
    tooltipEl.classList.add('visible');
  }

  function hideTooltip() {
    tooltipEl.classList.remove('visible');
  }

  // -----------------------------------------------------------------------
  // BUDOWA WYKRESÓW SVG (SCENA A, SCENA B, SCENA C)
  // -----------------------------------------------------------------------
  function buildSceneA() {
    const gridGroup = document.getElementById('scene-a-grid');
    const hitsGroup = document.getElementById('scene-a-hits');
    const base100Line = document.getElementById('baseline-100');
    const energyLine = document.getElementById('line-energy');
    const transportLine = document.getElementById('line-transport');
    const energyArea = document.getElementById('energy-area');
    const divArea = document.getElementById('scene-a-divergence');
    const energyLabel = document.getElementById('label-energy');
    const transportLabel = document.getElementById('label-transport');
    const callout3 = document.getElementById('callout-step3');

    const left = 56;
    const right = 606;
    const top = 46;
    const bottom = 434;
    const yMin = 40;
    const yMax = 135;
    const xMin = 1990;
    const xMax = 2024;

    const xPos = (yr) => left + ((yr - xMin) / (xMax - xMin)) * (right - left);
    const yPos = (val) => bottom - ((val - yMin) / (yMax - yMin)) * (bottom - top);

    gridGroup.innerHTML = '';
    hitsGroup.innerHTML = '';
    energyLabel.innerHTML = '';
    transportLabel.innerHTML = '';
    callout3.innerHTML = '';

    // Poziome linie siatki i etykiety osi Y (50, 75, 100, 125)
    [50, 75, 100, 125].forEach((val) => {
      const y = yPos(val);
      const is100 = val === 100;
      gridGroup.appendChild(svgEl('line', {
        x1: left,
        y1: y,
        x2: right,
        y2: y,
        stroke: is100 ? '#A8A298' : '#E5E0D5',
        'stroke-width': is100 ? '1.8' : '1.2'
      }));
      gridGroup.appendChild(svgEl('text', {
        x: left - 12,
        y: y + 5,
        'text-anchor': 'end',
        'font-size': '15',
        'font-weight': is100 ? '800' : '600',
        fill: is100 ? '#1A1917' : '#6E6960'
      }, String(val)));
    });

    // Pionowe linie siatki i etykiety osi X (1990, 2000, 2010, 2024)
    X_TICKS.forEach((yr) => {
      const x = xPos(yr);
      gridGroup.appendChild(svgEl('line', {
        x1: x,
        y1: top,
        x2: x,
        y2: bottom,
        stroke: '#ECE7DC',
        'stroke-width': '1'
      }));
      gridGroup.appendChild(svgEl('text', {
        x: x,
        y: bottom + 28,
        'text-anchor': 'middle',
        'font-size': '15',
        'font-weight': '600',
        fill: '#6E6960'
      }, String(yr)));
    });

    base100Line.setAttribute('x1', left);
    base100Line.setAttribute('x2', right);
    base100Line.setAttribute('y1', yPos(100));
    base100Line.setAttribute('y2', yPos(100));

    const eCoords = YEARS.map((yr, i) => ({ yr, val: ENERGY[i], x: xPos(yr), y: yPos(ENERGY[i]) }));
    const tCoords = YEARS.map((yr, i) => ({ yr, val: TRANSPORT[i], x: xPos(yr), y: yPos(TRANSPORT[i]) }));

    const ePath = eCoords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const tPath = tCoords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

    // Obszar pod krzywą energetyki (Kroki 2–3B)
    const eAreaPath =
      `${ePath} L ${eCoords[eCoords.length - 1].x.toFixed(1)} ${bottom} L ${eCoords[0].x.toFixed(1)} ${bottom} Z`;
    energyArea.setAttribute('d', eAreaPath);

    // Strefa rozbieżności między transportem a energetyką (Krok 4+)
    const divPath =
      tCoords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
      ' ' +
      [...eCoords].reverse().map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
      ' Z';
    divArea.setAttribute('d', divPath);

    energyLine.setAttribute('d', ePath);
    transportLine.setAttribute('d', tPath);

    const eLen = energyLine.getTotalLength();
    transportLen = transportLine.getTotalLength();

    energyLine.style.strokeDasharray = eLen;
    energyLine.style.strokeDashoffset = '0';

    transportLine.style.strokeDasharray = transportLen;
    transportLine.style.strokeDashoffset = transportLen;
    transportLine.style.opacity = '0';

    // Etykieta końcowa: Energetyka (−52%)
    const lastE = eCoords[eCoords.length - 1];
    energyLabel.appendChild(svgEl('circle', {
      id: 'energy-pulse',
      cx: lastE.x,
      cy: lastE.y,
      r: '7',
      fill: 'none',
      stroke: '#1D4ED8',
      'stroke-width': '2.5',
      opacity: '0'
    }));
    energyLabel.appendChild(svgEl('circle', {
      cx: lastE.x,
      cy: lastE.y,
      r: '7.5',
      fill: '#1D4ED8',
      stroke: '#F4F1EA',
      'stroke-width': '2.5'
    }));
    energyLabel.appendChild(svgEl('text', {
      x: lastE.x + 14,
      y: lastE.y - 2,
      'font-size': '16',
      'font-weight': '700',
      fill: '#1A1917'
    }, 'Energetyka'));
    energyLabel.appendChild(svgEl('text', {
      x: lastE.x + 14,
      y: lastE.y + 22,
      'font-size': '21',
      'font-weight': '800',
      fill: '#1D4ED8'
    }, '−52%'));

    // Etykieta końcowa: Transport (+24%)
    const lastT = tCoords[tCoords.length - 1];
    transportLabel.appendChild(svgEl('circle', {
      cx: lastT.x,
      cy: lastT.y,
      r: '7.5',
      fill: '#D95D24',
      stroke: '#F4F1EA',
      'stroke-width': '2.5'
    }));
    transportLabel.appendChild(svgEl('text', {
      x: lastT.x + 14,
      y: lastT.y - 2,
      'font-size': '16',
      'font-weight': '700',
      fill: '#1A1917'
    }, 'Transport'));
    transportLabel.appendChild(svgEl('text', {
      x: lastT.x + 14,
      y: lastT.y + 22,
      'font-size': '21',
      'font-weight': '800',
      fill: '#D95D24'
    }, '+24%'));

    // Adnotacja na wykresie w Kroku 3B
    const boxX = 250;
    const boxY = 104;
    callout3.appendChild(svgEl('rect', {
      x: boxX,
      y: boxY,
      width: 244,
      height: 52,
      rx: 12,
      fill: '#1A1917'
    }));
    callout3.appendChild(svgEl('text', {
      x: boxX + 122,
      y: boxY + 32,
      'text-anchor': 'middle',
      'font-size': '16',
      'font-weight': '700',
      fill: '#F4F1EA'
    }, 'Ale czy to cały obraz?'));

    // Interaktywne punkty danych dla tooltipa
    eCoords.forEach((pt) => {
      const dot = svgEl('circle', {
        cx: pt.x,
        cy: pt.y,
        r: '11',
        fill: 'transparent',
        style: 'cursor: pointer;'
      });
      dot.addEventListener('mousemove', (e) => {
        const diff = pt.val - 100;
        const sign = diff > 0 ? '+' : '';
        showTooltip(e, `Energetyka (${pt.yr} r.)`, `Indeks: ${pt.val} (${sign}${diff}% vs 1990)`);
      });
      dot.addEventListener('mouseleave', hideTooltip);
      hitsGroup.appendChild(dot);
    });

    tCoords.forEach((pt) => {
      const dot = svgEl('circle', {
        cx: pt.x,
        cy: pt.y,
        r: '11',
        fill: 'transparent',
        class: 'transport-hit',
        style: 'cursor: pointer; display: none;'
      });
      dot.addEventListener('mousemove', (e) => {
        const diff = pt.val - 100;
        const sign = diff > 0 ? '+' : '';
        showTooltip(e, `Transport drogowy (${pt.yr} r.)`, `Indeks: ${pt.val} (${sign}${diff}% vs 1990)`);
      });
      dot.addEventListener('mouseleave', hideTooltip);
      hitsGroup.appendChild(dot);
    });
  }

  function buildSceneB() {
    const container = document.getElementById('scene-b-content');
    container.innerHTML = '';

    const leftLabel = 24;
    const barStart = 230;
    const maxBarWidth = 420;
    const maxVal = 70;
    const startY = 58;
    const rowGap = 102;

    VEHICLES.forEach((v, idx) => {
      const y = startY + idx * rowGap;
      const targetWidth = Math.round((v.value / maxVal) * maxBarWidth);

      const g = svgEl('g', { class: 'bar-group' });

      g.appendChild(svgEl('text', {
        x: leftLabel,
        y: y + 29,
        'font-size': v.accent ? '18' : '16.5',
        'font-weight': v.accent ? '800' : '600',
        fill: v.accent ? '#1A1917' : '#4E4942'
      }, v.label));

      g.appendChild(svgEl('rect', {
        x: barStart,
        y: y + 2,
        width: maxBarWidth,
        height: 42,
        rx: 8,
        fill: '#E7E2D8'
      }));

      const fillRect = svgEl('rect', {
        x: barStart,
        y: y + 2,
        width: '0',
        height: 42,
        rx: 8,
        fill: v.color,
        class: 'bar-fill',
        'data-w': targetWidth
      });
      g.appendChild(fillRect);

      g.appendChild(svgEl('text', {
        x: barStart + targetWidth + 14,
        y: y + 30,
        'font-size': v.accent ? '21' : '17.5',
        'font-weight': '800',
        fill: v.accent ? '#D95D24' : '#2E2B27'
      }, `${v.value}%`));

      g.addEventListener('mousemove', (e) => {
        showTooltip(e, v.label, `Udział w emisjach z transportu drogowego: ${v.value}%`);
      });
      g.addEventListener('mouseleave', hideTooltip);

      container.appendChild(g);
    });
  }

  function buildSceneC() {
    const container = document.getElementById('scene-c-content');
    container.innerHTML = '';

    const labelX = 165;
    const plotLeft = 190;
    const plotRight = 665;
    const minVal = -30;
    const maxVal = 55;
    const topY = 48;
    const rowGap = 68;

    const valToX = (val) => plotLeft + ((val - minVal) / (maxVal - minVal)) * (plotRight - plotLeft);
    const zeroX = valToX(0);
    const euAvg = 4;
    const euAvgX = valToX(euAvg);
    const bottomY = topY + (COUNTRIES.length - 1) * rowGap + 28;

    // Pionowe linie pomocnicze (-20%, 0%, +20%, +40%)
    [-20, 0, 20, 40].forEach((tick) => {
      const x = valToX(tick);
      const isZero = tick === 0;
      container.appendChild(svgEl('line', {
        x1: x,
        y1: topY - 14,
        x2: x,
        y2: bottomY,
        stroke: isZero ? '#78716C' : '#E5E0D5',
        'stroke-width': isZero ? '2' : '1.2'
      }));
      container.appendChild(svgEl('text', {
        x: x,
        y: bottomY + 24,
        'text-anchor': 'middle',
        'font-size': '14',
        'font-weight': isZero ? '800' : '600',
        fill: isZero ? '#1A1917' : '#6E6960'
      }, `${tick > 0 ? '+' + tick : tick}%`));
    });

    // Linia średniej UE (+4%)
    container.appendChild(svgEl('line', {
      x1: euAvgX,
      y1: topY - 18,
      x2: euAvgX,
      y2: bottomY,
      stroke: '#4E4942',
      'stroke-width': '1.6',
      'stroke-dasharray': '5 4'
    }));
    container.appendChild(svgEl('text', {
      x: euAvgX + 8,
      y: topY - 10,
      'font-size': '13.5',
      'font-weight': '700',
      fill: '#2E2B27'
    }, 'Średnia UE (+4%)'));

    COUNTRIES.forEach((c, idx) => {
      const cy = topY + idx * rowGap + 6;
      const targetX = valToX(c.value);
      const isPositive = c.value >= 0;
      const sign = c.value > 0 ? '+' : '';

      const g = svgEl('g', { class: 'lollipop-group' });

      g.appendChild(svgEl('rect', {
        x: 12,
        y: cy - 24,
        width: plotRight + 65,
        height: 48,
        rx: 8,
        class: 'lollipop-hover-bg'
      }));

      g.appendChild(svgEl('text', {
        x: labelX,
        y: cy + 6,
        'text-anchor': 'end',
        'font-size': '16.5',
        // Kolor etykiety odpowiada kierunkowi zmiany danego kraju, aby od razu łączyć nazwę z wynikiem
        'font-weight': c.leader || c.high ? '700' : '600',
        fill: c.leader ? '#1D4ED8' : (c.high ? '#D95D24' : '#2E2B27')
      }, c.name));

      const stem = svgEl('line', {
        x1: zeroX,
        y1: cy,
        x2: zeroX,
        y2: cy,
        stroke: c.color,
        'stroke-width': c.leader || c.high ? '6.5' : '4.5',
        'stroke-linecap': 'round',
        class: 'lollipop-stem',
        'data-x2': targetX
      });
      g.appendChild(stem);

      const dot = svgEl('circle', {
        cx: zeroX,
        cy: cy,
        r: c.leader || c.high ? '8.5' : '6.5',
        fill: c.color,
        stroke: '#F4F1EA',
        'stroke-width': '2',
        class: 'lollipop-dot',
        'data-cx': targetX
      });
      g.appendChild(dot);

      const valTextX = isPositive ? targetX + 14 : targetX - 14;
      const valAnchor = isPositive ? 'start' : 'end';
      g.appendChild(svgEl('text', {
        x: valTextX,
        y: cy + 6,
        'text-anchor': valAnchor,
        'font-size': '16',
        'font-weight': '800',
        fill: c.leader ? '#1D4ED8' : (c.high ? '#D95D24' : '#2E2B27')
      }, `${sign}${c.value}%`));

      g.addEventListener('mousemove', (e) => {
        showTooltip(e, `${c.name} (2005–2024)`, `Zmiana emisji z transportu: ${sign}${c.value}%`);
      });
      g.addEventListener('mouseleave', hideTooltip);

      container.appendChild(g);
    });
  }

  // -----------------------------------------------------------------------
  // PRZEŁĄCZANIE KROKÓW (2, 3A, 3B, 4, 5A, 5B, 6)
  // -----------------------------------------------------------------------
  function setStep(stepId) {
    if (stepId === activeStep) return;
    activeStep = stepId;

    const currentIdx = STEP_ORDER.indexOf(stepId);
    const idx5A = STEP_ORDER.indexOf('5A');

    stepEls.forEach((el) => {
      el.classList.toggle('is-active', el.dataset.step === stepId);
    });

    if (step5AEl) {
      step5AEl.classList.toggle('is-dismissed', currentIdx > idx5A);
    }

    graphicEl.classList.toggle('is-dimmed', stepId === '5A');

    const meta = HEADER_META[stepId];
    if (meta) {
      captionEl.textContent = meta.title;
      unitEl.textContent = meta.unit;
    }
    hideTooltip();

    const showA = stepId === '2' || stepId === '3A' || stepId === '3B' || stepId === '4' || stepId === '5A';
    sceneA.classList.toggle('is-visible', showA);
    sceneB.classList.toggle('is-visible', stepId === '5B');
    sceneC.classList.toggle('is-visible', stepId === '6');

    if (showA) {
      const base100 = document.getElementById('baseline-100');
      const callout = document.getElementById('callout-step3');
      const pulse = document.getElementById('energy-pulse');
      const tLine = document.getElementById('line-transport');
      const tLabel = document.getElementById('label-transport');
      const eArea = document.getElementById('energy-area');
      const divArea = document.getElementById('scene-a-divergence');
      const tHits = sceneA.querySelectorAll('.transport-hit');

      const showTransport = stepId === '4' || stepId === '5A';

      base100.setAttribute('opacity', stepId === '2' ? '0' : '1');
      callout.setAttribute('opacity', stepId === '3B' ? '1' : '0');
      eArea.setAttribute('opacity', showTransport ? '0' : '1');

      if (pulse) {
        pulse.classList.toggle('pulse-ring', stepId === '3B');
        pulse.setAttribute('opacity', stepId === '3B' ? '0.8' : '0');
      }

      tLine.style.strokeDashoffset = showTransport ? '0' : transportLen;
      tLine.style.opacity = showTransport ? '1' : '0';
      tLabel.setAttribute('opacity', showTransport ? '1' : '0');
      divArea.setAttribute('opacity', showTransport ? '1' : '0');
      tHits.forEach((hit) => {
        hit.style.display = showTransport ? 'block' : 'none';
      });
    }

    if (stepId === '5B') {
      requestAnimationFrame(() => {
        sceneB.querySelectorAll('.bar-fill').forEach((bar) => {
          bar.setAttribute('width', bar.dataset.w);
        });
      });
    } else {
      sceneB.querySelectorAll('.bar-fill').forEach((bar) => {
        bar.setAttribute('width', '0');
      });
    }

    if (stepId === '6') {
      requestAnimationFrame(() => {
        sceneC.querySelectorAll('.lollipop-stem').forEach((s) => {
          s.setAttribute('x2', s.dataset.x2);
        });
        sceneC.querySelectorAll('.lollipop-dot').forEach((d) => {
          d.setAttribute('cx', d.dataset.cx);
        });
      });
    }
  }

  // -----------------------------------------------------------------------
  // DETEKCJA SCROLLA (100% VANILLA JS)
  // -----------------------------------------------------------------------
  let ticking = false;

  function updateOnScroll() {
    ticking = false;

    const targetY = window.innerHeight * 0.5;
    let closestStep = '2';
    let minDist = Infinity;

    stepEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const dist = Math.abs(center - targetY);
      if (dist < minDist) {
        minDist = dist;
        closestStep = el.dataset.step;
      }
    });

    setStep(closestStep);
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateOnScroll);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    buildSceneA();
    buildSceneB();
    buildSceneC();
    setStep('2');
    updateOnScroll();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  });
})();
