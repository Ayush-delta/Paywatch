import crypto from "node:crypto";
import { Request } from "express";

export function getClientIp(req: Request) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") return forwarded.split(",")[0].trim();
  return req.socket.remoteAddress || undefined;
}

export function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function parseCookies(header?: string) {
  const cookies: Record<string, string> = {};
  if (!header) return cookies;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    const key = decodeURIComponent(part.slice(0, index).trim());
    const value = decodeURIComponent(part.slice(index + 1).trim());
    cookies[key] = value;
  }
  return cookies;
}

export function setRefreshCookie(res: any, token: string) {
  const secure = process.env.NODE_ENV === "production";
  res.setHeader("Set-Cookie", `refreshToken=${encodeURIComponent(token)}; HttpOnly; Path=/api/v1/auth; Max-Age=604800; SameSite=${secure ? "None" : "Lax"}${secure ? "; Secure" : ""}`);
}

export function clearRefreshCookie(res: any) {
  const secure = process.env.NODE_ENV === "production";
  res.setHeader("Set-Cookie", `refreshToken=; HttpOnly; Path=/api/v1/auth; Max-Age=0; SameSite=${secure ? "None" : "Lax"}${secure ? "; Secure" : ""}`);
}

export function addMonths(date: Date, months: number) {
  const result = new Date(date);
  const day = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() + months);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(day, lastDay));
  return result;
}

export function addFrequency(date: Date, frequency: string) {
  switch (frequency.toLowerCase()) {
    case "weekly": {
      const d = new Date(date); d.setDate(d.getDate() + 7); return d;
    }
    case "quarterly": return addMonths(date, 3);
    case "yearly":
    case "annual": {
      const d = new Date(date); d.setFullYear(d.getFullYear() + 1); return d;
    }
    default: return addMonths(date, 1);
  }
}

export function normalizeMerchant(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}
