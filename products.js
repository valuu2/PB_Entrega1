const express = require('express');
const ProductManager = require('../managers/productManager');

const router = express.Router();
const pm = new ProductManager();

router.get('/', async (req, res) => {
  res.json(await pm.getProducts());
});

router.get('/:pid', async (req, res) => {
  const product = await pm.getProductById(req.params.pid);
  if (!product) return res.status(404).json({ error: "Producto no encontrado" });
  res.json(product);
});

router.post('/', async (req, res) => {
  try {
    const newProduct = await pm.addProduct(req.body);
    res.status(201).json(newProduct);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:pid', async (req, res) => {
  const updated = await pm.updateProduct(req.params.pid, req.body);
  if (!updated) return res.status(404).json({ error: "Producto no encontrado" });
  res.json(updated);
});

router.delete('/:pid', async (req, res) => {
  const ok = await pm.deleteProduct(req.params.pid);
  if (!ok) return res.status(404).json({ error: "Producto no encontrado" });
  res.json({ message: "Producto eliminado" });
});

module.exports = router;
