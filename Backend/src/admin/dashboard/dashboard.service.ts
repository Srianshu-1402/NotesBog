import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order } from './schemas/order.schema';
import { Product } from './schemas/product.schema';
import { SiteSettings } from './schemas/site-settings.schema';

type ProductInput = {
  sku?: string;
  name?: string;
  category?: string;
  price?: number | string;
  quantity?: number | string;
  minOrderQuantity?: number | string;
  image?: string;
  description?: string;
};

type SettingsInput = {
  siteName?: string;
  heroTitle?: string;
  heroDescription?: string;
  phone?: string;
  whatsApp?: string;
  email?: string;
};

type OrderInput = {
  orderDetails?: Record<string, unknown>;
  cart?: Array<{
    quantity?: number;
    product?: {
      sku?: string;
      name?: string;
      price?: number;
    };
  }>;
};

@Injectable()
export class DashboardService {
  private seedPromise?: Promise<void>;

  constructor(
    @InjectModel(Product.name) private readonly productModel: Model<Product>,
    @InjectModel(SiteSettings.name)
    private readonly siteSettingsModel: Model<SiteSettings>,
    @InjectModel(Order.name) private readonly orderModel: Model<Order>,
  ) {}

  async getDashboardData(message?: string) {
    await this.ensureSeedData();

    const [products, settings, orders] = await Promise.all([
      this.productModel.find().sort({ category: 1, name: 1 }).lean(),
      this.siteSettingsModel.findOne({ key: 'default' }).lean(),
      this.orderModel.find().sort({ createdAt: -1 }).limit(12).lean(),
    ]);

    const totalProducts = products.length;
    const totalStock = products.reduce((sum, product) => sum + product.quantity, 0);
    const lowStockProducts = products.filter(
      (product) => product.quantity <= product.minOrderQuantity,
    ).length;
    const pendingOrders = orders.filter((order) => order.status === 'pending').length;

    return {
      message,
      stats: {
        totalProducts,
        totalStock,
        lowStockProducts,
        pendingOrders,
      },
      products,
      orders,
      settings,
      categories: Array.from(new Set(products.map((product) => product.category))).sort(),
    };
  }

  async getCatalog() {
    await this.ensureSeedData();

    const [products, settings] = await Promise.all([
      this.productModel.find().sort({ category: 1, name: 1 }).lean(),
      this.siteSettingsModel.findOne({ key: 'default' }).lean(),
    ]);

    return {
      products,
      settings,
      categories: Array.from(new Set(products.map((product) => product.category))).sort(),
    };
  }

  async createProduct(input: ProductInput) {
    await this.ensureSeedData();

    const payload = this.buildProductPayload(input);
    await this.productModel.create(payload);
  }

