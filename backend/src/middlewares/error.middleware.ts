import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

export function notFound(req: Request, res: Response) {
  res.status(404).json({ success: false, error: "Route not found" });
}

export function errorHandler(error: any, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    return res.status(400).json({ success: false, error: "Validation failed", details: error.flatten() });
  }
  console.error("[API Error]", error);
  return res.status(error?.statusCode || 500).json({ success: false, error: "Internal server error" });
}
