import { pgTable, serial, integer, unique } from "drizzle-orm/pg-core";
import { kelasTable } from "./kelas";
import { mataPelajaranTable } from "./mataPelajaran";

export const kelasMapelTable = pgTable("kelas_mapel", {
  id: serial("id").primaryKey(),
  kelasId: integer("kelas_id").notNull().references(() => kelasTable.id, { onDelete: "cascade" }),
  mapelId: integer("mapel_id").notNull().references(() => mataPelajaranTable.id, { onDelete: "cascade" }),
}, (table) => [
  unique("unique_kelas_mapel").on(table.kelasId, table.mapelId),
]);

export type KelasMapel = typeof kelasMapelTable.$inferSelect;
