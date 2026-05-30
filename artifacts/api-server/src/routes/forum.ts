import { Router } from "express";
import { db, forumTopicsTable, forumRepliesTable, usersTable, mataPelajaranTable, kelasMapelTable } from "@workspace/db";
import { eq, and, count, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();
router.use(requireAuth);

router.get("/topics", async (req, res) => {
  const { mapel_id } = req.query as { mapel_id?: string };
  const rows = await db.select({
    id: forumTopicsTable.id,
    mapel_id: forumTopicsTable.mapelId,
    mapel_nama: mataPelajaranTable.namaMapel,
    kelas_id: forumTopicsTable.kelasId,
    user_id: forumTopicsTable.userId,
    user_nama: usersTable.nama,
    user_role: usersTable.role,
    judul: forumTopicsTable.judul,
    isi: forumTopicsTable.isi,
    created_at: forumTopicsTable.createdAt,
    updated_at: forumTopicsTable.updatedAt,
  }).from(forumTopicsTable)
    .innerJoin(usersTable, eq(forumTopicsTable.userId, usersTable.id))
    .leftJoin(mataPelajaranTable, eq(forumTopicsTable.mapelId, mataPelajaranTable.id))
    .where(mapel_id ? eq(forumTopicsTable.mapelId, Number(mapel_id)) : sql`1=1`);

  const result = await Promise.all(rows.map(async (t) => {
    const [{ c }] = await db.select({ c: count() }).from(forumRepliesTable).where(eq(forumRepliesTable.topicId, t.id));
    return { ...t, reply_count: Number(c) };
  }));
  res.json(result);
});

router.post("/topics", async (req, res) => {
  const userId = req.session.userId!;
  const { mapel_id, kelas_id, judul, isi } = req.body;
  const [t] = await db.insert(forumTopicsTable).values({ mapelId: mapel_id, kelasId: kelas_id, userId, judul, isi }).returning();
  res.status(201).json({ id: t.id, mapel_id: t.mapelId, kelas_id: t.kelasId, user_id: t.userId, judul: t.judul, isi: t.isi, reply_count: 0, created_at: t.createdAt, updated_at: t.updatedAt });
});

router.get("/topics/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [topic] = await db.select({
    id: forumTopicsTable.id, mapel_id: forumTopicsTable.mapelId, mapel_nama: mataPelajaranTable.namaMapel,
    kelas_id: forumTopicsTable.kelasId, user_id: forumTopicsTable.userId, user_nama: usersTable.nama,
    user_role: usersTable.role, judul: forumTopicsTable.judul, isi: forumTopicsTable.isi,
    created_at: forumTopicsTable.createdAt, updated_at: forumTopicsTable.updatedAt,
  }).from(forumTopicsTable)
    .innerJoin(usersTable, eq(forumTopicsTable.userId, usersTable.id))
    .leftJoin(mataPelajaranTable, eq(forumTopicsTable.mapelId, mataPelajaranTable.id))
    .where(eq(forumTopicsTable.id, id)).limit(1);
  if (!topic) { res.status(404).json({ error: "Not found" }); return; }
  const replies = await db.select({
    id: forumRepliesTable.id, topic_id: forumRepliesTable.topicId, user_id: forumRepliesTable.userId,
    user_nama: usersTable.nama, user_role: usersTable.role, isi: forumRepliesTable.isi,
    created_at: forumRepliesTable.createdAt, updated_at: forumRepliesTable.updatedAt,
  }).from(forumRepliesTable)
    .innerJoin(usersTable, eq(forumRepliesTable.userId, usersTable.id))
    .where(eq(forumRepliesTable.topicId, id));
  res.json({ ...topic, replies });
});

router.put("/topics/:id", async (req, res) => {
  const id = Number(req.params.id);
  const userId = req.session.userId!;
  const { judul, isi } = req.body;
  const [t] = await db.select().from(forumTopicsTable).where(eq(forumTopicsTable.id, id)).limit(1);
  if (!t) { res.status(404).json({ error: "Not found" }); return; }
  if (t.userId !== userId && req.session.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const [updated] = await db.update(forumTopicsTable).set({ judul, isi }).where(eq(forumTopicsTable.id, id)).returning();
  res.json({ id: updated.id, mapel_id: updated.mapelId, kelas_id: updated.kelasId, user_id: updated.userId, judul: updated.judul, isi: updated.isi, reply_count: 0, created_at: updated.createdAt, updated_at: updated.updatedAt });
});

router.delete("/topics/:id", async (req, res) => {
  const id = Number(req.params.id);
  const userId = req.session.userId!;
  const [t] = await db.select().from(forumTopicsTable).where(eq(forumTopicsTable.id, id)).limit(1);
  if (!t) { res.status(404).json({ error: "Not found" }); return; }
  if (t.userId !== userId && req.session.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  await db.delete(forumTopicsTable).where(eq(forumTopicsTable.id, id));
  res.json({ message: "Deleted" });
});

router.post("/topics/:id/replies", async (req, res) => {
  const topicId = Number(req.params.id);
  const userId = req.session.userId!;
  const { isi } = req.body;
  const [r] = await db.insert(forumRepliesTable).values({ topicId, userId, isi }).returning();
  res.status(201).json({ id: r.id, topic_id: r.topicId, user_id: r.userId, isi: r.isi, created_at: r.createdAt, updated_at: r.updatedAt });
});

router.put("/replies/:id", async (req, res) => {
  const id = Number(req.params.id);
  const userId = req.session.userId!;
  const { isi } = req.body;
  const [r] = await db.select().from(forumRepliesTable).where(eq(forumRepliesTable.id, id)).limit(1);
  if (!r) { res.status(404).json({ error: "Not found" }); return; }
  if (r.userId !== userId && req.session.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const [updated] = await db.update(forumRepliesTable).set({ isi }).where(eq(forumRepliesTable.id, id)).returning();
  res.json({ id: updated.id, topic_id: updated.topicId, user_id: updated.userId, isi: updated.isi, created_at: updated.createdAt, updated_at: updated.updatedAt });
});

router.delete("/replies/:id", async (req, res) => {
  const id = Number(req.params.id);
  const userId = req.session.userId!;
  const [r] = await db.select().from(forumRepliesTable).where(eq(forumRepliesTable.id, id)).limit(1);
  if (!r) { res.status(404).json({ error: "Not found" }); return; }
  if (r.userId !== userId && req.session.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  await db.delete(forumRepliesTable).where(eq(forumRepliesTable.id, id));
  res.json({ message: "Deleted" });
});

export default router;
