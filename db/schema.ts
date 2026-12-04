import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const validations = sqliteTable("validations", {
  id: integer("id").primaryKey(),
  summary: text("summary").notNull(),
  rows: text("rows").notNull(),
  savedAt: text("saved_at").notNull(),
});
