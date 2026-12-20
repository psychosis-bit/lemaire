/* ------------------------------------------------------------------ */
/* JSON-file persistence layer                                        */
/* ------------------------------------------------------------------ */
/* File-based repositories for orders, carts and idempotency keys.      */
/* Intended for a single-process deployment; swap the backing store     */
/* for a real database at scale.                                        */
/* ------------------------------------------------------------------ */

import * as fs from "node:fs/promises";
import path from "node:path";
import { type OrderRecord, type CartState } from "../src/contracts/types";
import { HttpError } from "./router";

export const defaultDataDir = path.join(process.cwd(), "server", "data");

interface StoredItem {
  [key: string]: unknown;
}

export class JsonStore<T extends StoredItem> {
  private readonly filePath: string;
  private readonly idKey: string;

  constructor(dir: string, fileName: string, idKey = "id") {
    this.filePath = path.join(dir, fileName);
    this.idKey = idKey;
  }

  async list(): Promise<T[]> {
    try {
      const raw = await fs.readFile(this.filePath, "utf8");
      const data = JSON.parse(raw);
      return Array.isArray(data) ? (data as T[]) : [];
    } catch (err) {
      if ((err as { code?: string }).code === "ENOENT") return [];
      throw err;
    }
  }

  async get(id: string): Promise<T | undefined> {
    const items = await this.list();
    return items.find((item) => String(item[this.idKey]) === id);
  }

  async create(item: T): Promise<T> {
    const items = await this.list();
    if (
      items.some(
        (existing) =>
          String(existing[this.idKey]) === String((item as Record<string, unknown>)[this.idKey]),
      )
    ) {
      throw new HttpError(
        `Item ${(item as Record<string, unknown>)[this.idKey]} already exists`,
        { status: 409, code: "conflict" },
      );
    }
    items.push(item);
    await this.write(items);
    return item;
  }

  async set(id: string, item: T): Promise<void> {
    const items = await this.list();
    const index = items.findIndex((existing) => String(existing[this.idKey]) === id);
    if (index === -1) {
      items.push(item);
    } else {
      items[index] = item;
    }
    await this.write(items);
  }

  private async write(items: T[]): Promise<void> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(this.filePath, JSON.stringify(items, null, 2), "utf8");
  }
}

export class OrderRepository extends JsonStore<OrderRecord> {
  constructor(dir: string) {
    super(dir, "orders.json");
  }
}

export class CartRepository extends JsonStore<CartState> {
  constructor(dir: string) {
    super(dir, "carts.json");
  }
}

export interface IdempotencyRecord {
  key: string;
  orderId: string;
  createdAt: string;
  response: unknown;
  [key: string]: unknown;
}

export class IdempotencyStore extends JsonStore<IdempotencyRecord> {
  constructor(dir: string) {
    super(dir, "idempotency.json", "key");
  }
}

export function createOrderRepository(dir: string = defaultDataDir) {
  return new OrderRepository(dir);
}

export function createCartRepository(dir: string = defaultDataDir) {
  return new CartRepository(dir);
}

export function createIdempotencyStore(dir: string = defaultDataDir) {
  return new IdempotencyStore(dir);
}
