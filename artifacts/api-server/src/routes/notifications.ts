import { Router } from "express";
import { db, notificationsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();
router.use(requireAuth);

router.get("/", async (req, res) => {
  const userId = req.session.userId!;
  const rows = await db.select().from(notificationsTable)
    .where(eq(notificationsTable.userId, userId))
    .orderBy(notificationsTable.createdAt);
  res.json(rows.map(n => ({ id: n.id, user_id: n.userId, pesan: n.pesan, link: n.link, is_read: n.isRead, created_at: n.createdAt })));
});

router.put("/:id/read", async (req, res) => {
  const id = Number(req.params.id);
  const userId = req.session.userId!;
  await db.update(notificationsTable).set({ isRead: 1 })
    .where(and(eq(notificationsTable.id, id), eq(notificationsTable.userId, userId)));
  res.json({ message: "Marked as read" });
});

router.put("/read-all", async (req, res) => {
  const userId = req.session.userId!;
  await db.update(notificationsTable).set({ isRead: 1 }).where(eq(notificationsTable.userId, userId));
  res.json({ message: "All marked as read" });
});

export default router;
