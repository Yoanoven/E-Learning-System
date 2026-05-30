import { pgTable, serial, varchar, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const mataPelajaranTable = pgTable("mata_pelajaran", {
  id: serial("id").primaryKey(),
  namaMapel: varchar("nama_mapel", { length: 100 }).notNull(),
  deskripsi: text("deskripsi"),
  guruId: integer("guru_id").notNull().references(() => usersTable.id, { onDelete: "restrict" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertMataPelajaranSchema = createInsertSchema(mataPelajaranTable).omit({ id: true, createdAt: true });
export type InsertMataPelajaran = z.infer<typeof insertMataPelajaranSchema>;
export type MataPelajaran = typeof mataPelajaranTable.$inferSelect;
