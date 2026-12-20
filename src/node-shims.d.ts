/* ------------------------------------------------------------------ */
/* Ambient Node.js shims                                              */
/* ------------------------------------------------------------------ */
/* @types/node is not a dependency of this project. These type-only      */
/* declarations let the server layer (imported by tests) typecheck      */
/* strictly under the project tsconfig without emitting anything.       */
/* ------------------------------------------------------------------ */

declare module "node:http" {
  export class IncomingMessage {
    readonly method?: string;
    readonly url?: string;
    readonly headers: { [key: string]: string };
    on(event: string, listener: (...args: any[]) => void): this;
  }

  export class ServerResponse {
    statusCode: number;
    setHeader(name: string, value: string): this;
    write(chunk: any, encoding?: any): boolean;
    end(chunk?: any, encoding?: any): this;
    readonly writableEnded: boolean;
  }

  export function createServer(
    requestListener: (req: IncomingMessage, res: ServerResponse) => void,
  ): any;
}

declare module "node:fs/promises" {
  export function readFile(path: string, encoding: string): Promise<string>;
  export function writeFile(path: string, data: string, encoding?: string): Promise<void>;
  export function mkdir(
    path: string,
    options: { recursive: boolean },
  ): Promise<void>;
  export function rm(
    path: string,
    options: { recursive: boolean; force: boolean },
  ): Promise<void>;
}

declare module "node:path" {
  export function join(...paths: string[]): string;
  export function dirname(path: string): string;
}

declare const process: {
  env?: { [key: string]: string };
  cwd(): string;
  argv: string[];
};

declare const Buffer: {
  from(input: any, encoding?: any): any;
  concat(list: any[]): any;
};

interface ImportMeta {
  main?: boolean;
}

declare module "node:test" {
  export function test(name: string, fn: () => void | Promise<void>): void;
  export function test(
    name: string,
    options: object,
    fn: () => void | Promise<void>,
  ): void;
}

declare module "node:assert" {
  export function strict<T>(
    actual: T,
    expected: T,
    message?: string | Error,
  ): void;
  export function strictEqual<T>(
    actual: T,
    expected: T,
    message?: string | Error,
  ): void;
  export function ok(value: unknown, message?: string): void;
  export function equal(actual: unknown, expected: unknown, message?: string): void;
  export function deepStrictEqual(actual: unknown, expected: unknown, message?: string): void;
  export function throws(
    fn: () => unknown,
    validator?: (err: Error) => unknown | boolean,
  ): void;
  export function rejects<T>(
    promise: Promise<T>,
    validator?: (err: Error) => unknown | boolean,
  ): Promise<void>;
}