  async updateProduct(id: string, input: ProductInput) {
    await this.ensureSeedData();

    const payload = this.buildProductPayload(input);
    const updated = await this.productModel.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      throw new BadRequestException('Product not found');
    }
  }

  async deleteProduct(id: string) {
    await this.ensureSeedData();
    await this.productModel.findByIdAndDelete(id);
  }

  async updateSettings(input: SettingsInput) {
    await this.ensureSeedData();

    const payload = {
      siteName: this.requiredText(input.siteName, 'Site name'),
      heroTitle: this.requiredText(input.heroTitle, 'Hero title'),
      heroDescription: this.requiredText(input.heroDescription, 'Hero description'),
      businessContact: {
        phone: this.requiredText(input.phone, 'Phone number'),
        whatsApp: this.requiredText(input.whatsApp, 'WhatsApp number'),
        email: this.requiredText(input.email, 'Email'),
      },
    };

    await this.siteSettingsModel.findOneAndUpdate({ key: 'default' }, payload, {
      upsert: true,
      new: true,
      runValidators: true,
    });
  }

  async createOrder(input: OrderInput) {
    await this.ensureSeedData();

    const orderDetails = input.orderDetails ?? {};
    const rawCart = Array.isArray(input.cart) ? input.cart : [];

    if (!rawCart.length) {
      throw new BadRequestException('Order cart is empty');
    }

    const items = rawCart.map((item) => {
      const quantity = this.requiredNumber(item.quantity, 'Item quantity', 1);
      const product = item.product ?? {};

      return {
        sku: this.requiredText(product.sku, 'Product SKU'),
        name: this.requiredText(product.name, 'Product name'),
        price: this.requiredNumber(product.price, 'Product price', 0),
        quantity,
      };
    });

    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
    const orderId = `NB-${Date.now()}`;

    await this.orderModel.create({
      orderId,
      customer: {
        name: this.optionalText(orderDetails.name),
        company: this.optionalText(orderDetails.company),
        phone: this.optionalText(orderDetails.phone),
        email: this.optionalText(orderDetails.email),
        notes: this.optionalText(orderDetails.notes),
      },
      items,
      totalItems,
      totalAmount,
      status: 'pending',
    });

    return { success: true, orderId };
  }

  async updateOrderStatus(id: string, status: string) {
    await this.ensureSeedData();

    const allowedStatuses = ['pending', 'contacted', 'fulfilled'];
    if (!allowedStatuses.includes(status)) {
      throw new BadRequestException('Invalid order status');
    }

    await this.orderModel.findByIdAndUpdate(id, { status }, { runValidators: true });
  }

  renderDashboard(data: Awaited<ReturnType<DashboardService['getDashboardData']>>) {
    const { message, stats, products, orders, settings, categories } = data;
    const escapedMessage = message ? this.escapeHtml(message) : '';

    const productRows = products
      .map(
        (product) => `
          <tr>
            <td>${this.escapeHtml(product.sku)}</td>
            <td>${this.escapeHtml(product.name)}</td>
            <td>${this.escapeHtml(product.category)}</td>
            <td>Rs. ${product.price.toFixed(2)}</td>
            <td>${product.quantity}</td>
            <td>${product.minOrderQuantity}</td>
            <td>
              <details>
                <summary>Edit</summary>
                <form method="post" action="/admin/products/${product._id}" class="stack form-shell">
                  ${this.renderProductFields(product)}
                  <button type="submit">Update product</button>
                </form>
                <form method="post" action="/admin/products/${product._id}/delete" onsubmit="return confirm('Delete this product?');">
                  <button type="submit" class="danger">Delete</button>
                </form>
              </details>
            </td>
          </tr>`,
      )
      .join('');

    const orderRows = orders.length
      ? orders
          .map(
            (order) => `
              <tr>
                <td>${this.escapeHtml(order.orderId)}</td>
                <td>${this.escapeHtml(order.customer?.name || 'Guest')}</td>
                <td>${order.totalItems}</td>
                <td>Rs. ${order.totalAmount.toFixed(2)}</td>
                <td>${this.escapeHtml(order.status)}</td>
                <td>
                  <form method="post" action="/admin/orders/${order._id}/status" class="inline-form">
                    <select name="status">
                      ${this.renderStatusOptions(order.status)}
                    </select>
                    <button type="submit">Save</button>
                  </form>
                </td>
              </tr>`,
          )
          .join('')
      : `<tr><td colspan="6" class="empty">No orders yet. New orders from the storefront will show up here.</td></tr>`;

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${this.escapeHtml(settings?.siteName ?? 'NotesBog')} Admin Dashboard</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #f4efe6;
      --panel: #fffdf8;
      --panel-alt: #f7f0e5;
      --border: #d8c9af;
      --text: #2c2418;
      --muted: #6d5b44;
      --accent: #0f766e;
      --accent-dark: #115e59;
      --danger: #b42318;
      --shadow: 0 18px 40px rgba(44, 36, 24, 0.08);
      font-family: "Segoe UI", Arial, sans-serif;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background:
        radial-gradient(circle at top left, rgba(15, 118, 110, 0.14), transparent 32%),
        linear-gradient(180deg, #f8f4ec 0%, var(--bg) 100%);
      color: var(--text);
    }
    .page {
      max-width: 1320px;
      margin: 0 auto;
      padding: 32px 20px 48px;
    }
    .hero {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 24px;
      padding: 28px;
      border: 1px solid var(--border);
      border-radius: 24px;
      background: rgba(255, 253, 248, 0.88);
      box-shadow: var(--shadow);
      backdrop-filter: blur(10px);
    }
    .hero h1 {
      margin: 0 0 8px;
      font-size: clamp(2rem, 5vw, 3rem);
    }
    .hero p {
      margin: 0;
      max-width: 720px;
      color: var(--muted);
      line-height: 1.6;
    }
    .hero-meta {
      min-width: 240px;
      padding: 16px 18px;
      border-radius: 18px;
      background: var(--panel-alt);
      border: 1px solid var(--border);
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    .card, .panel {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 20px;
      box-shadow: var(--shadow);
    }
    .card {
      padding: 20px;
    }
    .card strong {
      display: block;
      margin-top: 10px;
      font-size: 2rem;
    }
    .panel {
      padding: 24px;
      margin-bottom: 20px;
    }
    .panel h2 {
      margin-top: 0;
      margin-bottom: 16px;
      font-size: 1.4rem;
    }
    .stack {
      display: grid;
      gap: 12px;
    }
    .split {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px;
    }
    label {
      display: grid;
      gap: 6px;
      font-size: 0.95rem;
      color: var(--muted);
    }
    input, textarea, select, button {
      width: 100%;
      border-radius: 12px;
      border: 1px solid var(--border);
      padding: 12px 14px;
      font: inherit;
    }
    textarea { min-height: 96px; resize: vertical; }
    button {
      border: 0;
      background: var(--accent);
      color: white;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { background: var(--accent-dark); }
    .danger { background: var(--danger); }
    .danger:hover { background: #8f1b13; }
    .notice {
      margin-bottom: 18px;
      padding: 14px 16px;
      border-radius: 14px;
      background: #ecfdf3;
      color: #166534;
      border: 1px solid #86efac;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      min-width: 760px;
    }
    th, td {
      padding: 14px 12px;
      border-bottom: 1px solid #ebdfcd;
      text-align: left;
      vertical-align: top;
    }
    th {
      font-size: 0.88rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--muted);
    }
    .table-wrap { overflow-x: auto; }
    details summary {
      cursor: pointer;
      color: var(--accent-dark);
      font-weight: 600;
      margin-bottom: 12px;
    }
    .form-shell {
      margin-top: 12px;
      padding-top: 8px;
    }
    .inline-form {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 8px;
      align-items: center;
    }
    .empty {
      color: var(--muted);
      text-align: center;
    }
    .caption {
      color: var(--muted);
      margin-top: -6px;
      margin-bottom: 18px;
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 14px;
    }
    .chip {
      padding: 8px 12px;
      border-radius: 999px;
      background: var(--panel-alt);
      border: 1px solid var(--border);
      color: var(--muted);
      font-size: 0.92rem;
    }
    @media (max-width: 720px) {
      .page { padding: 18px 14px 32px; }
      .hero, .panel, .card { padding: 18px; }
      .inline-form { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <main class="page">
    <section class="hero">
      <div>
        <h1>Admin Dashboard</h1>
        <p>Manage NotesBog products, storefront messaging, and incoming orders from one backend-powered workspace.</p>
        <div class="chips">
          ${categories.map((category) => `<span class="chip">${this.escapeHtml(category)}</span>`).join('')}
        </div>
      </div>
      <div class="hero-meta">
        <strong>${this.escapeHtml(settings?.siteName ?? 'NotesBog')}</strong>
        <p>${this.escapeHtml(settings?.heroTitle ?? '')}</p>
        <p>${this.escapeHtml(settings?.businessContact?.email ?? '')}</p>
      </div>
    </section>
    ${escapedMessage ? `<div class="notice">${escapedMessage}</div>` : ''}
    <section class="grid">
      <article class="card"><span>Total products</span><strong>${stats.totalProducts}</strong></article>
      <article class="card"><span>Total stock units</span><strong>${stats.totalStock}</strong></article>
      <article class="card"><span>Low stock products</span><strong>${stats.lowStockProducts}</strong></article>
      <article class="card"><span>Pending orders</span><strong>${stats.pendingOrders}</strong></article>
    </section>

    <section class="panel">
      <h2>Storefront Content</h2>
      <p class="caption">These details are served to the customer-facing app through the backend API.</p>
      <form method="post" action="/admin/settings" class="stack">
        <div class="split">
          <label>Site name
            <input name="siteName" value="${this.escapeHtml(settings?.siteName ?? '')}" />
          </label>
          <label>Hero title
            <input name="heroTitle" value="${this.escapeHtml(settings?.heroTitle ?? '')}" />
          </label>
        </div>
        <label>Hero description
          <textarea name="heroDescription">${this.escapeHtml(settings?.heroDescription ?? '')}</textarea>
        </label>
        <div class="split">
          <label>Phone
            <input name="phone" value="${this.escapeHtml(settings?.businessContact?.phone ?? '')}" />
          </label>
          <label>WhatsApp
            <input name="whatsApp" value="${this.escapeHtml(settings?.businessContact?.whatsApp ?? '')}" />
          </label>
          <label>Email
            <input name="email" value="${this.escapeHtml(settings?.businessContact?.email ?? '')}" />
          </label>
        </div>
        <button type="submit">Save storefront content</button>
      </form>
    </section>

    <section class="panel">
      <h2>Add Product</h2>
      <p class="caption">Create and publish a new catalog item directly from the dashboard.</p>
      <form method="post" action="/admin/products" class="stack">
        ${this.renderProductFields()}
        <button type="submit">Create product</button>
      </form>
    </section>

    <section class="panel">
      <h2>Catalog Products</h2>
      <p class="caption">Edit prices, stock, category labels, imagery, and minimum order quantities.</p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Min order</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${productRows}
          </tbody>
        </table>
      </div>
    </section>

    <section class="panel">
      <h2>Recent Orders</h2>
      <p class="caption">Track incoming customer orders and move them through your fulfillment flow.</p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Update</th>
            </tr>
          </thead>
          <tbody>
            ${orderRows}
          </tbody>
        </table>
      </div>
    </section>
  </main>
</body>
</html>`;
  }

  private renderProductFields(product?: Partial<Product> & { _id?: unknown }) {
    return `
      <div class="split">
        <label>SKU
          <input name="sku" value="${this.escapeHtml(product?.sku ?? '')}" />
        </label>
        <label>Name
          <input name="name" value="${this.escapeHtml(product?.name ?? '')}" />
        </label>
        <label>Category
          <input name="category" value="${this.escapeHtml(product?.category ?? '')}" />
        </label>
      </div>
      <div class="split">
        <label>Price
          <input name="price" type="number" step="0.01" min="0" value="${product?.price ?? ''}" />
        </label>
        <label>Quantity
          <input name="quantity" type="number" min="0" value="${product?.quantity ?? ''}" />
        </label>
        <label>Minimum order quantity
          <input name="minOrderQuantity" type="number" min="1" value="${product?.minOrderQuantity ?? ''}" />
        </label>
      </div>
      <label>Image URL
        <input name="image" value="${this.escapeHtml(product?.image ?? '')}" />
      </label>
      <label>Description
        <textarea name="description">${this.escapeHtml(product?.description ?? '')}</textarea>
      </label>`;
  }

  private renderStatusOptions(currentStatus: string) {
    return ['pending', 'contacted', 'fulfilled']
      .map((status) => {
        const selected = status === currentStatus ? 'selected' : '';
        return `<option value="${status}" ${selected}>${status}</option>`;
      })
      .join('');
  }

  private async ensureSeedData() {
    if (!this.seedPromise) {
      this.seedPromise = this.seed();
    }

    await this.seedPromise;
  }

  private async seed() {
    const [existingProducts, existingSettings] = await Promise.all([
      this.productModel.countDocuments(),
      this.siteSettingsModel.countDocuments({ key: 'default' }),
    ]);

    if (!existingProducts) {
      await this.productModel.insertMany([
        {
          sku: 'NB-001',
          name: 'Classic Spiral Notebook',
          category: 'Notebooks',
          price: 3.5,
          quantity: 150,
          minOrderQuantity: 12,
          image: 'https://picsum.photos/seed/NB-001/400/400',
          description: 'A reliable 100-page spiral notebook for daily use. A4 size, ruled pages.',
        },
        {
          sku: 'NB-002',
          name: 'Executive Leather Journal',
          category: 'Notebooks',
          price: 12,
          quantity: 45,
          minOrderQuantity: 6,
          image: 'https://picsum.photos/seed/NB-002/400/400',
          description: 'Premium faux leather cover with 200 high-quality cream pages.',
        },
        {
          sku: 'PEN-001',
          name: 'Blue Ballpoint Pens (Box of 50)',
          category: 'Pens',
          price: 15,
          quantity: 200,
          minOrderQuantity: 1,
          image: 'https://picsum.photos/seed/PEN-001/400/400',
          description: 'A box of 50 smooth-writing blue ballpoint pens with a comfortable grip.',
        },
        {
          sku: 'MRK-001',
          name: 'Permanent Markers (Black, Pack of 12)',
          category: 'Markers',
          price: 9.99,
          quantity: 120,
          minOrderQuantity: 1,
          image: 'https://picsum.photos/seed/MRK-001/400/400',
          description: 'Pack of 12 quick-drying permanent markers for office and retail use.',
        },
        {
          sku: 'FIL-001',
          name: 'Document Box File',
          category: 'Files',
          price: 5.25,
          quantity: 90,
          minOrderQuantity: 10,
          image: 'https://picsum.photos/seed/FIL-001/400/400',
          description: 'Durable cardboard box file with a secure latch for storing A4 documents.',
        },
      ]);
    }

    if (!existingSettings) {
      await this.siteSettingsModel.create({
        key: 'default',
        siteName: 'NotesBog Wholesale',
        heroTitle: 'Bulk stationery made simple',
        heroDescription:
          'Manage products, pricing, and business contact details from one place.',
        businessContact: {
          phone: '1234567890',
          whatsApp: '1234567890',
          email: 'sales@notesbog.com',
        },
      });
    }
  }

  private buildProductPayload(input: ProductInput) {
    return {
      sku: this.requiredText(input.sku, 'SKU'),
      name: this.requiredText(input.name, 'Product name'),
      category: this.requiredText(input.category, 'Category'),
      price: this.requiredNumber(input.price, 'Price', 0),
      quantity: this.requiredNumber(input.quantity, 'Quantity', 0),
      minOrderQuantity: this.requiredNumber(
        input.minOrderQuantity,
        'Minimum order quantity',
        1,
      ),
      image: this.requiredText(input.image, 'Image URL'),
      description: this.requiredText(input.description, 'Description'),
    };
  }

  private requiredText(value: unknown, label: string) {
    const normalized = this.optionalText(value);
    if (!normalized) {
      throw new BadRequestException(`${label} is required`);
    }

    return normalized;
  }

  private optionalText(value: unknown) {
    return typeof value === 'string' ? value.trim() : '';
  }

  private requiredNumber(value: unknown, label: string, min: number) {
    const numberValue =
      typeof value === 'number' ? value : Number.parseFloat(String(value ?? '').trim());

    if (!Number.isFinite(numberValue) || numberValue < min) {
      throw new BadRequestException(`${label} must be at least ${min}`);
    }

    return numberValue;
  }

  private escapeHtml(value: string) {
    return value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }
}
