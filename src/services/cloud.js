const MANIFEST_URL = import.meta.env.VITE_MANIFEST_URL || '/manifest.json';

export async function fetchManifest() {
  const res = await fetch(MANIFEST_URL);
  if (!res.ok) throw new Error(`Failed to fetch manifest: ${res.status}`);
  const data = await res.json();
  return data.files || [];
}

export async function downloadFile(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to download file: ${res.status}`);
  return await res.text();
}
