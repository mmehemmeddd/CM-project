// IndexedDB helper for storing large PDF attachments without hitting localStorage limits

const DB_NAME = 'classpulse_pdf_db';
const STORE_NAME = 'pdfs';
const DB_VERSION = 1;

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function savePdfFile(file) {
  const buffer = await file.arrayBuffer();
  const id = `pdf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const record = {
    id,
    name: file.name,
    size: file.size,
    type: file.type || 'application/pdf',
    data: buffer,
    createdAt: new Date().toISOString(),
  };

  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () =>
      resolve({
        id: record.id,
        name: record.name,
        size: record.size,
        createdAt: record.createdAt,
      });
    tx.onerror = () => reject(tx.error);
  });
}

export async function getPdfBlobUrl(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => {
      const rec = req.result;
      if (!rec) {
        resolve(null);
        return;
      }
      const blob = new Blob([rec.data], { type: rec.type || 'application/pdf' });
      resolve({ url: URL.createObjectURL(blob), name: rec.name });
    };
    req.onerror = () => reject(req.error);
  });
}

export async function deletePdfFile(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}
