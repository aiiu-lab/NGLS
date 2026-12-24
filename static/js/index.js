'use strict';

document.documentElement.classList.add('js');

if (location.protocol === 'file:') {
  // Local file origins can block the download attribute.
  const assets = document.createElement('script');
  assets.src = 'static/js/local-files.js';
  document.head.append(assets);
}

const menu = document.querySelector('.research-menu');
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) menu.open = false;
});
document.addEventListener('keydown', event => {
  if (menu.open && event.key === 'Escape') {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});

const sceneButtons = document.querySelectorAll('.scene-picker button');
for (const button of sceneButtons) {
  button.addEventListener('click', () => {
    sceneButtons.forEach(item => item.setAttribute('aria-pressed', item === button));
    for (const img of document.querySelectorAll('.map-grid img')) {
      img.src = img.src.replace(/[^/]+?-(low|high)/, button.dataset.scene + '-$1');
      img.alt = button.textContent + img.alt.slice(img.alt.indexOf(','));
    }
  });
}

const filter = document.querySelector('#domain-filter');
const groups = [...document.querySelectorAll('.results-table tbody')];
groups.forEach((group, index) => {
  filter.add(new Option(group.querySelector('.domain').textContent, index));
});
filter.addEventListener('change', () => {
  groups.forEach((group, index) => {
    group.hidden = filter.value !== 'all' && Number(filter.value) !== index;
  });
});

const copyButton = document.querySelector('#copy-citation');
const citation = document.querySelector('#citation');
let resetCopy;
copyButton.addEventListener('click', async () => {
  const label = copyButton.querySelector('span');
  try {
    await navigator.clipboard.writeText(citation.textContent);
    label.textContent = 'Copied!';
  } catch {
    // Browsers can restrict clipboard access on plain HTTP or local files.
    const selection = window.getSelection();
    selection.selectAllChildren(citation);
    label.textContent = 'Selected';
  }
  clearTimeout(resetCopy);
  resetCopy = setTimeout(() => { label.textContent = 'Copy'; }, 2500);
});
