/* 노래일기 — platform layer: on-device storage (IndexedDB), zip backups, Android bridges */
(function () {
'use strict';

const Cap = window.Capacitor;
const isNative = !!(Cap && typeof Cap.isNativePlatform === 'function' && Cap.isNativePlatform());
const plug = name => (isNative && Cap.Plugins && Cap.Plugins[name]) || null;

/* ================= IndexedDB ================= */
const DB_NAME = 'songdiary', DB_VER = 1;
let dbp = null;
function openDB() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    let rq;
    try { rq = indexedDB.open(DB_NAME, DB_VER); } catch (e) { rej(e); return; }
    rq.onupgradeneeded = () => {
      const db = rq.result;
      for (const s of ['meta', 'days', 'audio']) if (!db.objectStoreNames.contains(s)) db.createObjectStore(s);
    };
    rq.onsuccess = () => {
      const db = rq.result;
      db.onversionchange = () => { db.close(); dbp = null; };
      db.onclose = () => { dbp = null; };
      res(db);
    };
    rq.onerror = () => rej(rq.error);
    rq.onblocked = () => rej(new Error('blocked'));
  });
  dbp.catch(() => { dbp = null; });
  return dbp;
}
const reqP = rq => new Promise((res, rej) => { rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error); });
function done(t) { return new Promise((res, rej) => { t.oncomplete = () => res(); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error('abort')); }); }
/* a connection the system closed under us is reopened once */
async function withDB(fn) {
  try { return await fn(await openDB()); }
  catch (e) {
    if (e && ['InvalidStateError', 'AbortError', 'UnknownError'].includes(e.name)) {
      dbp = null;
      await new Promise(r => setTimeout(r, 100));
      return fn(await openDB());
    }
    throw e;
  }
}
const Store = {
  get(store, key) { return withDB(db => reqP(db.transaction(store).objectStore(store).get(key))); },
  all(store) {
    return withDB(async db => {
      const st = db.transaction(store).objectStore(store);
      const [keys, values] = await Promise.all([reqP(st.getAllKeys()), reqP(st.getAll())]);
      return keys.map((k, i) => [k, values[i]]);
    });
  },
  keys(store) { return withDB(db => reqP(db.transaction(store).objectStore(store).getAllKeys())); },
  /* entries: [[key, value|undefined]] — undefined deletes. opts {durability: 'strict'}: on disk before it resolves.
     entries may also be a function returning them: called again if the write is retried, so a retry never writes
     a copy taken before a newer write */
  write(store, entries, opts) {
    const get = typeof entries === 'function' ? entries : () => entries;
    if (typeof entries !== 'function' && !entries.length) return Promise.resolve();
    return withDB(db => {
      const list = get();
      if (!list.length) return Promise.resolve();
      const t = opts ? db.transaction(store, 'readwrite', opts) : db.transaction(store, 'readwrite');
      const st = t.objectStore(store);
      for (const [k, v] of list) { if (v === undefined) st.delete(k); else st.put(v, k); }
      return done(t);
    });
  },
  put(store, key, val, opts) { return this.write(store, [[key, val]], opts); },
  /* several stores in one transaction: { store: [[key, value|undefined]] } — all written or none.
     map may also be a function returning it (built again on a retry, as in write) */
  writeAll(map, opts) {
    const get = typeof map === 'function' ? map : () => map;
    const used = m => Object.keys(m).filter(k => m[k] && m[k].length);
    if (typeof map !== 'function' && !used(map).length) return Promise.resolve();
    return withDB(db => {
      const m = get(), stores = used(m);
      if (!stores.length) return Promise.resolve();
      const t = opts ? db.transaction(stores, 'readwrite', opts) : db.transaction(stores, 'readwrite');
      for (const name of stores) { const st = t.objectStore(name); for (const [k, v] of m[name]) { if (v === undefined) st.delete(k); else st.put(v, k); } }
      return done(t);
    });
  },
  // No awaits inside the write transaction. An interrupted import cannot publish
  // the day before its audio. add() also guards against another tab claiming a key.
  async commitBackup({ days, settings, audio, reuse }, unchanged) {
    const db = await openDB();
    const tx = db.transaction(['days', 'meta', 'audio'], 'readwrite', { durability: 'strict' });
    let failure;
    const finished = new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(failure || tx.error || new Error('abort'));
    });
    const abort = err => { if (!failure) { failure = err; tx.abort(); } };
    const replace = (name, key, value) => {
      const store = tx.objectStore(name);
      const read = store.get(key);
      read.onsuccess = () => {
        try {
          if (!unchanged(name, key, read.result)) throw new Error('stale-backup');
          store.put(value, key);
        } catch (e) { abort(e); }
      };
    };
    try {
      const sounds = tx.objectStore('audio');
      for (const key of reuse) {
        const req = sounds.getKey(key);
        req.onsuccess = () => { if (req.result === undefined) abort(new Error('stale-backup')); };
      }
      for (const [key, value] of audio) sounds.add(value, key);
      if (settings) replace('meta', 'settings', settings);
      for (const [date, day] of days) replace('days', date, day);
    } catch (e) { abort(e); }
    await finished;
  },
  del(store, key) { return this.write(store, [[key, undefined]]); },
  clear(store) { return withDB(db => { const t = db.transaction(store, 'readwrite'); t.objectStore(store).clear(); return done(t); }); }
};

