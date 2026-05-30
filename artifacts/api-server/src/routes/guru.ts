import { Router } from "express";
import { db, usersTable, mataPelajaranTable, kelasTable, kelasMapelTable, materiTable, assignmentsTable, submissionsTable } from "@workspace/db";
import { eq, and, count, sql, gte, asc, desc, lt, isNull } from "drizzle-orm";
import { requireRole } from "../middlewares/auth";

const router = Router();
router.use(requireRole("admin", "guru"));

// ── DASHBOARD ─────────────────────────────────────────────────────────────
router.get("/dashboard", async (req, res) => {
  const guruId = req.session.userId!;
  const mapelList = await db.select({
    id: mataPelajaranTable.id,
    nama_mapel: mataPelajaranTable.namaMapel,
    deskripsi: mataPelajaranTable.deskripsi,
    guru_id: mataPelajaranTable.guruId,
    guru_nama: usersTable.nama,
    created_at: mataPelajaranTable.createdAt,
  }).from(mataPelajaranTable)
    .leftJoin(usersTable, eq(mataPelajaranTable.guruId, usersTable.id))
    .where(eq(mataPelajaranTable.guruId, guruId));

  const mapelIds = mapelList.map(m => m.id);
  const now = new Date();
  const upcoming = mapelIds.length
    ? await db.select().from(assignmentsTable)
        .where(and(sql`${assignmentsTable.mapelId} = ANY(${sql.raw(`'{${mapelIds.join(",")}}'::int[]`)})`, gte(assignmentsTable.deadline, now)))
        .orderBy(asc(assignmentsTable.deadline)).limit(5)
    : [];

  const ungradedCount = mapelIds.length
    ? await db.select({ c: count() }).from(submissionsTable)
        .innerJoin(assignmentsTable, eq(submissionsTable.assignmentId, assignmentsTable.id))
        .where(and(
          sql`${assignmentsTable.mapelId} = ANY(${sql.raw(`'{${mapelIds.join(",")}}'::int[]`)})`,
          isNull(submissionsTable.nilai)
        ))
    : [{ c: 0 }];

  res.json({
    mapel_list: mapelList,
    upcoming_deadlines: upcoming.map(a => ({
      id: a.id, mapel_id: a.mapelId, kelas_id: a.kelasId, judul: a.judul,
      deskripsi: a.deskripsi, tipe: a.tipe, nilai_maks: a.nilaiMaks,
      deadline: a.deadline, created_at: a.createdAt,
    })),
    ungraded_count: Number(ungradedCount[0]?.c ?? 0),
  });
});

// ── MATERI ────────────────────────────────────────────────────────────────
router.get("/materi", async (req, res) => {
  const guruId = req.session.userId!;
  const { mapel_id } = req.query as { mapel_id?: string };
  const rows = await db.select({
    id: materiTable.id,
    mapel_id: materiTable.mapelId,
    mapel_nama: mataPelajaranTable.namaMapel,
    kelas_id: materiTable.kelasId,
    kelas_nama: kelasTable.namaKelas,
    judul: materiTable.judul,
    deskripsi: materiTable.deskripsi,
    tipe: materiTable.tipe,
    file_path: materiTable.filePath,
    link_url: materiTable.linkUrl,
    konten_teks: materiTable.kontenTeks,
    created_at: materiTable.createdAt,
    updated_at: materiTable.updatedAt,
  }).from(materiTable)
    .innerJoin(mataPelajaranTable, eq(materiTable.mapelId, mataPelajaranTable.id))
    .leftJoin(kelasTable, eq(materiTable.kelasId, kelasTable.id))
    .where(and(
      eq(mataPelajaranTable.guruId, guruId),
      mapel_id ? eq(materiTable.mapelId, Number(mapel_id)) : sql`1=1`
    ));
  res.json(rows);
});

router.post("/materi", async (req, res) => {
  const { mapel_id, kelas_id, judul, deskripsi, tipe, file_path, link_url, konten_teks } = req.body;
  const [m] = await db.insert(materiTable).values({
    mapelId: mapel_id, kelasId: kelas_id, judul, deskripsi: deskripsi ?? null,
    tipe, filePath: file_path ?? null, linkUrl: link_url ?? null, kontenTeks: konten_teks ?? null,
  }).returning();
  res.status(201).json({ id: m.id, mapel_id: m.mapelId, kelas_id: m.kelasId, judul: m.judul, deskripsi: m.deskripsi, tipe: m.tipe, file_path: m.filePath, link_url: m.linkUrl, konten_teks: m.kontenTeks, created_at: m.createdAt, updated_at: m.updatedAt });
});

