import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { isAdminAuthenticated } from "@/lib/auth";
import { DatabaseUnavailableError, dbConnect } from "@/lib/db";

/** An error whose message is safe to show to the person using the site. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function jsonError(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

/** The connection can also drop mid-request, after dbConnect has already succeeded. */
function isConnectionError(error: unknown) {
  return error instanceof Error && /^Mongo(ose)?(ServerSelection|Network|NetworkTimeout|NotConnected|TopologyClosed)/.test(error.name);
}

function toErrorResponse(error: unknown) {
  if (error instanceof ApiError) return jsonError(error.status, error.message);

  if (error instanceof DatabaseUnavailableError || isConnectionError(error)) {
    return jsonError(503, "The database isn't available right now. Try again in a minute.");
  }

  if (error instanceof Error) {
    if (error.name === "ValidationError") return jsonError(400, error.message);
    if (error.name === "CastError") return jsonError(400, "That ID isn't valid.");
    if ((error as { code?: number }).code === 11000) {
      return jsonError(409, "Something with that name already exists.");
    }
  }

  console.error("[api]", error);
  return jsonError(500, "Something went wrong on our side. Try again.");
}

type Handler<Args extends unknown[]> = (...args: Args) => Promise<Response>;

/** Public route: connects to the database and always answers with JSON, even on failure. */
export function publicRoute<Args extends unknown[]>(handler: Handler<Args>): Handler<Args> {
  return async (...args) => {
    try {
      await dbConnect();
      return await handler(...args);
    } catch (error) {
      return toErrorResponse(error);
    }
  };
}

/** Admin route: same as publicRoute, but signed-out requests are refused before touching the database. */
export function adminRoute<Args extends unknown[]>(
  handler: Handler<Args>,
  { database = true }: { database?: boolean } = {},
): Handler<Args> {
  return async (...args) => {
    try {
      if (!(await isAdminAuthenticated())) return jsonError(401, "Sign in to continue.");
      if (database) await dbConnect();
      return await handler(...args);
    } catch (error) {
      return toErrorResponse(error);
    }
  };
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ApiError(400, "The request body isn't valid JSON.");
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new ApiError(400, "The request body must be a JSON object.");
  }
  return body as Record<string, unknown>;
}

/** Reads a text field, trimming it and enforcing a length so public forms can't store arbitrary data. */
export function text(
  body: Record<string, unknown>,
  key: string,
  { label = key, required = false, max = 500 }: { label?: string; required?: boolean; max?: number } = {},
): string {
  const raw = body[key];
  const value = typeof raw === "string" ? raw.trim() : "";
  if (required && !value) throw new ApiError(400, `${label} is required.`);
  if (value.length > max) throw new ApiError(400, `${label} must be ${max} characters or fewer.`);
  return value;
}

export function email(body: Record<string, unknown>): string {
  const value = text(body, "email", { label: "Email", required: true, max: 254 });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) throw new ApiError(400, "Enter a valid email address.");
  return value;
}

export function objectId(value: unknown, label = "ID"): string {
  if (typeof value !== "string" || !/^[a-f0-9]{24}$/i.test(value) || !isValidObjectId(value)) {
    throw new ApiError(400, `${label} isn't valid.`);
  }
  return value;
}

export function found<T>(document: T | null, label: string): T {
  if (!document) throw new ApiError(404, `${label} not found.`);
  return document;
}
