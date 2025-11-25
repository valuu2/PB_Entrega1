const fs = require('fs').promises;
const path = require('path');

class ProductManager {
  constructor(filename = 'data/products.json') {
    this.path = path.resolve(filename);
    this._ensureFile();
  }

  async _ensureFile() {
    try {
      await fs.access(this.path);
    } catch {
      await fs.mkdir(path.dirname(this.path), { recursive: true });
      await fs.writeFile(this.path, '[]', 'utf8');
    }
  }

  async _readFile() {
    const content = await fs.readFile(this.path, 'utf8');
    return JSON.parse(content || '[]');
  }

  async _writeFile(data) {
    await fs.writeFile(this.path, JSON.stringify(data, null, 2), 'utf8');
  }

  _generateId() {
    return `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  }

  async getProducts() {
    return this._readFile();
  }

  async getProductById(pid) {
    const products = await this._readFile();
    return products.find(p => String(p.id) === String(pid)) || null;
  }

  async addProduct(data) {
    const products = await this._readFile();

    if (!data.title || !data.description || data.price == null || !data.code) {
      throw new Error("Faltan campos obligatorios");
    }

    const product = {
      id: this._generateId(),
      title: data.title,
      description: data.description,
      code: data.code,
      price: Number(data.price),
      status: data.status ?? true,
      stock: Number(data.stock ?? 0),
      category: data.category ?? "",
      thumbnails: Array.isArray(data.thumbnails) ? data.thumbnails : []
    };

    products.push(product);
    await this._writeFile(products);

    return product;
  }

  async updateProduct(pid, fields) {
    const products = await this._readFile();
    const index = products.findIndex(p => String(p.id) === String(pid));
    if (index === -1) return null;

    const { id, ...updates } = fields;

    products[index] = { ...products[index], ...updates };

    await this._writeFile(products);
    return products[index];
  }

  async deleteProduct(pid) {
    const products = await this._readFile();
    const index = products.findIndex(p => String(p.id) === String(pid));
    if (index === -1) return false;

    products.splice(index, 1);
    await this._writeFile(products);
    return true;
  }
}

module.exports = ProductManager;
