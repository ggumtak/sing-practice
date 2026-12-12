/* Loaded only by the manual transfer controls. ZIP v2 keeps the existing
   songdiary.json + audio/ layout. No account, network or device APIs here. */
const manifestLimit = 32 * 1024 * 1024;
const object = x => x && typeof x === 'object' && !Array.isArray(x);
const validId = x => typeof x === 'string' && /^[\w.-]{1,180}$/.test(x) && !(x in Object.prototype);
function requireValid(ok) { if (!ok) throw new Error('backup-format'); }

export async function pack(snapshot, extension, progress) {
  const files = [], audio = Object.create(null);
  let size = 0;
  for (const day of Object.values(snapshot.days)) for (const r of day.recs) {
    if (!validId(r.aud)) throw new Error('missing-audio');
    if (audio[r.aud]) continue;
    // Keep Blob references, never materialize a whole recording or unrelated audio.
    const a = await SD.Store.get('audio', r.aud);
    if (!a?.blob?.size || (a.size && a.blob.size !== a.size)) throw new Error('missing-audio');
    const mime = a.mime || a.blob.type || r.mime || 'audio/mpeg';
    const name = 'audio/' + r.aud + '.' + extension(mime);
    audio[r.aud] = { file: name, mime, size: a.blob.size, name: a.name || '' };
    files.push({ name, data: a.blob });
    size += a.blob.size;
    if (size >= 0xffffffff) throw new Error('zip-size');
  }
  const manifest = new Blob([JSON.stringify({ ...snapshot, audio })]);
  if (manifest.size > manifestLimit) throw new Error('zip-size');
  files.unshift({ name: 'songdiary.json', data: manifest });
  return SD.makeZip(files, progress);
}

export async function unpack(file) {
  const head = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  let meta = file, zip, base = '';
  if (head[0] === 0x50 && head[1] === 0x4b) {
    zip = await SD.readZip(file);
    // A user may have re-zipped the containing folder instead of its contents.
    const names = [...zip.keys()].filter(n => /(^|\/)songdiary\.json$/.test(n) && !n.startsWith('__MACOSX/'));
    requireValid(names.length === 1);
    base = names[0].slice(0, -'songdiary.json'.length);
    meta = await zip.get(names[0]).read();
  }
  requireValid(meta.size && meta.size <= manifestLimit);
  const text = new TextDecoder('utf-8', { fatal: true }).decode(await meta.arrayBuffer());
  const data = JSON.parse(text, (k, v) => {
    requireValid(!['__proto__', 'constructor', 'prototype'].includes(k));
    return v;
  });
  requireValid(data?.app === 'songdiary' && [undefined, 1, 2].includes(data.v) && object(data.days));
  requireValid(data.settings == null || object(data.settings));
  if (data.settings?.drills != null) requireValid(Array.isArray(data.settings.drills) &&
    data.settings.drills.every(d => object(d) && validId(d.id)));
  requireValid(data.audio == null || (zip && object(data.audio)));
  const files = new Set(), entries = new Map(), referenced = new Set(), ids = new Set();
  const strings = (item, keys) => keys.every(k => item[k] == null || typeof item[k] === 'string');
  for (const [date, day] of Object.entries(data.days)) {
    requireValid(/^\d{4}-\d\d-\d\d$/.test(date) && new Date(date).toISOString().startsWith(date));
    requireValid(object(day) && (!day.date || day.date === date));
    requireValid(strings(day, ['memo','goal','next']));
    if (day.drills != null) requireValid(object(day.drills) && Object.keys(day.drills).every(validId));
    for (const list of ['songs','good','bad','fb','recs']) {
      if (day[list] == null) continue;
      requireValid(Array.isArray(day[list]) && day[list].every(x => object(x) && validId(x.id)));
    }
    for (const s of day.songs || []) requireValid(strings(s, ['title','artist','tone','note']));
    for (const k of ['good','bad','fb']) for (const item of day[k] || []) requireValid(strings(item, ['text','tag','from']));
    for (const r of day.recs || []) {
      requireValid(!zip || validId(r.aud));
      requireValid(strings(r, ['title','song','songTitle','src','mime','note']));
      if (r.tags != null) requireValid(Array.isArray(r.tags) && r.tags.every(t => typeof t === 'string'));
      for (const k of ['at','size','dur']) if (r[k] != null) requireValid(Number.isFinite(r[k]) && r[k] >= 0);
      requireValid(!ids.has(r.id) && (!r.aud || validId(r.aud)));
      ids.add(r.id);
      if (r.aud) referenced.add(r.aud);
      if (r.marks != null) requireValid(Array.isArray(r.marks) && r.marks.every(m =>
        object(m) && strings(m, ['text']) && validId(m.id) && Number.isFinite(m.t) && m.t >= 0));
    }
  }
  for (const [key, a] of Object.entries(data.audio || {})) {
    requireValid(referenced.has(key) && object(a) && /^audio\/[^/]+$/.test(a.file));
    requireValid(typeof a.file === 'string' && !files.has(a.file));
    files.add(a.file);
    requireValid(a.name == null || typeof a.name === 'string');
    const ent = zip.get(base + a.file);
    requireValid(ent?.size && (a.size == null || ent.size === a.size));
    requireValid(a.mime === undefined || (typeof a.mime === 'string' && /^audio\/[a-z0-9.+-]+(?:;.*)?$/i.test(a.mime)));
    entries.set(key, { ent, meta: a });
  }
  if (zip) requireValid(entries.size === referenced.size);
  return { data, entries, format: (zip ? 'ZIP' : 'JSON') + ' v' + (data.v || 1) };
}

