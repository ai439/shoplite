const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/products', async (req, res) => {
  const { q, category, sort, page = 1, limit = 12 } = req.query;
  const where = {};
  if (q) where.name = { contains: q, mode: 'insensitive' };
  if (category) where.categoryId = Number(category);
  const orderBy = sort === 'price_desc' ? { priceCents: 'desc' } : { priceCents: 'asc' };
  const products = await prisma.product.findMany({
    where,
    orderBy,
    skip: (page-1)*limit,
    take: Number(limit)
  });
  res.json(products);
});

app.get('/api/products/:id', async (req, res) => {
  const product = await prisma.product.findUnique({ where: { id: Number(req.params.id) } });
  if (!product) return res.status(404).json({ error: 'Not found' });
  res.json(product);
});

app.post('/api/cart/checkout', async (req, res) => {
  const { customerName, customerEmail, customerPhone, customerAddress, items } = req.body;
  if (!items || !items.length) return res.status(400).json({ error: 'Cart empty' });

  const productIds = items.map(i => Number(i.productId));
  const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
  const productMap = Object.fromEntries(products.map(p => [p.id, p]));

  let total = 0;
  const orderItemsData = items.map(i => {
    const p = productMap[i.productId];
    const unit = p.priceCents;
    const qty = Number(i.quantity);
    const line = unit * qty;
    total += line;
    return {
      productId: p.id,
      unitPriceCents: unit,
      quantity: qty,
      lineTotalCents: line
    };
  });

  const order = await prisma.order.create({
    data: {
      customerName, customerEmail, customerPhone, customerAddress,
      totalCents: total,
      items: { create: orderItemsData }
    },
    include: { items: true }
  });

  res.json({ orderId: order.id, status: order.status });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('Server listening on', PORT));
