import * as storage from './storage.js';

const INDEX_KEY = 'downloaded-files';
const CONTENT_PREFIX = 'file-content:';
const POSITION_PREFIX = 'reading-position:';

async function getIndex() {
  const raw = await storage.get(INDEX_KEY);
  return raw ? JSON.parse(raw) : [];
}

async function saveIndex(index) {
  await storage.set(INDEX_KEY, JSON.stringify(index));
}

export async function listDownloaded() {
  return await getIndex();
}

export async function isDownloaded(fileId) {
  const index = await getIndex();
  return index.some((f) => f.id === fileId);
}

export async function saveFile(fileMeta, content) {
  await storage.set(CONTENT_PREFIX + fileMeta.id, content);
  const index = await getIndex();
  if (!index.some((f) => f.id === fileMeta.id)) {
    index.push({ id: fileMeta.id, title: fileMeta.title, sizeBytes: fileMeta.sizeBytes });
    await saveIndex(index);
  }
}

export async function getContent(fileId) {
  return await storage.get(CONTENT_PREFIX + fileId);
}

export async function deleteFile(fileId) {
  await storage.remove(CONTENT_PREFIX + fileId);
  await storage.remove(POSITION_PREFIX + fileId);
  const index = await getIndex();
  await saveIndex(index.filter((f) => f.id !== fileId));
}

export async function savePosition(fileId, scrollRatio) {
  await storage.set(
    POSITION_PREFIX + fileId,
    JSON.stringify({ scrollRatio, updatedAt: new Date().toISOString() })
  );
}

export async function getPosition(fileId) {
  const raw = await storage.get(POSITION_PREFIX + fileId);
  if (!raw) return null;
  return JSON.parse(raw);
}
