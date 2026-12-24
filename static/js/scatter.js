'use strict';

(() => {
  if (typeof layerProjections === 'undefined') return;
  const figure = document.querySelector('.layer-comparison');
  const canvas = figure.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const slider = figure.querySelector('#similarity');
  const button = figure.querySelector('button');
  const { low, high } = layerProjections;
  const duration = 4000;
  let position = 0;
  let frame = null;

  // Both dots and rings travel between the two Figure 1 projections.
  // The blended image uses exactly the same fraction as the scatter plot.
  function draw(t) {
    position = t;
    ctx.clearRect(-280, -224, 560, 448);
    for (const column of [0, 2]) {
      const radius = column === 0 ? 4.2 : 7.5;
      ctx.beginPath();
      for (let i = 0; i < low.length; i++) {
        const x = (1 - t) * low[i][column] + t * high[i][column];
        const y = (1 - t) * low[i][column + 1] + t * high[i][column + 1];
        ctx.moveTo(x + radius, y);
        ctx.arc(x, y, radius, 0, 2 * Math.PI);
      }
      if (column === 0) ctx.fill();
      else ctx.stroke();
    }
    figure.style.setProperty('--similarity', t);
    slider.value = t * 100;
    slider.setAttribute('aria-valuetext', t === 0 ? 'Low similarity' : t === 1 ? 'High similarity'
      : slider.value + '% of the way from low to high similarity');
  }

  function resize() {
    canvas.width = Math.round(canvas.getBoundingClientRect().width * devicePixelRatio);
    canvas.height = Math.round(canvas.width * 0.8);
    const scale = canvas.width / 560;
    ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
    ctx.fillStyle = '#0465ce';
    ctx.strokeStyle = '#d84a1f';
    ctx.lineWidth = 2.2;
    draw(position);
  }

  function updateButton() {
    const action = frame !== null ? 'Pause' : position === 1 ? 'Replay' : 'Play';
    button.querySelector('use').setAttribute('href', '#' + action.toLowerCase());
    button.querySelector('span').textContent = action;
    button.setAttribute('aria-label', action + ' low to high similarity animation');
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = null;
    updateButton();
  }

  // Start at Low and let the reader choose between dragging and playback.
  button.addEventListener('click', () => {
    if (frame !== null) return pause();
    const from = position === 1 ? 0 : position;
    const start = performance.now();
    function tick(now) {
      const u = Math.min(1, Math.max(0, now - start) / (duration * (1 - from)));
      draw(from + (1 - from) * u * u * (3 - 2 * u));
      if (u === 1) pause();
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    updateButton();
  });
  slider.addEventListener('pointerdown', pause);
  slider.addEventListener('input', () => {
    draw(slider.valueAsNumber / 100);
    pause();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });

  figure.classList.add('is-ready');
  new ResizeObserver(resize).observe(canvas);
})();
