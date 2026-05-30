import { Router } from "express";
import { db, usersTable, mataPelajaranTable, kelasTable, kelasMapelTable, materiTable, assignmentsTable, submissionsTable, notificationsTable } from "@workspace/db";
import { eq, and, sql, gte, asc, count, isNull } from "drizzle-orm";
import { requireRole } from "../middlewares/auth";

const router = Router();
router.use(requireRole("siswa"));

// ── DASHBOARD ─────────────────────────────────────────────────────────────
router.get("/dashboard", async (req, res) => {
  const userId = req.session.userId!;
  const kelasId = req.session.kelasId;

  const mapelList = kelasId
    ? await db.select({
        id: mataPelajaranTable.id,
        nama_mapel: mataPelajaranTable.namaMapel,
        deskripsi: mataPelajaranTable.deskripsi,
        guru_id: mataPelajaranTable.guruId,
        guru_nama: usersTable.nama,
        created_at: mataPelajaranTable.createdAt,
      }).from(kelasMapelTable)
        .innerJoin(mataPelajaranTable, eq(kelasMapelTable.mapelId, mataPelajaranTable.id))
        .leftJoin(usersTable, eq(mataPelajaranTable.guruId, usersTable.id))
        .where(eq(kelasMapelTable.kelasId, kelasId))
    : [];

  const now = new Date();
  const mapelIds = mapelList.map(m => m.id);
  let upcomingTugas: unknown[] = [];
  if (mapelIds.length && kelasId) {
    const assignments = await db.select().from(assignmentsTable)
      .where(and(
        sql`${assignmentsTable.mapelId} = ANY(${sql.raw(`'{${mapelIds.join(",")}}'::int[]`)})`,
        eq(assignmentsTable.kelasId, kelasId),
        gte(assignmentsTable.deadline, now)
      )).orderBy(asc(assignmentsTable.deadline)).limit(5);
    upcomingTugas = await Promise.all(assignments.map(async (a) => {
      const [sub] = await db.select().from(submissionsTable)
        .where(and(eq(submissionsTable.assignmentId, a.id), eq(submissionsTable.siswaId, userId))).limit(1);
      const mapel = mapelList.find(m => m.id === a.mapelId);
      return {
        id: a.id, judul: a.judul, deskripsi: a.deskripsi, tipe: a.tipe,
        deadline: a.deadline, mapel_id: a.mapelId, mapel_nama: mapel?.nama_mapel ?? null,
        kelas_id: a.kelasId, nilai_maks: a.nilaiMaks,
        submission: sub ? { id: sub.id, assignment_id: sub.assignmentId, siswa_id: sub.siswaId, jawaban: sub.jawaban, file_path: sub.filePath, nilai: sub.nilai, feedback: sub.feedback, submitted_at: sub.submittedAt, dinilai_at: sub.dinilaiAt } : null,
      };
    }));
  }

  const notifications = await db.select().from(notificationsTable)
    .where(and(eq(notificationsTable.userId, userId), eq(notificationsTable.isRead, 0)))
    .orderBy(notificationsTable.createdAt).limit(10);

  res.json({
    mapel_list: mapelList,
    upcoming_tugas: upcomingTugas,
    notifications: notifications.map(n => ({ id: n.id, user_id: n.userId, pesan: n.pesan, link: n.link, is_read: n.isRead, created_at: n.createdAt })),
  });
});

// ── MATERI ────────────────────────────────────────────────────────────────
router.get("/materi", async (req, res) => {
  const kelasId = req.session.kelasId;
  const { mapel_id } = req.query as { mapel_id?: string };
  if (!kelasId) { res.json([]); return; }
  const rows = await db.select({
    id: materiTable.id,
    mapel_id: materiTable.mapelId, mapel_nama: mataPelajaranTable.namaMapel,
    kelas_id: materiTable.kelasId, kelas_nama: kelasTable.namaKelas,
    judul: materiTable.judul, deskripsi: materiTable.deskripsi,
    tipe: materiTable.tipe, file_path: materiTable.filePath,
    link_url: materiTable.linkUrl, konten_teks: materiTable.kontenTeks,
    created_at: materiTable.createdAt, updated_at: materiTable.updatedAt,
  }).from(materiTable)
    .innerJoin(mataPelajaranTable, eq(materiTable.mapelId, mataPelajaranTable.id))
    .leftJoin(kelasTable, eq(materiTable.kelasId, kelasTable.id))
    .innerJoin(kelasMapelTable, and(eq(kelasMapelTable.mapelId, materiTable.mapelId), eq(kelasMapelTable.kelasId, kelasId)))
    .where(and(
      eq(materiTable.kelasId, kelasId),
      mapel_id ? eq(materiTable.mapelId, Number(mapel_id)) : sql`1=1`
    ));
  res.json(rows);
});