router.get("/materi/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.select({
    id: materiTable.id, mapel_id: materiTable.mapelId, mapel_nama: mataPelajaranTable.namaMapel,
    kelas_id: materiTable.kelasId, kelas_nama: kelasTable.namaKelas, judul: materiTable.judul,
    deskripsi: materiTable.deskripsi, tipe: materiTable.tipe, file_path: materiTable.filePath,
    link_url: materiTable.linkUrl, konten_teks: materiTable.kontenTeks, created_at: materiTable.createdAt, updated_at: materiTable.updatedAt,
  }).from(materiTable)
    .innerJoin(mataPelajaranTable, eq(materiTable.mapelId, mataPelajaranTable.id))
    .leftJoin(kelasTable, eq(materiTable.kelasId, kelasTable.id))
    .where(eq(materiTable.id, id)).limit(1);
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(row);
});

router.put("/materi/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { judul, deskripsi, tipe, file_path, link_url, konten_teks } = req.body;
  const [m] = await db.update(materiTable).set({
    judul, deskripsi: deskripsi ?? null, tipe, filePath: file_path ?? null, linkUrl: link_url ?? null, kontenTeks: konten_teks ?? null,
  }).where(eq(materiTable.id, id)).returning();
  if (!m) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ id: m.id, mapel_id: m.mapelId, kelas_id: m.kelasId, judul: m.judul, deskripsi: m.deskripsi, tipe: m.tipe, file_path: m.filePath, link_url: m.linkUrl, konten_teks: m.kontenTeks, created_at: m.createdAt, updated_at: m.updatedAt });
});

router.delete("/materi/:id", async (req, res) => {
  await db.delete(materiTable).where(eq(materiTable.id, Number(req.params.id)));
  res.json({ message: "Materi deleted" });
});

// ── TUGAS ─────────────────────────────────────────────────────────────────
function assignmentRow(a: { id: number; mapelId: number; kelasId: number; judul: string; deskripsi: string | null; tipe: "upload_file" | "essay_online"; nilaiMaks: number; deadline: Date; createdAt: Date; updatedAt: Date }, extra?: Record<string, unknown>) {
  return {
    id: a.id, mapel_id: a.mapelId, kelas_id: a.kelasId,
    judul: a.judul, deskripsi: a.deskripsi, tipe: a.tipe,
    nilai_maks: a.nilaiMaks, deadline: a.deadline, created_at: a.createdAt,
    total_submissions: 0, dinilai_count: 0, ...extra,
  };
}

router.get("/tugas", async (req, res) => {
  const guruId = req.session.userId!;
  const { mapel_id } = req.query as { mapel_id?: string };
  const rows = await db.select({
    a: assignmentsTable,
    mapel_nama: mataPelajaranTable.namaMapel,
    kelas_nama: kelasTable.namaKelas,
  }).from(assignmentsTable)
    .innerJoin(mataPelajaranTable, eq(assignmentsTable.mapelId, mataPelajaranTable.id))
    .leftJoin(kelasTable, eq(assignmentsTable.kelasId, kelasTable.id))
    .where(and(
      eq(mataPelajaranTable.guruId, guruId),
      mapel_id ? eq(assignmentsTable.mapelId, Number(mapel_id)) : sql`1=1`
    ));
  const result = await Promise.all(rows.map(async ({ a, mapel_nama, kelas_nama }) => {
    const [{ total }] = await db.select({ total: count() }).from(submissionsTable).where(eq(submissionsTable.assignmentId, a.id));
    const [{ dinilai }] = await db.select({ dinilai: count() }).from(submissionsTable).where(and(eq(submissionsTable.assignmentId, a.id), sql`${submissionsTable.nilai} IS NOT NULL`));
    return { ...assignmentRow(a), mapel_nama, kelas_nama, total_submissions: Number(total), dinilai_count: Number(dinilai) };
  }));
  res.json(result);
});

router.post("/tugas", async (req, res) => {
  const { mapel_id, kelas_id, judul, deskripsi, tipe, nilai_maks, deadline } = req.body;
  const [a] = await db.insert(assignmentsTable).values({
    mapelId: mapel_id, kelasId: kelas_id, judul, deskripsi: deskripsi ?? null,
    tipe, nilaiMaks: nilai_maks, deadline: new Date(deadline),
  }).returning();
  res.status(201).json(assignmentRow(a));
});

