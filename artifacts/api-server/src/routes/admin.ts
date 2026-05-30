import { Router } from "express";
import { db, usersTable, kelasTable, mataPelajaranTable, kelasMapelTable } from "@workspace/db";
import { eq, sql, count, desc, inArray } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { requireRole } from "../middlewares/auth";

const router = Router();
router.use(requireRole("admin"));

// ── STATS ──────────────────────────────────────────────────────────────────
router.get("/stats", async (_req, res) => {
  const [[siswaRow], [guruRow], [kelasRow], [mapelRow]] = await Promise.all([
    db.select({ c: count() }).from(usersTable).where(eq(usersTable.role, "siswa")),
    db.select({ c: count() }).from(usersTable).where(eq(usersTable.role, "guru")),
    db.select({ c: count() }).from(kelasTable),
    db.select({ c: count() }).from(mataPelajaranTable),
  ]);
  const recentUsers = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt)).limit(5);
  res.json({
    total_siswa: Number(siswaRow?.c ?? 0),
    total_guru: Number(guruRow?.c ?? 0),
    total_kelas: Number(kelasRow?.c ?? 0),
    total_mapel: Number(mapelRow?.c ?? 0),
    recent_users: recentUsers.map(u => ({ ...u, password: undefined })),
  });
});

// ── USERS ─────────────────────────────────────────────────────────────────
router.get("/users", async (req, res) => {
  const { role } = req.query as { role?: string };
  let query = db.select({
    id: usersTable.id,
    nama: usersTable.nama,
    email: usersTable.email,
    role: usersTable.role,
    kelas_id: usersTable.kelasId,
    kelas_nama: kelasTable.namaKelas,
    is_active: usersTable.isActive,
    created_at: usersTable.createdAt,
  }).from(usersTable).leftJoin(kelasTable, eq(usersTable.kelasId, kelasTable.id));
  const rows = role
    ? await query.where(eq(usersTable.role, role as "admin" | "guru" | "siswa"))
    : await query;
  res.json(rows);
});

router.post("/users", async (req, res) => {
  const { nama, email, password, role, kelas_id } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  const [user] = await db.insert(usersTable).values({
    nama, email, password: hashed,
    role: role as "admin" | "guru" | "siswa",
    kelasId: kelas_id ?? null,
  }).returning();
  res.status(201).json({ ...user, password: undefined });
});

router.get("/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.select({
    id: usersTable.id,
    nama: usersTable.nama,
    email: usersTable.email,
    role: usersTable.role,
    kelas_id: usersTable.kelasId,
    kelas_nama: kelasTable.namaKelas,
    is_active: usersTable.isActive,
    created_at: usersTable.createdAt,
  }).from(usersTable).leftJoin(kelasTable, eq(usersTable.kelasId, kelasTable.id)).where(eq(usersTable.id, id)).limit(1);
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(row);
});

router.put("/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { nama, email, password, role, kelas_id, is_active } = req.body;
  const updates: Record<string, unknown> = { nama, email, role, kelasId: kelas_id ?? null };
  if (is_active !== undefined) updates.isActive = is_active;
  if (password) updates.password = await bcrypt.hash(password, 10);
  const [user] = await db.update(usersTable).set(updates as Parameters<typeof db.update>[0]).where(eq(usersTable.id, id)).returning();
  if (!user) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ...user, password: undefined });
});

router.delete("/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(usersTable).where(eq(usersTable.id, id));
  res.json({ message: "User deleted" });
});

// ── KELAS ─────────────────────────────────────────────────────────────────
router.get("/kelas", async (_req, res) => {
  const rows = await db.select({
    id: kelasTable.id,
    nama_kelas: kelasTable.namaKelas,
    jurusan: kelasTable.jurusan,
    tahun_ajaran: kelasTable.tahunAjaran,
    created_at: kelasTable.createdAt,
  }).from(kelasTable);
  const result = await Promise.all(rows.map(async k => {
    const [{ c }] = await db.select({ c: count() }).from(usersTable).where(eq(usersTable.kelasId, k.id));
    return { ...k, jumlah_siswa: Number(c) };
  }));
  res.json(result);
});

router.post("/kelas", async (req, res) => {
  const { nama_kelas, jurusan, tahun_ajaran } = req.body;
  const [kelas] = await db.insert(kelasTable).values({ namaKelas: nama_kelas, jurusan, tahunAjaran: tahun_ajaran }).returning();
  res.status(201).json({ id: kelas.id, nama_kelas: kelas.namaKelas, jurusan: kelas.jurusan, tahun_ajaran: kelas.tahunAjaran, created_at: kelas.createdAt });
});

