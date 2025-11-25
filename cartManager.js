const fs = require('fs').promises;
const path = require('path');

class CartManager {
  constructor(filename = 'data/carts.json') {
    this.path = path.resolve(filename);
    this._ensureFile();
  }

  async _ensureFile() {
    try {
      await fs.access(this.path);
    } catch {
      await fs.mkdir(path.dirname(this.path), { recursive: true });
      await fs.writeFile(this.path, '[]');
    }
  }

  async _readFile() {
    const content = await fs.readFile(this.path, 'utf8');
    return JSON.parse(content || '[]');
  }

  async _writeFile(data) {
    await fs.writeFile(this.path, JSON.stringify(data, null, 2));
  }

  _generateId() {
    return `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  }

  async createCart() {
    const carts = await this._readFile();
    const newCart = { id: this._generateId(), products: [] };
    carts.push(newCart);
    await this._writeFile(carts);
    return newCart;
  }

  async getCartById(cid) {
    const carts = await this._readFile();
    return carts.find(c => String(c.id) === String(cid)) || null;
  }

  async addProductToCart(cid, pid) {
    const carts = await this._readFile();
    const i = carts.findIndex(c => String(c.id) === String(cid));

    if (i === -1) return null;

    const existing = carts[i].products.find(p => String(p.product) === String(pid));

    if (existing) {
      existing.quantity++;
    } else {
      carts[i].products.push({ product: pid, quantity: 1 });
    }

    await this._writeFile(carts);
    return carts[i];
  }
}

module.exports = CartManager;
