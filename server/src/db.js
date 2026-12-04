import "dotenv/config";
import { Sequelize } from "sequelize";

if (!process.env.DB_NAME || !process.env.DB_USER) {
  console.warn("DB_NAME/DB_USER не заданы. Скопируйте .env.example в .env и заполните настройки PostgreSQL.");
}

export const sequelize = new Sequelize(
  process.env.DB_NAME || "de_store",
  process.env.DB_USER || "postgres",
  process.env.DB_PASSWORD || "",
  {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    dialect: "postgres",
    logging: false,
  },
);