router.get("/tugas/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.select({ a: assignmentsTable, mapel_nama: mataPelajaranTable.namaMapel, kelas_nama: kelasTable.namaKelas })
    .from(assignmentsTable)
    .innerJoin(mataPelajaranTable, eq(assignmentsTable.mapelId, mataPelajaranTable.id))
    .leftJoin(kelasTable, eq(assignmentsTable.kelasId, kelasTable.id))
    .where(eq(assignmentsTable.id, id)).limit(1);
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ...assignmentRow(row.a), mapel_nama: row.mapel_nama, kelas_nama: row.kelas_nama });
});

router.put("/tugas/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { judul, deskripsi, nilai_maks, deadline } = req.body;
  const [a] = await db.update(assignmentsTable).set({
    judul, deskripsi: deskripsi ?? null, nilaiMaks: nilai_maks, deadline: new Date(deadline),
  }).where(eq(assignmentsTable.id, id)).returning();
  if (!a) { res.status(404).json({ error: "Not found" }); return; }
  res.json(assignmentRow(a));
});

router.delete("/tugas/:id", async (req, res) => {
  await db.delete(assignmentsTable).where(eq(assignmentsTable.id, Number(req.params.id)));
  res.json({ message: "Tugas deleted" });
});

router.get("/tugas/:id/submissions", async (req, res) => {
  const id = Number(req.params.id);
  const rows = await db.select({
    id: submissionsTable.id,
    assignment_id: submissionsTable.assignmentId,
    siswa_id: submissionsTable.siswaId,
    siswa_nama: usersTable.nama,
    jawaban: submissionsTable.jawaban,
    file_path: submissionsTable.filePath,
    nilai: submissionsTable.nilai,
    feedback: submissionsTable.feedback,
    submitted_at: submissionsTable.submittedAt,
    dinilai_at: submissionsTable.dinilaiAt,
  }).from(submissionsTable)
    .innerJoin(usersTable, eq(submissionsTable.siswaId, usersTable.id))
    .where(eq(submissionsTable.assignmentId, id));
  res.json(rows);
});

// ── NILAI ─────────────────────────────────────────────────────────────────
router.put("/submissions/:id/nilai", async (req, res) => {
  const id = Number(req.params.id);
  const { nilai, feedback } = req.body;
  const [s] = await db.update(submissionsTable).set({ nilai, feedback: feedback ?? null, dinilaiAt: new Date() })
    .where(eq(submissionsTable.id, id)).returning();
  if (!s) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ id: s.id, assignment_id: s.assignmentId, siswa_id: s.siswaId, jawaban: s.jawaban, file_path: s.filePath, nilai: s.nilai, feedback: s.feedback, submitted_at: s.submittedAt, dinilai_at: s.dinilaiAt });
});

router.get("/nilai/rekap/:mapelId", async (req, res) => {
  const mapelId = Number(req.params.mapelId);
  const siswas = await db.select({ id: usersTable.id, nama: usersTable.nama })
    .from(usersTable)
    .innerJoin(kelasMapelTable, eq(usersTable.kelasId, kelasMapelTable.kelasId))
    .where(and(eq(kelasMapelTable.mapelId, mapelId), eq(usersTable.role, "siswa")));
  const assignments = await db.select().from(assignmentsTable).where(eq(assignmentsTable.mapelId, mapelId));
  const result = await Promise.all(siswas.map(async (siswa) => {
    const nilaiList = await Promise.all(assignments.map(async (a) => {
      const [sub] = await db.select().from(submissionsTable)
        .where(and(eq(submissionsTable.assignmentId, a.id), eq(submissionsTable.siswaId, siswa.id))).limit(1);
      return {
        assignment_id: a.id, judul_tugas: a.judul, mapel_nama: null,
        nilai_maks: a.nilaiMaks, nilai: sub?.nilai ?? null, feedback: sub?.feedback ?? null,
        dinilai_at: sub?.dinilaiAt ?? null,
      };
    }));
    const graded = nilaiList.filter(n => n.nilai !== null);
    const rata_rata = graded.length ? graded.reduce((s, n) => s + (n.nilai ?? 0), 0) / graded.length : null;
    return { siswa_id: siswa.id, siswa_nama: siswa.nama, nilai_list: nilaiList, rata_rata };
  }));
  res.json(result);
});

export default router;
