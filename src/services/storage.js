/**
 * Key-value storage abstraction.
 * Uses localStorage on web, @capacitor/preferences on native.
 */

function isCapacitor() {
  return typeof window !== 'undefined' && window.Capacitor && window.Capacitor.isNativePlatform();
}

let Preferences = null;

async function getPreferences() {
  if (!Preferences) {
    const mod = await import('@capacitor/preferences');
    Preferences = mod.Preferences;
  }
  return Preferences;
}

export async function get(key) {
  if (isCapacitor()) {
    const prefs = await getPreferences();
    const { value } = await prefs.get({ key });
    return value;
  }
  return localStorage.getItem(key);
}

export async function set(key, value) {
  if (isCapacitor()) {
    const prefs = await getPreferences();
    await prefs.set({ key, value });
    return;
  }
  localStorage.setItem(key, value);
}

export async function remove(key) {
  if (isCapacitor()) {
    const prefs = await getPreferences();
    await prefs.remove({ key });
    return;
  }
  localStorage.removeItem(key);
}
