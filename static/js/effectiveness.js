'use strict';

(() => {
  // Cityscapes → Foggy Cityscapes, Table 1. The published reductions use
  // more precision than the parameter counts shown in millions.
  const methods = {
    DRU:  { detector: 'Deformable DETR', full: 39.8, ngls: 0.8,  params: 97.9, memory: 20.6, ap: [42.9, 43.8] },
    PETS: { detector: 'Faster R-CNN',    full: 43.8, ngls: 2.9,  params: 93.3, memory: 3,    ap: [40.1, 42.2] },
    IRG:  { detector: 'Faster R-CNN',    full: 60.3, ngls: 33.5, params: 44.4, memory: 11.9, ap: [37.2, 37.2] },
    CAT:  { detector: 'Faster R-CNN',    full: 45.5, ngls: 12.8, params: 71.8, memory: 4.45, ap: [51.8, 50.4] }
  };

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  // Keep playback local to each figure so one comparison can continue
  // animating while the reader changes the other.
  function setupComparison(picker, getSelection) {
    const buttons = picker.querySelectorAll('button');
    const figure = document.getElementById(picker.getAttribute('aria-controls'));
    const grid = figure.querySelector('.parameter-grid > svg');
    const [background, trainable] = grid.querySelectorAll('path');
    const [fullCount, selectedCount] = figure.querySelectorAll('.parameter-counts strong');
    const summary = figure.querySelector('[aria-live]');
    const [params, memory, accuracy] = figure.querySelectorAll('dd');
    const apPair = figure.querySelector('dt span');
    const replay = figure.querySelector('.grid-controls button');
    // Keep the number of columns fixed so existing cells stay in the same row.
    const columns = grid.viewBox.baseVal.width / 10;
    let current, previous, target, frame;

    // One 10-unit cell represents 0.1M parameters. Fill complete rows first.
    function cells(count) {
      const y = Math.floor(count / columns) * 10;
      const x = (count % columns) * 10;
      return `M0 0H${columns * 10}V${y}H${x}v10H0Z`;
    }

    function render(values) {
      const { total, selected } = values;
      if (current?.total !== total) {
        // Reserve space for a partial row as the detector size changes.
        const height = (total / columns + 1) * 10;
        grid.setAttribute('viewBox', `0 0 ${columns * 10} ${height}`);
        background.setAttribute('d', cells(total));
        fullCount.textContent = (total / 10).toFixed(1) + 'M';
      }
      if (current?.selected !== selected) {
        trainable.setAttribute('d', cells(selected));
        selectedCount.textContent = (selected / 10).toFixed(1) + 'M';
      }
      if (apPair) {
        const { before, after } = values;
        const change = (after - before) / 10;
        const sign = change < 0 ? '−' : change > 0 ? '+' : '';
        params.textContent = '−' + (values.params / 10).toFixed(1) + '%';
        const percent = values.memory / 100;
        const endpoint = values.memory === previous?.memory || values.memory === target.memory;
        memory.textContent = '−' + (endpoint ? percent : percent.toFixed(2)) + '%';
        apPair.textContent = (before / 10).toFixed(1) + ' → ' + (after / 10).toFixed(1);
        accuracy.textContent = sign + Math.abs(change).toFixed(1) + ' points';
        accuracy.classList.toggle('no-gain', change <= 0);
      }
      current = values;
    }

    function finish() {
      cancelAnimationFrame(frame);
      render(target);
      summary.setAttribute('aria-busy', 'false');
    }

    function animate() {
      cancelAnimationFrame(frame);
      // Announce the final result once, without reading every animation frame.
      summary.setAttribute('aria-busy', 'true');
      render(previous);
      const start = performance.now();
      const keys = Object.keys(target);
      // Step both AP scores together. Rounding them independently can make
      // the displayed difference briefly reverse direction by 0.1 points.
      const apSteps = apPair && Math.max(
        Math.abs(target.before - previous.before),
        Math.abs(target.after - previous.after)
      );
      function draw(now) {
        const t = Math.max(0, (now - start) / 900);
        if (t >= 1) return finish();
        const eased = t * t * (3 - 2 * t);
        const apProgress = apSteps ? Math.round(eased * apSteps) / apSteps : eased;
        const values = {};
        for (const key of keys) {
          const progress = key === 'before' || key === 'after' ? apProgress : eased;
          values[key] = Math.round(previous[key] + (target[key] - previous[key]) * progress);
        }
        render(values);
        frame = requestAnimationFrame(draw);
      }
      frame = requestAnimationFrame(draw);
    }

    function select(button) {
      if (target && button.getAttribute('aria-pressed') === 'true') return;
      const { full, tuned, label, ...metrics } = getSelection(figure, button.textContent);
      buttons.forEach(item => item.setAttribute('aria-pressed', item === button));

      // When interrupted, start from the actual visible frame.
      previous = current;
      target = { total: Math.round(full * 10), selected: Math.round(tuned * 10), ...metrics };
      grid.setAttribute('aria-label', `${label} updates ${target.selected} of ${target.total} squares. The rest are frozen.`);
      replay.disabled = !previous;
      if (previous && !reducedMotion.matches) animate();
      else finish();
    }

    select(buttons[0]);
    for (const button of buttons) {
      button.addEventListener('click', () => select(button));
    }
    replay.addEventListener('click', animate);
    window.addEventListener('beforeprint', finish);
    reducedMotion.addEventListener('change', finish);
  }

  setupComparison(document.querySelector('.block-picker'), (figure, name) => {
    const rows = [...figure.querySelectorAll('.selection-chart tbody tr')];
    const row = rows.find(item => item.cells[0].textContent === name);
    rows.forEach(item => item.classList.toggle('is-selected', item === row));
    const tuned = parseFloat(row.cells[1].textContent);
    const label = `PETS (${name}, AP50 ${row.cells[2].textContent})`;
    return { full: methods.PETS.full, tuned, label };
  });

  setupComparison(document.querySelector('.method-picker'), (figure, name) => {
    const data = methods[name];
    figure.querySelector('h3').textContent = name + ' with ' + data.detector;
    // Animate in tenths, except for memory where CAT reports two decimals.
    return {
      full: data.full, tuned: data.ngls, label: name + ' with NGLS',
      params: Math.round(data.params * 10),
      memory: Math.round(data.memory * 100),
      before: Math.round(data.ap[0] * 10),
      after: Math.round(data.ap[1] * 10)
    };
  });
})();
