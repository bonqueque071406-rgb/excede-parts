import { Request, Response, NextFunction } from "express";

export function internalKeyAuth(req: Request, res: Response, next: NextFunction) {
  if (req.path === "/health") return next();   // health is public

  const key = req.headers["x-internal-key"];
  if (!key || key !== process.env.INTERNAL_API_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}
