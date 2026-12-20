/* ------------------------------------------------------------------ */
/* HTTP application router                                            */
/* ------------------------------------------------------------------ */
/* Tiny router for the LEMAIRE API: method + path matching, JSON body   */
/* parsing, structured error responses. No framework dependencies.      */
/* ------------------------------------------------------------------ */

import { type IncomingMessage, type ServerResponse } from "node:http";

export interface Route {
  method: string;
  path: string | RegExp;
  paramNames?: string[];
  handler: (
    req: IncomingMessage,
    res: ServerResponse,
    params: Record<string, string>,
  ) => unknown | Promise<unknown>;
}

export class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields?: Record<string, string[]>;

  constructor(
    message: string,
    options: { status?: number; code?: string; fields?: Record<string, string[]> } = {},
  ) {
    super(message);
    this.name = "HttpError";
    this.status = options.status ?? 500;
    this.code = options.code ?? "server";
    this.fields = options.fields;
  }
}

export class ValidationError extends HttpError {
  constructor(message: string, fields: Record<string, string[]> = {}) {
    super(message, { status: 400, code: "validation", fields });
    this.name = "ValidationError";
  }
}

export function sendJson(
  res: ServerResponse,
  status: number,
  body: unknown,
): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
}

export function readBody(req: IncomingMessage): Promise<string> {
  if (typeof (req as { body?: string }).body === "string") {
    return Promise.resolve((req as { body?: string }).body!);
  }
  return new Promise((resolve, reject) => {
    const chunks: any[] = [];
    req.on("data", (chunk: any) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks as any[]).toString("utf8")));
    req.on("error", reject);
  });
}

export function createApp(routes: Route[]) {
  return async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
    res.setHeader("Content-Type", "application/json");
    const url = new URL(req.url ?? "/", "http://localhost");

    let match: Route | undefined;
    let params: Record<string, string> = {};
    for (const route of routes) {
      if (route.method !== req.method) continue;
      if (typeof route.path === "string") {
        if (route.path !== url.pathname) continue;
        match = route;
        break;
      }
      const exec = route.path.exec(url.pathname);
      if (!exec) continue;
      match = route;
      params = Object.fromEntries(
        (route.paramNames ?? []).map((name, index) => [name, exec[index + 1] ?? ""]),
      );
      break;
    }

    if (!match) {
      sendJson(res, 404, { error: { code: "not_found", message: "Route not found" } });
      return;
    }

    try {
      const result = await match.handler(req, res, params);
      if (!res.writableEnded) {
        sendJson(res, 200, result);
      }
    } catch (err) {
      if (res.writableEnded) return;
      if (err instanceof HttpError) {
        sendJson(res, err.status, {
          error: {
            code: err.code,
            message: err.message,
            ...(err.fields ? { fields: err.fields } : {}),
          },
        });
        return;
      }
      const status = (err as { status?: number }).status;
      const code = (err as { code?: string }).code;
      if (typeof status === "number") {
        sendJson(res, status, {
          error: { code: code ?? "server", message: err instanceof Error ? err.message : String(err) },
        });
        return;
      }
      sendJson(res, 500, {
        error: {
          code: "server",
          message: err instanceof Error ? err.message : "Unexpected error",
        },
      });
    }
  };
}