/* ================= zip (store; reads deflate too) ================= */
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(bytes, crc = 0) { crc = ~crc >>> 0; for (let i = 0; i < bytes.length; i++) crc = CRC_T[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8); return ~crc >>> 0; }
const te = new TextEncoder(), td = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const CHUNK = 1024 * 1024;
async function blobCrc(blob) {
  let crc = 0;
  for (let p = 0; p < blob.size; p += CHUNK) {
    crc = crc32(new Uint8Array(await blob.slice(p, p + CHUNK).arrayBuffer()), crc);
  }
  return crc;
}
/* CRC detects damaged archives. For an ID collision, compare the actual bytes. */
async function sameBlob(a, b) {
  if (a.size !== b.size) return false;
  for (let p = 0; p < a.size; p += CHUNK) {
    const x = new Uint8Array(await a.slice(p, p + CHUNK).arrayBuffer());
    const y = new Uint8Array(await b.slice(p, p + CHUNK).arrayBuffer());
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
  }
  return true;
}
/* Single-volume ZIP32 only. Bound allocations before reading the directory or inflating entries. */
const ZIP_LIMIT = 0xffffffff, DIRECTORY_LIMIT = 16 * CHUNK;
function checkEntry(name, size) {
  if (!name || /[\\:\x00-\x1f]/.test(name) || name.replace(/\/$/, '').split('/').some(p => !p || p === '.' || p === '..')) throw new Error('zip-path');
  if (size > (/(^|\/)songdiary\.json$/.test(name) ? 32 : 300) * CHUNK) throw new Error('zip-size');
}
function dosTime(d) { return { time: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date: ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate() }; }
/* files: [{ name, data: Blob|Uint8Array|string }], onProgress(i, n) */
async function makeZip(files, onProgress) {
  if (files.length >= 0xffff) throw new Error('zip-size');
  const parts = [], central = [], names = new Set();
  let offset = 0, cdSize = 0;
  const { time, date } = dosTime(new Date());
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    let blob = f.data;
    if (typeof blob === 'string') blob = new Blob([te.encode(blob)]);
    else if (blob instanceof Uint8Array) blob = new Blob([blob]);
    checkEntry(f.name, blob.size);
    if (names.has(f.name)) throw new Error('zip-duplicate');
    names.add(f.name);
    const name = te.encode(f.name);
    cdSize += 46 + name.length;
    if (name.length > 0xffff || cdSize > DIRECTORY_LIMIT || offset + 30 + name.length + blob.size + cdSize + 22 >= ZIP_LIMIT) throw new Error('zip-size');
    const crc = await blobCrc(blob);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
    lh.setUint16(10, time, true); lh.setUint16(12, date, true); lh.setUint32(14, crc, true);
    lh.setUint32(18, blob.size, true); lh.setUint32(22, blob.size, true); lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
    parts.push(lh.buffer, name, blob);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
    ch.setUint16(12, time, true); ch.setUint16(14, date, true); ch.setUint32(16, crc, true);
    ch.setUint32(20, blob.size, true); ch.setUint32(24, blob.size, true); ch.setUint16(28, name.length, true);
    ch.setUint32(42, offset, true);
    central.push(ch.buffer, name);
    offset += 30 + name.length + blob.size;
    if (onProgress) onProgress(i + 1, files.length);
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end.buffer], { type: 'application/zip' });
}
/* Verify the local header and payload only when the caller requests this entry. */
async function readEntry(file, entry) {
  const { name, size, crc, nlen, flags, method, csize, loff, end } = entry;
  const lh = new DataView(await file.slice(loff, loff + 30 + nlen).arrayBuffer());
  if (lh.getUint32(0, true) !== 0x04034b50 || lh.getUint16(6, true) !== flags ||
      lh.getUint16(8, true) !== method || lh.getUint16(26, true) !== nlen ||
      td.decode(new Uint8Array(lh.buffer, 30)) !== name) throw new Error('zip-header');
  const start = loff + 30 + nlen + lh.getUint16(28, true);
  if (start + csize > end) throw new Error('zip-overlap');
  // Writers using a data descriptor put the CRC and sizes after the data instead.
  const matches = (v, i) => v.getUint32(i, true) === crc && v.getUint32(i + 4, true) === csize && v.getUint32(i + 8, true) === size;
  if (flags & 8) {
    const off = start + csize;
    const desc = new DataView(await file.slice(off, Math.min(end, off + 16)).arrayBuffer());
    if (desc.byteLength < 12 || !(matches(desc, 0) ||
        (desc.byteLength === 16 && desc.getUint32(0, true) === 0x08074b50 && matches(desc, 4)))) throw new Error('zip-descriptor');
  } else if (!matches(lh, 14)) throw new Error('zip-header');
  const raw = file.slice(start, start + csize);
  // A File.slice() stored directly in IndexedDB can still reference the
  // selected document. Stream even uncompressed entries into an independent
  // Blob, so removing the USB drive cannot invalidate the recording later.
  let input = raw.stream();
  if (method === 8) {
    // Bound each inflate call before checking the actual expanded size.
    input = input.pipeThrough(new TransformStream({
      transform(bytes, controller) {
        for (let p = 0; p < bytes.length; p += 8192) controller.enqueue(bytes.subarray(p, p + 8192));
      }
    })).pipeThrough(new DecompressionStream('deflate-raw'));
  }
  let length = 0, actual = 0;
  const checked = input.pipeThrough(new TransformStream({
    transform(chunk, controller) {
      length += chunk.byteLength;
      if (length > size) throw new Error('zip-size');
      actual = crc32(chunk, actual);
      controller.enqueue(chunk);
    }
  }));
  const blob = await new Response(checked).blob();
  if (blob.size !== size || actual !== crc) throw new Error('zip-crc');
  return blob;
}
/* returns Map name -> { size, crc, read(): Promise<Blob> } */
async function readZip(file) {
  if (file.size >= ZIP_LIMIT) throw new Error('zip-size');
  const tailLen = Math.min(file.size, 65557);
  const tail = new DataView(await file.slice(file.size - tailLen).arrayBuffer());
  let e = -1;
  for (let i = tailLen - 22; i >= 0; i--) {
    if (tail.getUint32(i, true) === 0x06054b50 && i + 22 + tail.getUint16(i + 20, true) === tailLen) { e = i; break; }
  }
  if (e < 0) throw new Error('notzip');
  const ev = new DataView(tail.buffer, e);
  const count = ev.getUint16(10, true), cdSize = ev.getUint32(12, true), cdOff = ev.getUint32(16, true);
  if (ev.getUint32(4, true) || ev.getUint16(8, true) !== count || count === 0xffff ||
      cdSize > DIRECTORY_LIMIT || cdOff + cdSize !== file.size - tailLen + e) throw new Error('zip-directory');
  const cd = new DataView(await file.slice(cdOff, cdOff + cdSize).arrayBuffer());
  const out = new Map(), entries = [];
  let p = 0, total = 0;
  for (let n = 0; n < count; n++) {
    if (p + 46 > cdSize || cd.getUint32(p, true) !== 0x02014b50 || cd.getUint16(p + 34, true)) throw new Error('zip-directory');
    const flags = cd.getUint16(p + 8, true), method = cd.getUint16(p + 10, true), crc = cd.getUint32(p + 16, true);
    const csize = cd.getUint32(p + 20, true), size = cd.getUint32(p + 24, true);
    const nlen = cd.getUint16(p + 28, true), xlen = cd.getUint16(p + 30, true), clen = cd.getUint16(p + 32, true), loff = cd.getUint32(p + 42, true);
    if ((flags & ~0x080e) || (method !== 0 && method !== 8) || (!method && csize !== size)) throw new Error('zip-method');
    const name = td.decode(new Uint8Array(cd.buffer, p + 46, nlen));
    checkEntry(name, size);
    if (out.has(name)) throw new Error('zip-duplicate');
    total += size;
    if (total >= ZIP_LIMIT) throw new Error('zip-size');
    p += 46 + nlen + xlen + clen;
    const entry = { name, size, crc, nlen, flags, method, csize, loff };
    entries.push(entry);
    out.set(name, { size, crc, read: () => readEntry(file, entry) });
  }
  if (p !== cdSize) throw new Error('zip-directory');
  entries.sort((a, b) => a.loff - b.loff);
  for (let i = 0; i < count; i++) {
    const entry = entries[i];
    entry.end = i + 1 < count ? entries[i + 1].loff : cdOff;
    if (entry.loff + 30 + entry.nlen + entry.csize > entry.end) throw new Error('zip-overlap');
  }
  return out;
}

