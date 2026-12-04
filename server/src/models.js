import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";

export const Category = sequelize.define("Category", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(120), allowNull: false, unique: true },
}, { tableName: "categories", timestamps: false });

export const User = sequelize.define("User", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  login: { type: DataTypes.STRING(80), allowNull: false, unique: true },
  fullName: { type: DataTypes.STRING(180), allowNull: false, field: "full_name" },
  role: { type: DataTypes.ENUM("client", "manager", "admin"), allowNull: false },
}, { tableName: "users", timestamps: false });

export const Product = sequelize.define("Product", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(180), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false, defaultValue: "" },
  price: { type: DataTypes.DECIMAL(12, 2), allowNull: false, validate: { min: 0 }, field: "base_price" },
  stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, validate: { min: 0 } },
  image: { type: DataTypes.STRING(500), allowNull: true },
  manufacturerName: { type: DataTypes.STRING(120), allowNull: false, field: "manufacturer_name" },
  composition: { type: DataTypes.STRING(300), allowNull: false, defaultValue: "" },
  categoryId: { type: DataTypes.INTEGER, allowNull: false, field: "category_id" },
}, { tableName: "products", timestamps: false });

export const ProductVariant = sequelize.define("ProductVariant", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  size: { type: DataTypes.STRING(30), allowNull: false },
  quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, validate: { min: 0 } },
  productId: { type: DataTypes.INTEGER, allowNull: false, field: "product_id" },
}, { tableName: "product_variants", timestamps: false, indexes: [{ unique: true, fields: ["product_id", "size"] }] });

export const Order = sequelize.define("Order", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false, field: "user_id" },
  status: { type: DataTypes.ENUM("new", "completed", "cancelled"), allowNull: false, defaultValue: "new" },
  createdAt: { type: DataTypes.DATE, allowNull: false, field: "created_at" },
  totalPrice: { type: DataTypes.DECIMAL(12, 2), allowNull: false, validate: { min: 0 }, field: "total_price" },
  stockDeducted: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: "stock_deducted" },
}, { tableName: "orders", updatedAt: false });

export const OrderItem = sequelize.define("OrderItem", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  orderId: { type: DataTypes.INTEGER, allowNull: false, field: "order_id" },
  productId: { type: DataTypes.INTEGER, allowNull: false, field: "product_id" },
  variantId: { type: DataTypes.INTEGER, allowNull: true, field: "variant_id" },
  size: { type: DataTypes.STRING(30), allowNull: true },
  quantity: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
  unitPrice: { type: DataTypes.DECIMAL(12, 2), allowNull: false, validate: { min: 0 }, field: "unit_price" },
}, { tableName: "order_items", timestamps: false });

Category.hasMany(Product, { foreignKey: "categoryId", as: "products" });
Product.belongsTo(Category, { foreignKey: "categoryId", as: "category" });
User.hasMany(Order, { foreignKey: "userId", as: "orders" });
Order.belongsTo(User, { foreignKey: "userId", as: "user" });
Product.hasMany(OrderItem, { foreignKey: "productId", as: "orderItems" });
OrderItem.belongsTo(Product, { foreignKey: "productId", as: "product" });
Product.hasMany(ProductVariant, { foreignKey: "productId", as: "variants" });
ProductVariant.belongsTo(Product, { foreignKey: "productId", as: "product" });
Order.hasMany(OrderItem, { foreignKey: "orderId", as: "items" });
OrderItem.belongsTo(Order, { foreignKey: "orderId", as: "order" });
ProductVariant.hasMany(OrderItem, { foreignKey: "variantId", as: "orderItems" });
OrderItem.belongsTo(ProductVariant, { foreignKey: "variantId", as: "variant" });

