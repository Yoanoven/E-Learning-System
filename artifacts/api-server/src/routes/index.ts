import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import adminRouter from "./admin";
import guruRouter from "./guru";
import siswaRouter from "./siswa";
import forumRouter from "./forum";
import notificationsRouter from "./notifications";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/admin", adminRouter);
router.use("/guru", guruRouter);
router.use("/siswa", siswaRouter);
router.use("/forum", forumRouter);
router.use("/notifications", notificationsRouter);

export default router;
