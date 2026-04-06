export function createProgressBar() {
  const wrapper = document.createElement('div');
  wrapper.className = 'progress-bar';

  const fill = document.createElement('div');
  fill.className = 'progress-bar__fill';

  const label = document.createElement('span');
  label.className = 'progress-bar__label';
  label.textContent = '0%';

  wrapper.appendChild(fill);
  wrapper.appendChild(label);

  return {
    el: wrapper,
    update(ratio) {
      const pct = Math.round(ratio * 100);
      fill.style.width = `${pct}%`;
      label.textContent = `${pct}%`;
    },
  };
}
