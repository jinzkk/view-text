import * as fileManager from '../services/file-manager.js';
import { createProgressBar } from '../components/progress-bar.js';
import { navigate } from '../router.js';

export async function render(container, params) {
  const { fileId } = params;

  const progressBar = createProgressBar();

  container.innerHTML = '';

  // Header
  const header = document.createElement('header');
  header.className = 'header reader-header';
  header.innerHTML = `
    <button class="btn btn--back" id="back-btn">← 목록</button>
    <span class="header__title reader-header__title" id="reader-title">로딩 중...</span>
    <span class="reader-header__pct" id="reader-pct">0%</span>
  `;
  container.appendChild(header);

  // Progress bar
  container.appendChild(progressBar.el);

  // Reader pane
  const readerPane = document.createElement('div');
  readerPane.className = 'reader-pane';
  readerPane.textContent = '파일을 불러오는 중...';
  container.appendChild(readerPane);

  // Back button
  header.querySelector('#back-btn').addEventListener('click', () => navigate('/'));

  // Load content
  const content = await fileManager.getContent(fileId);
  if (!content) {
    readerPane.textContent = '파일을 찾을 수 없습니다.';
    return;
  }

  // Get file title from downloaded index
  const downloaded = await fileManager.listDownloaded();
  const fileMeta = downloaded.find((f) => f.id === fileId);
  if (fileMeta) {
    header.querySelector('#reader-title').textContent = fileMeta.title;
  }

  // Render text
  readerPane.textContent = content;

  // Scroll position restore
  const savedPosition = await fileManager.getPosition(fileId);

  // Wait for layout to settle, then restore position
  await document.fonts.ready;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (savedPosition && savedPosition.scrollRatio > 0) {
        const maxScroll = readerPane.scrollHeight - readerPane.clientHeight;
        readerPane.scrollTop = savedPosition.scrollRatio * maxScroll;
      }
      updateProgress();
    });
  });

  // Scroll tracking
  const pctLabel = header.querySelector('#reader-pct');

  function getScrollRatio() {
    const maxScroll = readerPane.scrollHeight - readerPane.clientHeight;
    if (maxScroll <= 0) return 1;
    return Math.min(1, Math.max(0, readerPane.scrollTop / maxScroll));
  }

  function updateProgress() {
    const ratio = getScrollRatio();
    progressBar.update(ratio);
    pctLabel.textContent = `${Math.round(ratio * 100)}%`;
  }

  // Throttled save
  let saveTimer = null;
  function schedulePositionSave() {
    if (saveTimer) return;
    saveTimer = setTimeout(() => {
      saveTimer = null;
      const ratio = getScrollRatio();
      fileManager.savePosition(fileId, ratio);
    }, 500);
  }

  readerPane.addEventListener('scroll', () => {
    updateProgress();
    schedulePositionSave();
  }, { passive: true });
}
