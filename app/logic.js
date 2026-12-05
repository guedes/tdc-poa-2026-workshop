// Lógica pura do PC Comparator (testável, sem DOM).
const PCLogic = {
  STORAGE_KEY: 'pc-comparator',

  createPc(data) {
    return {
      id: data.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2)),
      name: String(data.name || '').trim(),
      cpu: String(data.cpu || '').trim(),
      gpu: String(data.gpu || '').trim(),
      ram: Number(data.ram),
      storage: Number(data.storage),
      price: Number(data.price),
    };
  },

  addPc(pcs, pc) {
    return pcs.concat([pc]);
  },

  removePc(pcs, id) {
    return pcs.filter((p) => p.id !== id);
  },

  findPc(pcs, id) {
    return pcs.find((p) => p.id === id) || null;
  },

  validatePc(pc) {
    const errors = [];
    if (!pc.name) errors.push('nome obrigatório');
    if (!pc.cpu) errors.push('CPU obrigatória');
    if (!pc.gpu) errors.push('GPU obrigatória');
    if (!Number.isFinite(pc.ram) || pc.ram < 1) errors.push('RAM deve ser >= 1');
    if (!Number.isFinite(pc.storage) || pc.storage < 1) errors.push('armazenamento deve ser >= 1');
    if (!Number.isFinite(pc.price) || pc.price <= 0) errors.push('preço deve ser > 0');
    return { ok: errors.length === 0, errors };
  },

  loadPcs(raw) {
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((p) => p && typeof p === 'object' && p.id);
    } catch {
      return [];
    }
  },

  savePcs(pcs) {
    return JSON.stringify(pcs);
  },

  formatPrice(price) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price);
  },

  compare(a, b) {
    if (!a || !b || a.id === b.id) return null;
    const rows = [
      { label: 'Nome', a: a.name, b: b.name, mode: null },
      { label: 'CPU', a: a.cpu, b: b.cpu, mode: null },
      { label: 'GPU', a: a.gpu, b: b.gpu, mode: null },
      { label: 'RAM (GB)', a: a.ram, b: b.ram, mode: 'higher' },
      { label: 'Armazenamento (GB)', a: a.storage, b: b.storage, mode: 'higher' },
      { label: 'Preço (R$)', a: a.price, b: b.price, mode: 'lower' },
    ];
    return rows.map((r) => {
      let bestA = false;
      let bestB = false;
      if (r.mode === 'higher') {
        if (r.a > r.b) bestA = true;
        else if (r.b > r.a) bestB = true;
        else { bestA = true; bestB = true; }
      } else if (r.mode === 'lower') {
        if (r.a < r.b) bestA = true;
        else if (r.b < r.a) bestB = true;
        else { bestA = true; bestB = true; }
      }
      return { label: r.label, a: r.a, b: r.b, bestA, bestB };
    });
  },
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = PCLogic;
}
if (typeof window !== 'undefined') {
  window.PCLogic = PCLogic;
}
