import { pgTable, serial, varchar, text, integer, smallint, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { kelasTable } from "./kelas";

export const roleEnum = pgEnum("user_role", ["admin", "guru", "siswa"]);

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  nama: varchar("nama", { length: 100 }).notNull(),
  email: varchar("email", { length: 100 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  role: roleEnum("role").notNull().default("siswa"),
  kelasId: integer("kelas_id").references(() => kelasTable.id, { onDelete: "set null" }),
  isActive: smallint("is_active").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