router.get("/kelas/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [k] = await db.select().from(kelasTable).where(eq(kelasTable.id, id)).limit(1);
  if (!k) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ id: k.id, nama_kelas: k.namaKelas, jurusan: k.jurusan, tahun_ajaran: k.tahunAjaran, created_at: k.createdAt });
});

router.put("/kelas/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { nama_kelas, jurusan, tahun_ajaran } = req.body;
  const [k] = await db.update(kelasTable).set({ namaKelas: nama_kelas, jurusan, tahunAjaran: tahun_ajaran }).where(eq(kelasTable.id, id)).returning();
  if (!k) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ id: k.id, nama_kelas: k.namaKelas, jurusan: k.jurusan, tahun_ajaran: k.tahunAjaran, created_at: k.createdAt });
});

router.delete("/kelas/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [{ c }] = await db.select({ c: count() }).from(usersTable).where(eq(usersTable.kelasId, id));
  if (Number(c) > 0) { res.status(400).json({ error: "Kelas masih memiliki siswa" }); return; }
  await db.delete(kelasTable).where(eq(kelasTable.id, id));
  res.json({ message: "Kelas deleted" });
});

// ── MAPEL ─────────────────────────────────────────────────────────────────
async function getMapelWithDetails(mapelId?: number) {
  const rows = await db.select({
    id: mataPelajaranTable.id,
    nama_mapel: mataPelajaranTable.namaMapel,
    deskripsi: mataPelajaranTable.deskripsi,
    guru_id: mataPelajaranTable.guruId,
    guru_nama: usersTable.nama,
    created_at: mataPelajaranTable.createdAt,
  }).from(mataPelajaranTable)
    .leftJoin(usersTable, eq(mataPelajaranTable.guruId, usersTable.id))
    .where(mapelId ? eq(mataPelajaranTable.id, mapelId) : sql`1=1`);

  return Promise.all(rows.map(async (m) => {
    const kelasList = await db.select({
      id: kelasTable.id,
      nama_kelas: kelasTable.namaKelas,
      jurusan: kelasTable.jurusan,
      tahun_ajaran: kelasTable.tahunAjaran,
    }).from(kelasMapelTable)
      .innerJoin(kelasTable, eq(kelasMapelTable.kelasId, kelasTable.id))
      .where(eq(kelasMapelTable.mapelId, m.id));
    return { ...m, kelas_list: kelasList };
  }));
}

router.get("/mapel", async (_req, res) => {
  res.json(await getMapelWithDetails());
});

router.post("/mapel", async (req, res) => {
  const { nama_mapel, deskripsi, guru_id, kelas_ids } = req.body;
  const [mapel] = await db.insert(mataPelajaranTable).values({ namaMapel: nama_mapel, deskripsi: deskripsi ?? null, guruId: guru_id }).returning();
  if (kelas_ids?.length) {
    await db.insert(kelasMapelTable).values(kelas_ids.map((kid: number) => ({ kelasId: kid, mapelId: mapel.id }))).onConflictDoNothing();
  }
  const result = await getMapelWithDetails(mapel.id);
  res.status(201).json(result[0]);
});

router.get("/mapel/:id", async (req, res) => {
  const id = Number(req.params.id);
  const result = await getMapelWithDetails(id);
  if (!result.length) { res.status(404).json({ error: "Not found" }); return; }
  res.json(result[0]);
});

router.put("/mapel/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { nama_mapel, deskripsi, guru_id, kelas_ids } = req.body;
  await db.update(mataPelajaranTable).set({ namaMapel: nama_mapel, deskripsi: deskripsi ?? null, guruId: guru_id }).where(eq(mataPelajaranTable.id, id));
  if (kelas_ids !== undefined) {
    await db.delete(kelasMapelTable).where(eq(kelasMapelTable.mapelId, id));
    if (kelas_ids.length) {
      await db.insert(kelasMapelTable).values(kelas_ids.map((kid: number) => ({ kelasId: kid, mapelId: id }))).onConflictDoNothing();
    }
  }
  const result = await getMapelWithDetails(id);
  if (!result.length) { res.status(404).json({ error: "Not found" }); return; }
  res.json(result[0]);
});

router.delete("/mapel/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(mataPelajaranTable).where(eq(mataPelajaranTable.id, id));
  res.json({ message: "Mapel deleted" });
});

router.post("/mapel/:id/kelas", async (req, res) => {
  const id = Number(req.params.id);
  const { kelas_ids } = req.body;
  await db.delete(kelasMapelTable).where(eq(kelasMapelTable.mapelId, id));
  if (kelas_ids?.length) {
    await db.insert(kelasMapelTable).values(kelas_ids.map((kid: number) => ({ kelasId: kid, mapelId: id }))).onConflictDoNothing();
  }
  res.json({ message: "Assigned" });
});

export default router;
