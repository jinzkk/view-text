import { fetchManifest, downloadFile } from '../services/cloud.js';
import * as fileManager from '../services/file-manager.js';
import { navigate } from '../router.js';

export async function render(container) {
  container.innerHTML = `
    <header class="header">
      <h1 class="header__title">View Text</h1>
    </header>
    <main class="file-list">
      <div class="file-list__loading">파일 목록을 불러오는 중...</div>
    </main>
  `;

  const listEl = container.querySelector('.file-list');
  let cloudFiles = [];
  let downloadedIndex = [];

  try {
    [cloudFiles, downloadedIndex] = await Promise.all([
      fetchManifest(),
      fileManager.listDownloaded(),
    ]);
  } catch {
    downloadedIndex = await fileManager.listDownloaded();
  }

  const downloadedIds = new Set(downloadedIndex.map((f) => f.id));

  // Merge: show cloud files + any downloaded-only files
  const allFiles = [...cloudFiles];
  for (const dl of downloadedIndex) {
    if (!allFiles.some((f) => f.id === dl.id)) {
      allFiles.push(dl);
    }
  }

  if (allFiles.length === 0) {
    listEl.innerHTML = '<div class="file-list__empty">사용 가능한 파일이 없습니다.</div>';
    return;
  }

  listEl.innerHTML = '';

  for (const file of allFiles) {
    const card = document.createElement('div');
    card.className = 'file-card';

    const isLocal = downloadedIds.has(file.id);
    const position = await fileManager.getPosition(file.id);
    const pct = position ? Math.round(position.scrollRatio * 100) : null;

    card.innerHTML = `
      <div class="file-card__info">
        <div class="file-card__title">${escapeHtml(file.title)}</div>
        <div class="file-card__meta">
          ${file.sizeBytes ? formatSize(file.sizeBytes) : ''}
          ${pct !== null ? `<span class="file-card__progress">${pct}% 읽음</span>` : ''}
        </div>
      </div>
      <div class="file-card__actions"></div>
    `;

    const actionsEl = card.querySelector('.file-card__actions');

    if (isLocal) {
      const openBtn = document.createElement('button');
      openBtn.className = 'btn btn--primary';
      openBtn.textContent = '열기';
      openBtn.addEventListener('click', () => navigate(`/read/${file.id}`));
      actionsEl.appendChild(openBtn);

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn btn--danger';
      deleteBtn.textContent = '삭제';
      deleteBtn.addEventListener('click', async () => {
        await fileManager.deleteFile(file.id);
        render(container);
      });
      actionsEl.appendChild(deleteBtn);
    } else {
      const dlBtn = document.createElement('button');
      dlBtn.className = 'btn btn--secondary';
      dlBtn.textContent = '다운로드';
      dlBtn.addEventListener('click', async () => {
        dlBtn.textContent = '다운로드 중...';
        dlBtn.disabled = true;
        try {
          const content = await downloadFile(file.url);
          await fileManager.saveFile(file, content);
          render(container);
        } catch (err) {
          dlBtn.textContent = '실패 - 재시도';
          dlBtn.disabled = false;
        }
      });
      actionsEl.appendChild(dlBtn);
    }

    listEl.appendChild(card);
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
