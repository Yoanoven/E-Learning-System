import type { Request, Response, NextFunction } from "express";

declare module "express-session" {
  interface SessionData {
    userId: number;
    role: "admin" | "guru" | "siswa";
    nama: string;
    email: string;
    kelasId: number | null;
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

export function requireRole(...roles: ("admin" | "guru" | "siswa")[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    if (!roles.includes(req.session.role as "admin" | "guru" | "siswa")) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    next();
  };
}