/* ================= files on the phone ================= */
function blobToB64(blob) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });
}
const safeName = s => String(s || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90) || '파일';
/* Writes a blob in chunks (the bridge only carries text). Returns the file uri. */
async function writeBlob(path, directory, blob, onProgress) {
  const FS = plug('Filesystem');
  const CH = 3 * 1024 * 1024; /* multiple of 3 so base64 chunks join cleanly */
  /* written under a temporary name first, so a failed or interrupted write never leaves a broken file behind */
  const part = path + '.part';
  try {
    if (!blob.size) await FS.writeFile({ path: part, directory, data: '', recursive: true });
    for (let p = 0; p < blob.size; p += CH) {
      const data = await blobToB64(blob.slice(p, p + CH));
      if (p === 0) await FS.writeFile({ path: part, directory, data, recursive: true });
      else await FS.appendFile({ path: part, directory, data });
      if (onProgress) onProgress(Math.min(1, (p + CH) / blob.size));
    }
    try { await FS.deleteFile({ path, directory }); } catch (e) { /* nothing to replace */ }
    await FS.rename({ from: part, to: path, directory, toDirectory: directory });
  } catch (e) {
    try { await FS.deleteFile({ path: part, directory }); } catch (e2) { /* ignore */ }
    throw e;
  }
  const r = await FS.getUri({ path, directory });
  return r.uri;
}
const Files = {
  /* Share sheet (카카오톡, 드라이브, 메일 …) */
  async share({ title, text, files }) {
    const SH = plug('Share');
    if (SH) {
      const FS = plug('Filesystem');
      if (FS && files && files.length) { try { await FS.rmdir({ path: 'share', directory: 'CACHE', recursive: true }); } catch (e) { /* not there yet */ } }
      const uris = [];
      for (const f of files || []) uris.push(await writeBlob(`share/${safeName(f.name)}`, 'CACHE', f.blob));
      try { await SH.share({ title, text, files: uris.length ? uris : undefined, dialogTitle: title || '보내기' }); }
      catch (e) { if (/cancel/i.test(String(e && (e.message || e)))) return 'cancelled'; throw e; }
      return true;
    }
    if (navigator.share) {
      const fl = (files || []).map(f => new File([f.blob], safeName(f.name), { type: f.blob.type || 'application/octet-stream' }));
      const data = { title, text };
      if (fl.length && navigator.canShare && navigator.canShare({ files: fl })) data.files = fl;
      if (!fl.length || data.files) {
        try { await navigator.share(data); return true; } catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; }
      }
    }
    for (const f of files || []) this.download(f.name, f.blob);
    return false;
  },
  /* Manual backups use a one-document picker. Older APKs can still share the backup. */
  async saveBackup(name, blob, onProgress) {
    if (!isNative) { this.download(name, blob); return null; }
    const P = plug('SongDiary'), FS = plug('Filesystem');
    if (!P || typeof P.saveBackup !== 'function' || !FS) throw new Error('backup-picker-unavailable');
    const token = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
    const dir = 'backup-transfer', path = dir + '/' + token;
    // A killed WebView can leave a private staged file. Only inspect our own cache on manual export.
    try {
      const { files } = await FS.readdir({ directory: 'CACHE', path: dir });
      for (const f of files || []) {
        if (f.type === 'file' && /^[0-9a-f]{32}(?:\.part)?$/.test(f.name) && +f.mtime < Date.now() - 86400000) {
          await FS.deleteFile({ directory: 'CACHE', path: dir + '/' + f.name });
        }
      }
    } catch (e) { /* no cache yet */ }
    try {
      await writeBlob(path, 'CACHE', blob, onProgress);
      const r = await P.saveBackup({ token, size: blob.size, name: safeName(name) });
      return r.cancelled ? 'cancelled' : '선택한 위치';
    } catch (e) {
      if (e && e.code === 'UNIMPLEMENTED') throw new Error('backup-picker-unavailable');
      throw e;
    } finally {
      try { await FS.deleteFile({ path, directory: 'CACHE' }); } catch (e) { /* native copy already cleaned */ }
    }
  },
  /* Saves into the phone's 문서(Documents)/노래일기 folder — kept even if the app is removed */
  async saveToDocuments(sub, name, blob, onProgress) {
    if (!plug('Filesystem')) { this.download(name, blob); return null; }
    const path = `노래일기/${sub ? sub + '/' : ''}${safeName(name)}`;
    await writeBlob(path, 'DOCUMENTS', blob, onProgress);
    return `내 파일 > 내장 저장공간 > Documents > ${path.split('/').join(' > ')}`;
  },
  /* the copy handed to the share sheet can be gigabytes; one from an earlier visit is surely not needed.
     Recent files stay: an older APK also copies files shared *to* the app into this folder (now cache/incoming),
     and may still be copying one. Called only after the files shared at start have been read. */
  async clearShareCache() {
    const FS = plug('Filesystem');
    if (!FS) return;
    let list = [];
    try { list = (await FS.readdir({ path: 'share', directory: 'CACHE' })).files || []; } catch (e) { return; /* not there */ }
    const old = Date.now() - 10 * 60000;
    for (const f of list) {
      if (!f || typeof f !== 'object' || !f.name || !(+f.mtime < old)) continue;
      const path = `share/${f.name}`;
      try {
        if (f.type === 'directory') await FS.rmdir({ path, directory: 'CACHE', recursive: true });
        else await FS.deleteFile({ path, directory: 'CACHE' });
      } catch (e) { /* ignore */ }
    }
  },
  /* a file name in 문서/노래일기/<sub> that doesn't replace an earlier export */
  async freeName(sub, name) {
    const have = new Set((await this.listDocuments(sub)).map(f => f.name));
    const safe = safeName(name);
    if (!have.has(safe)) return safe;
    const dot = safe.lastIndexOf('.'), base = dot > 0 ? safe.slice(0, dot) : safe, ext = dot > 0 ? safe.slice(dot) : '';
    for (let i = 2; i < 1000; i++) if (!have.has(`${base} (${i})${ext}`)) return `${base} (${i})${ext}`;
    return safe;
  },
  async listDocuments(sub) {
    const FS = plug('Filesystem');
    if (!FS) return [];
    try { const r = await FS.readdir({ path: `노래일기/${sub}`, directory: 'DOCUMENTS' }); return (r.files || []).map(f => (typeof f === 'string' ? { name: f } : f)); }
    catch (e) { return []; }
  },
  async deleteDocument(sub, name) {
    const FS = plug('Filesystem');
    if (FS) { try { await FS.deleteFile({ path: `노래일기/${sub}/${name}`, directory: 'DOCUMENTS' }); } catch (e) { /* ignore */ } }
  },
  download(name, blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = safeName(name);
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  },
  /* A file another app shared to us (path in the app cache) */
  async readShared(f) {
    const res = await fetch(Cap.convertFileSrc(f.path));
    if (!res.ok) throw new Error('read');
    const blob = await res.blob();
    /* the copy in the app cache isn't needed once it has been read */
    const FS = plug('Filesystem');
    if (FS) FS.deleteFile({ path: f.path }).catch(() => {});
    return new File([blob], f.name || '녹음', { type: f.mime || blob.type || '' });
  }
};