/* A collision is a byte comparison, not a timestamp or filename comparison.
   Resolve each file once, including when several rows share the same Blob. */
export async function reconcile({ data, entries }, currentDays, fingerprint, progress) {
  const audio = [], reuse = [], resolved = new Map();
  const taken = new Set(await SD.Store.keys('audio'));
  const records = new Map(), owners = new Map(), incoming = new Map(), reserved = new Set();
  function link(map, r) {
    if (!r.aud) return;
    if (!map.has(r.aud)) map.set(r.aud, new Set());
    map.get(r.aud).add(r.id);
  }
  for (const day of Object.values(currentDays)) for (const r of day.recs) {
    records.set(r.id, r);
    link(owners, r);
  }
  for (const day of Object.values(data.days)) for (const r of day.recs || []) {
    reserved.add(r.id);
    link(incoming, r);
  }
  let conflicts = 0, duplicates = 0, added = 0, missing = 0;
  for (const [key, ids] of incoming) {
    const entry = entries.get(key);
    if (entry) progress(resolved.size + 1, entries.size);
    const raw = entry && await entry.ent.read(); // CRC and length, even on re-import
    // The same probing order for text and ZIP lets a matching full backup
    // repair a missing file, including a placeholder moved aside by a collision.
    for (let i = 0; ; i++) {
      const dest = i ? 'a_' + fingerprint([key, i]) : key;
      if (i && incoming.has(dest)) continue;
      const local = owners.get(dest);
      if (!taken.has(dest)) {
        // Never let an unrelated text-only row start playing the new sound.
        if (local && ![...local].every(id => ids.has(id))) continue;
        if (raw) {
          const { mime = 'audio/mpeg', name = '' } = entry.meta;
          audio.push([dest, { blob: raw.slice(0, raw.size, mime), size: raw.size, mime, name, at: Date.now() }]);
        }
        taken.add(dest);
      } else if (raw) {
        const stored = await SD.Store.get('audio', dest);
        try {
          if (!stored?.blob || !await SD.sameBlob(stored.blob, raw)) continue;
        } catch (e) {
          // v0.0.4 may have kept a File reference to a disconnected drive.
          // Reserve its ID without blocking restore of a usable separate copy.
          if (e.name === 'NotFoundError') continue;
          throw e;
        }
        reuse.push(dest);
      } else if (!local || ![...ids].every(id => local.has(id))) continue;
      resolved.set(key, dest);
      break;
    }
  }
  for (const day of Object.values(data.days)) {
    day.recs = (day.recs || []).filter(r => {
      const id = r.id, original = r.aud;
      if (!entries.has(original)) missing++;
      if (resolved.has(original)) r.aud = resolved.get(original);
      for (let i = 0; ; i++) {
        if (i) {
          r.id = 'r_' + fingerprint([id, r.aud, i]);
          if (reserved.has(r.id)) continue;
        }
        const other = records.get(r.id);
        if (!other) break;
        // Lookup is global: a later local rename, favorite, note or move wins.
        if (other.aud === r.aud) { duplicates++; return false; }
      }
      if (r.id !== id || r.aud !== original) conflicts++;
      records.set(r.id, r);
      added++;
      return true;
    });
  }
  return { audio, reuse, conflicts, duplicates, added, missing };
}
