import { defaultZones, type Zone } from './data';
const key = 'gym-platform-data-v1';
export function loadZones(): Zone[] {
  try { const saved = localStorage.getItem(key); return saved ? JSON.parse(saved) as Zone[] : structuredClone(defaultZones); }
  catch { return structuredClone(defaultZones); }
}
export function saveZones(zones: Zone[]): boolean {
  try { localStorage.setItem(key, JSON.stringify(zones)); return true; }
  catch { alert('保存失败，浏览器存储空间可能不足，请使用较小的图片。'); return false; }
}
