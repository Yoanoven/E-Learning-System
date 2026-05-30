import { pgTable, serial, integer, text, varchar, timestamp, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { assignmentsTable } from "./assignments";
import { usersTable } from "./users";

export const submissionsTable = pgTable("submissions", {
  id: serial("id").primaryKey(),
  assignmentId: integer("assignment_id").notNull().references(() => assignmentsTable.id, { onDelete: "cascade" }),
  siswaId: integer("siswa_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  jawaban: text("jawaban"),
  filePath: varchar("file_path", { length: 255 }),
  nilai: integer("nilai"),
  feedback: text("feedback"),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  dinilaiAt: timestamp("dinilai_at", { withTimezone: true }),
}, (table) => [
  unique("unique_submission").on(table.assignmentId, table.siswaId),
]);

export const insertSubmissionSchema = createInsertSchema(submissionsTable).omit({ id: true, submittedAt: true, dinilaiAt: true });
export type InsertSubmission = z.infer<typeof insertSubmissionSchema>;
export type Submission = typeof submissionsTable.$inferSelect;