router.get("/materi/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.select({
    id: materiTable.id, mapel_id: materiTable.mapelId, mapel_nama: mataPelajaranTable.namaMapel,
    kelas_id: materiTable.kelasId, kelas_nama: kelasTable.namaKelas,
    judul: materiTable.judul, deskripsi: materiTable.deskripsi,
    tipe: materiTable.tipe, file_path: materiTable.filePath, link_url: materiTable.linkUrl,
    konten_teks: materiTable.kontenTeks, created_at: materiTable.createdAt, updated_at: materiTable.updatedAt,
  }).from(materiTable)
    .innerJoin(mataPelajaranTable, eq(materiTable.mapelId, mataPelajaranTable.id))
    .leftJoin(kelasTable, eq(materiTable.kelasId, kelasTable.id))
    .where(eq(materiTable.id, id)).limit(1);
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(row);
});

// ── TUGAS ─────────────────────────────────────────────────────────────────
router.get("/tugas", async (req, res) => {
  const userId = req.session.userId!;
  const kelasId = req.session.kelasId;
  const { mapel_id } = req.query as { mapel_id?: string };
  if (!kelasId) { res.json([]); return; }
  const rows = await db.select({
    a: assignmentsTable,
    mapel_nama: mataPelajaranTable.namaMapel,
  }).from(assignmentsTable)
    .innerJoin(mataPelajaranTable, eq(assignmentsTable.mapelId, mataPelajaranTable.id))
    .where(and(
      eq(assignmentsTable.kelasId, kelasId),
      mapel_id ? eq(assignmentsTable.mapelId, Number(mapel_id)) : sql`1=1`
    ));
  const result = await Promise.all(rows.map(async ({ a, mapel_nama }) => {
    const [sub] = await db.select().from(submissionsTable)
      .where(and(eq(submissionsTable.assignmentId, a.id), eq(submissionsTable.siswaId, userId))).limit(1);
    return {
      id: a.id, judul: a.judul, deskripsi: a.deskripsi, tipe: a.tipe,
      deadline: a.deadline, mapel_id: a.mapelId, mapel_nama, kelas_id: a.kelasId, nilai_maks: a.nilaiMaks,
      submission: sub ? { id: sub.id, assignment_id: sub.assignmentId, siswa_id: sub.siswaId, jawaban: sub.jawaban, file_path: sub.filePath, nilai: sub.nilai, feedback: sub.feedback, submitted_at: sub.submittedAt, dinilai_at: sub.dinilaiAt } : null,
    };
  }));
  res.json(result);
});

router.post("/tugas/:id/submit", async (req, res) => {
  const id = Number(req.params.id);
  const userId = req.session.userId!;
  const { jawaban, file_path } = req.body;
  const [s] = await db.insert(submissionsTable).values({
    assignmentId: id, siswaId: userId,
    jawaban: jawaban ?? null, filePath: file_path ?? null,
  }).returning();
  res.status(201).json({ id: s.id, assignment_id: s.assignmentId, siswa_id: s.siswaId, jawaban: s.jawaban, file_path: s.filePath, nilai: s.nilai, feedback: s.feedback, submitted_at: s.submittedAt, dinilai_at: s.dinilaiAt });
});

// ── NILAI ─────────────────────────────────────────────────────────────────
router.get("/nilai", async (req, res) => {
  const userId = req.session.userId!;
  const subs = await db.select({
    s: submissionsTable,
    judul_tugas: assignmentsTable.judul,
    mapel_nama: mataPelajaranTable.namaMapel,
    nilai_maks: assignmentsTable.nilaiMaks,
  }).from(submissionsTable)
    .innerJoin(assignmentsTable, eq(submissionsTable.assignmentId, assignmentsTable.id))
    .innerJoin(mataPelajaranTable, eq(assignmentsTable.mapelId, mataPelajaranTable.id))
    .where(eq(submissionsTable.siswaId, userId));
  res.json(subs.map(({ s, judul_tugas, mapel_nama, nilai_maks }) => ({
    assignment_id: s.assignmentId, judul_tugas, mapel_nama, nilai_maks,
    nilai: s.nilai, feedback: s.feedback, dinilai_at: s.dinilaiAt,
  })));
});

export default router;
