// Utilitários gerais
const Utils = {
  // Gera cor aleatória
  randomColor() {
    const colors = [0x4a90d9, 0xe74c3c, 0x2ecc71, 0xf39c12, 0x9b59b6, 0x1abc9c, 0xe67e22, 0x3498db];
    return colors[Math.floor(Math.random() * colors.length)];
  },

  // Distância 2D
  distance(a, b) {
    const dx = a.x - b.x;
    const dz = a.z - b.z;
    return Math.sqrt(dx * dx + dz * dz);
  },

  // Clamp
  clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  },

  // Formata dinheiro
  formatMoney(n) {
    return n.toLocaleString('pt-BR');
  },

  // Random entre min e max
  rand(min, max) {
    return min + Math.random() * (max - min);
  },

  // Escolha aleatória de array
  choice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
};

// Simple event bus
const Events = {
  _listeners: {},
  on(event, fn) {
    if (!this._listeners[event]) this._listeners[event] = [];
    this._listeners[event].push(fn);
  },
  emit(event, data) {
    (this._listeners[event] || []).forEach(fn => fn(data));
  }
};
