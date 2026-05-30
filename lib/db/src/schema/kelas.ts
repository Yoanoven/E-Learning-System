import { pgTable, serial, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const kelasTable = pgTable("kelas", {
  id: serial("id").primaryKey(),
  namaKelas: varchar("nama_kelas", { length: 50 }).notNull(),
  jurusan: varchar("jurusan", { length: 100 }).notNull(),
  tahunAjaran: varchar("tahun_ajaran", { length: 20 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertKelasSchema = createInsertSchema(kelasTable).omit({ id: true, createdAt: true });
export type InsertKelas = z.infer<typeof insertKelasSchema>;
export type Kelas = typeof kelasTable.$inferSelect;
