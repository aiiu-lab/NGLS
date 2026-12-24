'use strict';

(() => {
  const section = document.querySelector('#method');
  const diagram = section.querySelector('#method-probes');
  const flow = diagram.querySelector('.probe-flow');
  const figure = section.querySelector('.method-animation');
  const play = section.querySelector('.method-play');
  const chapters = [...section.querySelectorAll('.method-chapters button')];
  const captions = section.querySelectorAll('.method-steps li');
  const slider = section.querySelector('#method-threshold');
  const count = section.querySelector('.layer-count');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const progress = t => Math.min(1, Math.max(0, t));

  // Poster, sections/method.tex. The heights and cutoff are drawing units,
  // not measured similarities. Each probe uses a different noise viewport.
  const heights = [22, 52, 16, 24, 47, 53, 25, 43, 18, 26, 50, 45, 24, 52, 27, 17, 47, 54];
  const examples = {
    1: { patch: '52 619',
      clean: [18, 57, 88, 27, 44, 76, 12, 23, 42], noisy: [29, 24, 18, 78, 49, 25, 90, 71, 37] },
    2: { patch: '362 419',
      clean: [15, 32, 20, 36, 90, 51, 26, 76, 41], noisy: [12, 35, 25, 30, 83, 48, 22, 81, 46] },
    18: { patch: '632 559',
      clean: [13, 41, 10, 35, 92, 33, 73, 46, 18], noisy: [17, 45, 12, 26, 89, 42, 78, 48, 15] }
  };

  // For intermediate layers, rearrange the closest poster example's cells
  // in pairs. These sketches stay fixed when the reader changes the cutoff.
  function illustration(layer) {
    if (examples[layer]) return examples[layer];
    const distance = i => Math.abs(heights[layer - 1] - heights[i - 1]);
    const closest = Object.keys(examples).reduce((a, b) => distance(a) <= distance(b) ? a : b);
    const offset = layer - 3;
    const shift = cells => cells.map((_, i) => cells[(i * 5 + offset) % cells.length]);
    return {
      patch: `${52 + 160 * (offset % 8)} ${50 + 170 * Math.floor(offset / 8)}`,
      clean: shift(examples[closest].clean),
      noisy: shift(examples[closest].noisy)
    };
  }

  function featureMap(tones, color, y) {
    const pixels = tones.map((tone, i) =>
      `<rect x="${13 * (i % 3)}" y="${13 * Math.floor(i / 3)}" width="12" height="12" opacity="${tone / 100}"/>`);
    return `<g transform="translate(126 ${y - 19})" fill="var(--${color})">
      <rect x="-1.5" y="-1.5" width="41" height="41" fill="white" stroke="var(--${color})"/>
      ${pixels.join('')}
    </g>`;
  }

  function wire(color, path, arrow = true) {
    return `<g color="var(--${color})">
      <path class="probe-wire" d="${path}" ${arrow ? `marker-end="url(#arrow-${color})"` : ''}/>
      <circle class="probe-pulse" r="7" visibility="hidden"/>
    </g>`;
  }

  for (const color of ['clean', 'noisy', 'score']) {
    diagram.querySelector('defs').insertAdjacentHTML('beforeend',
      `<marker id="arrow-${color}" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="9" refX="10" refY="4.5" orient="auto">
        <path d="M0 0 11 4.5 0 9 3.5 4.5Z" fill="var(--${color})"/>
      </marker>`);
  }

  function makePulse(path, start, end) {
    const dot = path.nextElementSibling;
    let length;
    return t => {
      const active = t > start && t < end;
      dot.style.visibility = active ? 'visible' : 'hidden';
      if (!active) return;
      length ??= path.getTotalLength();
      const point = path.getPointAtLength(length * (t - start) / (end - start));
      dot.setAttribute('cx', point.x);
      dot.setAttribute('cy', point.y);
    };
  }

  // The noisy map ends at x=166. Leave more than one map width before
  // the next plus sign (x=224−15). Only the clean wire crosses that gap.
  const pitch = 224;
  const rowWidth = layers => 135 + pitch * (layers - 1) + 186;
  function makeProbe(layer, column, abbreviated) {
    const { patch, clean, noisy } = illustration(layer);
    const index = abbreviated && column === 2 ? 'n' : layer;
    const x = 135 + pitch * column;
    const input = layer === 1 ? -32 : abbreviated ? -12 : 166 - pitch;
    const sub = `<tspan dy="4" font-size="68%">${index}</tspan>`;
    flow.insertAdjacentHTML('beforeend', `<g transform="translate(${x} 0)">
      ${abbreviated ? '<path stroke="var(--clean)" stroke-width="5" stroke-linecap="round" stroke-dasharray=".1 12" d="M-47 35h27"/>' : ''}
      <circle cx="0" cy="35" r="3.8" fill="var(--clean)"/>
      ${wire('clean', `M${input} 35H34`)}
      ${wire('clean', 'M0 35V92', false)}
      <svg x="45" y="143" width="42" height="42" viewBox="${patch} 126 126"><use href="#probe-noise"/></svg>
      ${wire('noisy', 'M45 164C20 164 0 146 0 124')}
      <g class="probe-plus"><circle cy="107" r="14"/><path d="M-7 107H7M0 100V114"/></g>
      ${wire('noisy', 'M14 107H34')}
      <rect class="probe-layer" x="34" y="14" width="64" height="114" rx="7"/>
      <text class="probe-index" x="66" y="79">f${sub}</text>
      ${wire('clean', 'M98 35H122')}
      ${wire('noisy', 'M98 107H122')}
      <g class="probe-maps">${featureMap(clean, 'clean', 35)}${featureMap(noisy, 'noisy', 107)}</g>
      <g class="probe-comparison">
        <path d="M145 59V83" stroke="var(--score)" stroke-dasharray="2 2" stroke-width="1.6"/>
        ${wire('score', 'M145 131V153')}
        <text class="probe-sim" x="145" y="178">sim${sub}</text>
      </g>
    </g>`);

    const group = flow.lastElementChild;
    const maps = group.querySelector('.probe-maps');
    const comparison = group.querySelector('.probe-comparison');
    const score = comparison.querySelector('text');
    const block = group.querySelector('.probe-layer');
    const plus = group.querySelector('.probe-plus');
    // Pulse timings follow the arrows above. The noisy path ends at its
    // feature map, while the next blue path starts at the clean map.
    const split = .46 * -input / (34 - input);
    const intervals = [[0, .46], [split, .42], [.14, .42], [.42, .55], [.66, .87], [.66, .87], [.25, .7]];
    const pulses = [...group.querySelectorAll('.probe-wire')].map((path, i) => makePulse(path, ...intervals[i]));
    let lastProbe, lastMeasure;

    function render(probe, measure) {
      if (probe === lastProbe && measure === lastMeasure) return;
      lastProbe = probe;
      lastMeasure = measure;
      group.style.opacity = .3 + .7 * progress(probe / .12);
      plus.style.fill = probe > .36 && probe < .58 ? '#ffbb70' : '';
      block.style.fill = probe > .45 && probe < .78 ? '#007abf' : '';
      maps.style.opacity = .2 + .8 * progress((probe - .78) / .2);
      comparison.style.opacity = .2 + .8 * progress(measure / .4);
      score.style.opacity = .2 + .8 * progress((measure - .6) / .25);
      score.style.fill = measure > .5 && measure < .99 ? 'var(--train)' : '';
      pulses.forEach((pulse, i) => pulse(i === pulses.length - 1 ? measure : probe));
    }
    return { layer, group, render };
  }

  // Aim for nine probes at 1920px and all eighteen at 3840px. Only add
  // probes if the 29-unit similarity labels will stay at least 12px tall.
  let probes = [];
  function layout() {
    const width = diagram.clientWidth;
    let visible = Math.max(3, Math.min(heights.length, Math.round(9 * section.clientWidth / 1920)));
    while (visible > 3 && width * 29 < rowWidth(visible) * 12) visible--;
    if (visible === probes.length) return;
    const abbreviated = visible < heights.length;
    diagram.setAttribute('viewBox', `0 0 ${rowWidth(visible)} 192`);
    flow.replaceChildren();
    probes = Array.from({ length: visible }, (_, i) => {
      const skip = abbreviated && i === visible - 1;
      return makeProbe(skip ? heights.length : i + 1, i, skip);
    });
    drawProbes();
    if (stage === 2) highlightLayers();
  }

  function drawProbes() {
    const probing = stage === 0 && figure.classList.contains('scoring');
    probes.forEach(({ render }, i) => {
      const probe = probing ? progress(position * probes.length - i) : 1;
      const comparing = progress(position * 5 - 2 * i / (probes.length - 1));
      render(probe, probing ? 0 : stage === 1 ? comparing : 1);
    });
  }

  function highlightLayers() {
    for (const { group, layer } of probes) {
      group.classList.toggle('selected', bars[layer - 1].classList.contains('selected'));
    }
  }

  const bars = heights.map((height, i) => {
    const bar = document.createElement('div');
    bar.innerHTML = `<i style="height:${100 * height / slider.max}%"></i><span><em>f</em><sub>${i + 1}</sub></span>`;
    section.querySelector('.score-bars').append(bar);
    return bar;
  });

  // Move the selection line across the chart without changing the reader's
  // threshold. A layer exactly on the line stays frozen.
  function select(sweep) {
    const threshold = slider.valueAsNumber;
    let total = 0;
    bars.forEach((bar, i) => {
      const train = heights[i] > threshold && i + .5 <= sweep * bars.length;
      bar.classList.toggle('selected', train);
      if (train) total++;
    });
    figure.style.setProperty('--sweep', sweep);
    highlightLayers();
    const message = `Fine-tune ${total} of ${bars.length} layers`;
    if (message !== count.textContent) count.textContent = message;
  }

  function updateThreshold() {
    const threshold = slider.valueAsNumber;
    const selected = heights.flatMap((height, i) => height > threshold ? [i + 1] : []);
    figure.style.setProperty('--threshold', 100 * threshold / slider.max + '%');
    slider.setAttribute('aria-valuetext', `${Math.round(100 * threshold / slider.max)}% of the example scale. Fine-tune ${selected.length} of ${bars.length} layers.`
      + (selected.length ? ' Selected layers ' + selected.join(', ') : ''));
  }

  const durations = [5100, 4800, 3600];
  let stage = 0;
  let position = 0;
  let frame = null;

  function setStage(index, overview = false) {
    stage = index;
    const scoring = index < 2 && !overview;
    figure.classList.toggle('scoring', scoring);
    figure.classList.toggle('measuring', index === 1);
    figure.classList.toggle('selecting', index === 2);
    if (scoring) {
      bars.forEach(bar => bar.classList.remove('selected'));
      figure.style.setProperty('--sweep', 1);
      count.textContent = bars.length + ' backbone layers';
    }
    chapters.forEach((button, i) => {
      button.setAttribute('aria-pressed', i === index);
      button.style.setProperty('--progress', i < index ? '100%' : '0%');
      captions[i].classList.toggle('is-current', i === index);
    });
  }

  function draw(t) {
    position = t;
    chapters[stage].style.setProperty('--progress', t * 100 + '%');
    drawProbes();
    // Reveal the mean scores before applying the strict cutoff.
    bars.forEach((bar, i) => {
      const amount = stage === 0 ? 0 : stage === 1 ? progress((t - .43 - .016 * i) / .27) : 1;
      bar.firstChild.style.opacity = .18 + .82 * amount;
      bar.firstChild.style.transform = `scaleY(${.6 + .4 * amount})`;
    });
    if (stage === 2) select(progress(t / .78));
  }

  function updatePlay() {
    count.setAttribute('aria-busy', frame !== null);
    const action = frame !== null ? 'Pause' : stage === 2 && position === 1 ? 'Replay' : 'Play';
    play.querySelector('use').setAttribute('href', '#' + action.toLowerCase());
    play.querySelector('span').textContent = action;
    play.setAttribute('aria-label', action + ' layer selection animation');
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = null;
    updatePlay();
  }

  function run(index, from = 0, singleStep = false) {
    cancelAnimationFrame(frame);
    setStage(index);
    const duration = durations[index];
    const start = performance.now() - from * duration;
    function tick(now) {
      const t = progress((now - start) / duration);
      if (!reducedMotion.matches || t === 1) draw(t);
      if (t < 1) frame = requestAnimationFrame(tick);
      else if (!singleStep && index < 2) run(index + 1);
      else pause();
    }
    draw(reducedMotion.matches ? 1 : from);
    if (singleStep && reducedMotion.matches) return pause();
    frame = requestAnimationFrame(tick);
    updatePlay();
  }

  play.addEventListener('click', () => {
    if (frame !== null) return pause();
    if (position === 1) run((stage + 1) % 3);
    else run(stage, position);
  });
  chapters.forEach((button, i) => button.addEventListener('click', () => run(i, 0, true)));

  function showSelection() {
    updateThreshold();
    setStage(2);
    draw(1);
    pause();
  }

  slider.addEventListener('pointerdown', showSelection);
  slider.addEventListener('input', showSelection);
  section.querySelector('.threshold-summary button').addEventListener('click', () => {
    slider.value = slider.defaultValue;
    showSelection();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  reducedMotion.addEventListener('change', () => {
    if (frame !== null) {
      draw(1);
      pause();
    }
  });

  // Start with the complete poster example visible, ready to play from step 1.
  setStage(0, true);
  updateThreshold();
  select(1);
  updatePlay();
  section.classList.add('is-ready');
  layout();
  window.addEventListener('resize', layout);
})();
