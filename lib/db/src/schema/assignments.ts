import { pgTable, serial, integer, varchar, text, pgEnum, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { mataPelajaranTable } from "./mataPelajaran";
import { kelasTable } from "./kelas";

export const assignmentTipeEnum = pgEnum("assignment_tipe", ["upload_file", "essay_online"]);

export const assignmentsTable = pgTable("assignments", {
  id: serial("id").primaryKey(),
  mapelId: integer("mapel_id").notNull().references(() => mataPelajaranTable.id, { onDelete: "cascade" }),
  kelasId: integer("kelas_id").notNull().references(() => kelasTable.id, { onDelete: "cascade" }),
  judul: varchar("judul", { length: 200 }).notNull(),
  deskripsi: text("deskripsi"),
  tipe: assignmentTipeEnum("tipe").notNull().default("essay_online"),
  nilaiMaks: integer("nilai_maks").notNull().default(100),
  deadline: timestamp("deadline", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertAssignmentSchema = createInsertSchema(assignmentsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAssignment = z.infer<typeof insertAssignmentSchema>;
export type Assignment = typeof assignmentsTable.$inferSelect;