/* ================= network (song search only — diary data never leaves the phone) ================= */
/* The page is served from https://localhost, so other sites are reached through Capacitor's native HTTP (no CORS). */
function httpErr(status) { const e = new Error('http ' + status); e.status = status; return e; }
const Net = {
  async getJson(url, timeoutMs = 8000) {
    if (navigator.onLine === false) { const e = new Error('offline'); e.offline = true; throw e; }
    if (isNative && typeof Cap.nativePromise === 'function' && !Net.noNative) {
      let timer = 0;
      try {
        const r = await Promise.race([
          Cap.nativePromise('CapacitorHttp', 'request', { url, method: 'GET', headers: { Accept: 'application/json' }, connectTimeout: timeoutMs, readTimeout: timeoutMs }),
          new Promise((res, rej) => { timer = setTimeout(() => rej(new Error('timeout')), timeoutMs + 1500); })
        ]);
        if (!r || r.status < 200 || r.status >= 300) throw httpErr(r ? r.status : 0);
        return typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
      } catch (e) {
        /* only if the native HTTP plugin itself is missing, fall back to the WebView's fetch */
        if (!(e && /UNIMPLEMENTED|UNAVAILABLE/.test(String(e.code || '')))) throw e;
        Net.noNative = true;
      } finally { clearTimeout(timer); }
    }
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = setTimeout(() => { if (ctl) ctl.abort(); }, timeoutMs);
    try {
      const res = await fetch(url, { signal: ctl ? ctl.signal : undefined, credentials: 'omit' });
      if (!res.ok) throw httpErr(res.status);
      return JSON.parse(await res.text());
    } finally { clearTimeout(timer); }
  }
};

