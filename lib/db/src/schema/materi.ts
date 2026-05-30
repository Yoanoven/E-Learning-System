import { pgTable, serial, integer, varchar, text, pgEnum, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { mataPelajaranTable } from "./mataPelajaran";
import { kelasTable } from "./kelas";

export const materiTipeEnum = pgEnum("materi_tipe", ["file", "link", "teks"]);

export const materiTable = pgTable("materi", {
  id: serial("id").primaryKey(),
  mapelId: integer("mapel_id").notNull().references(() => mataPelajaranTable.id, { onDelete: "cascade" }),
  kelasId: integer("kelas_id").notNull().references(() => kelasTable.id, { onDelete: "cascade" }),
  judul: varchar("judul", { length: 200 }).notNull(),
  deskripsi: text("deskripsi"),
  tipe: materiTipeEnum("tipe").notNull().default("teks"),
  filePath: varchar("file_path", { length: 255 }),
  linkUrl: varchar("link_url", { length: 500 }),
  kontenTeks: text("konten_teks"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertMateriSchema = createInsertSchema(materiTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMateri = z.infer<typeof insertMateriSchema>;
export type Materi = typeof materiTable.$inferSelect;
