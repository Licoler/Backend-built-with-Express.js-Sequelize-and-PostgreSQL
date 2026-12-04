import mockData from "../../mockData.json" with { type: "json" };
import { sequelize } from "./db.js";
import { Category, User, Product, ProductVariant, Order, OrderItem } from "./models.js";

const data = mockData.variantA;
const sequenceTables = ["categories", "users", "products", "product_variants", "orders", "order_items"];

async function syncSequences(transaction) {
  for (const table of sequenceTables) {
    await sequelize.query(
      `SELECT setval(pg_get_serial_sequence('"${table}"', 'id'), COALESCE(MAX(id), 1), MAX(id) IS NOT NULL) FROM "${table}"`,
      { transaction },
    );
  }
}

async function addCheckConstraints(transaction) {
  const checks = [
    ["products", "products_price_nonnegative", "base_price >= 0"],
    ["products", "products_stock_nonnegative", "stock >= 0"],
    ["product_variants", "variants_quantity_nonnegative", "quantity >= 0"],
    ["orders", "orders_total_nonnegative", "total_price >= 0"],
    ["order_items", "order_items_quantity_positive", "quantity >= 1"],
    ["order_items", "order_items_unit_price_nonnegative", "unit_price >= 0"],
  ];
  for (const [table, name, expression] of checks) {
    await sequelize.query(`DO $$ BEGIN ALTER TABLE "${table}" ADD CONSTRAINT "${name}" CHECK (${expression}); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`, { transaction });
  }
}

async function seed() {
  await sequelize.authenticate();
  const reset = process.argv.includes("--reset");
  await sequelize.sync(reset ? { force: true } : {});
  const orderColumns = await sequelize.getQueryInterface().describeTable("orders");
  if (!orderColumns.stock_deducted) await sequelize.getQueryInterface().addColumn("orders", "stock_deducted", { type: (await import("sequelize")).DataTypes.BOOLEAN, allowNull: false, defaultValue: false });
  const transaction = await sequelize.transaction();
  try {
    for (const row of data.categories) await Category.findOrCreate({ where: { id: row.id }, defaults: { name: row.name }, transaction });
    for (const row of data.users) await User.findOrCreate({ where: { id: row.id }, defaults: { login: row.login, fullName: row.full_name, role: row.role_code }, transaction });

    for (const row of data.products) {
      await Product.findOrCreate({
        where: { id: row.id },
        defaults: {
          name: row.name, description: row.description, price: row.base_price,
          stock: row.variants.reduce((sum, variant) => sum + variant.quantity, 0),
          image: row.image || null, manufacturerName: row.manufacturer_name,
          composition: row.composition, categoryId: row.category_id,
        },
        transaction,
      });
      for (const variant of row.variants) await ProductVariant.findOrCreate({
        where: { id: variant.id },
        defaults: { size: variant.size, quantity: variant.quantity, productId: row.id },
        transaction,
      });
    }

    for (const row of data.orders) {
      const totalPrice = row.items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
      const [order, created] = await Order.findOrCreate({
        where: { id: row.id },
        defaults: { userId: row.user_id, status: "completed", createdAt: new Date(`${row.order_date}T12:00:00.000Z`), totalPrice, stockDeducted: false },
        transaction,
      });
      if (created) for (const item of row.items) await OrderItem.findOrCreate({
        where: { id: item.id },
        defaults: { orderId: order.id, productId: item.product_id, variantId: item.variant_id, size: item.size, quantity: item.quantity, unitPrice: item.unit_price },
        transaction,
      });
    }

    await addCheckConstraints(transaction);
    await syncSequences(transaction);
    await transaction.commit();
    console.log(`Seed завершён (${reset ? "полная переинициализация" : "идемпотентный режим"}): ${data.categories.length} категорий, ${data.users.length} пользователей, ${data.products.length} товаров, ${data.orders.length} заказов.`);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

seed()
  .catch((error) => { console.error("Ошибка заполнения базы:", error); process.exitCode = 1; })
  .finally(async () => { await sequelize.close(); });