/* ================= Android pieces ================= */
const App = {
  isNative,
  plug,
  keepAwake(on) {
    const P = plug('SongDiary');
    if (P) { P.keepAwake({ on: !!on }).catch(() => {}); return; }
    try {
      if (on && navigator.wakeLock && !App._wl) navigator.wakeLock.request('screen').then(w => { App._wl = w; }).catch(() => {});
      if (!on && App._wl) { App._wl.release().catch(() => {}); App._wl = null; }
    } catch (e) { /* ignore */ }
  },
  /* what Android wrote down the last time the app crashed (read once), or '' */
  async lastCrash() { const P = plug('SongDiary'); if (!P || !P.lastCrash) return ''; try { const r = await P.lastCrash(); return (r && r.text) || ''; } catch (e) { return ''; } },
  openAppSettings() { const P = plug('SongDiary'); if (P) P.openAppSettings().catch(() => {}); },
  /* resolves once the files waiting at start have been handed to fn and fn has finished (fn may be async) */
  onShared(fn) {
    const P = plug('SongDiary');
    if (!P) return Promise.resolve();
    const pull = () => P.takeSharedFiles().then(r => (r && r.files && r.files.length ? fn(r.files) : null)).catch(() => {});
    P.addListener('sharedFiles', pull);
    return pull();
  },
  onBack(fn) { const A = plug('App'); if (A) A.addListener('backButton', fn); },
  onPause(fn) { const A = plug('App'); if (A) A.addListener('pause', fn); },
  onResume(fn) { const A = plug('App'); if (A) A.addListener('resume', fn); },
  onWindowChange(fn) {
    const P = plug('SongDiary'); if (!P) return;
    P.addListener('windowChanged', fn);
    if (P.getWindowState) P.getWindowState().then(fn).catch(() => {});
  },
  exit() { const A = plug('App'); if (A) A.exitApp(); },
  minimize() { const A = plug('App'); if (A && A.minimizeApp) A.minimizeApp().catch(() => A.exitApp()); },
  async version() { const A = plug('App'); if (!A) return null; try { return await A.getInfo(); } catch (e) { return null; } },
  setBars(dark) { const B = plug('SystemBars'); if (B) B.setStyle({ style: dark ? 'DARK' : 'LIGHT' }).catch(() => {}); },
  /* YouTube, lyrics … open in their own app / the browser. Capacitor hands any navigation away from
     the app's own origin to Android as a VIEW intent, so a plain link click leaves this page untouched. */
  openUrl(url) {
    if (!/^https:\/\//.test(url)) return;
    if (!isNative) { window.open(url, '_blank', 'noopener'); return; }
    const a = document.createElement('a');
    a.href = url; a.rel = 'noopener';
    document.body.append(a); a.click(); a.remove();
  },
  async notifyAllowed() {
    const LN = plug('LocalNotifications');
    if (!LN) return null;
    try { return (await LN.checkPermissions()).display === 'granted'; } catch (e) { return null; }
  },
  /* at app start: keep an existing reminder scheduled without asking for anything */
  async ensureReminder(hour, minute, body) {
    const LN = plug('LocalNotifications');
    if (!LN) return 'unsupported';
    const p = await LN.checkPermissions();
    if (p.display !== 'granted') return 'denied';
    /* always schedule again: a force-stopped app loses its alarms while the plugin still lists them as pending */
    return this.setReminder(true, hour, minute, body);
  },
  /* daily practice reminder */
  async setReminder(on, hour, minute, body) {
    const LN = plug('LocalNotifications');
    if (!LN) return on ? 'unsupported' : 'ok';
    if (!on) { try { await LN.cancel({ notifications: [{ id: 1001 }] }); } catch (e) { /* ignore */ } return 'ok'; }
    let p = await LN.checkPermissions();
    if (p.display !== 'granted') p = await LN.requestPermissions();
    if (p.display !== 'granted') return 'denied';
    try { await LN.cancel({ notifications: [{ id: 1001 }] }); } catch (e) { /* ignore */ }
    try { await LN.createChannel({ id: 'practice', name: '연습 알림', description: '매일 노래 연습할 시간을 알려줘요', importance: 4, vibration: true }); } catch (e) { /* ignore */ }
    /* a daily nudge doesn't need an exact alarm; asking for one sends Android 14+ users to a system settings page */
    await LN.schedule({ notifications: [{ id: 1001, title: '소리일기', body, channelId: 'practice', smallIcon: 'ic_stat_note', isExactNotification: false, schedule: { on: { hour, minute }, allowWhileIdle: true } }] });
    return 'ok';
  }
};

window.SD = { Store, makeZip, readZip, sameBlob, blobCrc, Files, App, Net, safeName };
})();
