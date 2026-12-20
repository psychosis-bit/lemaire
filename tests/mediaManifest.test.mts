import { test } from "node:test";
import * as assert from "node:assert";
import { createMediaManifestApi, type MediaManifestStorage } from "../src/data/mediaManifest";
import { ProductMediaSchema } from "../src/contracts/types";

class MemoryStorage implements MediaManifestStorage {
  private data = new Map<string, string>();
  read(): string | null {
    return this.data.get("manifest") ?? null;
  }
  write(value: string): void {
    this.data.set("manifest", value);
  }
}

test("maps an uploaded reference to contract media without inventing SKUs or specs", () => {
  const storage = new MemoryStorage();
  const manifest = createMediaManifestApi(storage);

  // Uploaded reference photos are blob: or data: URLs in the browser.
  const reference = manifest.registerReference({
    mimeType: "image/jpeg",
    sizeBytes: 12345,
    referenceId: "blob:https://lemaire.test/uploads/coat-detail.jpg",
  });
  assert.ok(typeof reference.referenceId === "string");

  const media = manifest.mapReference({
    referenceId: reference.referenceId,
    role: "detail",
    alt: "Coat detail",
  });

  // The mapped entry validates against the contract media schema.
  assert.ok(ProductMediaSchema.safeParse(media).success);
  assert.strictEqual(media.type, "image");
  assert.strictEqual(media.role, "detail");
  assert.strictEqual(media.alt, "Coat detail");
  assert.strictEqual(media.url, "blob:https://lemaire.test/uploads/coat-detail.jpg");

  // No garment SKU, specs, or product ownership is invented.
  assert.strictEqual((media as Record<string, unknown>)["sku"], undefined);
  assert.strictEqual((media as Record<string, unknown>)["specs"], undefined);

  // Round-trip lookup.
  assert.deepStrictEqual(manifest.mediaForReference(reference.referenceId), media);

  // Unmapping removes the mapping.
  assert.ok(manifest.unmapReference(reference.referenceId));
  assert.strictEqual(manifest.mediaForReference(reference.referenceId), null);
  assert.ok(!manifest.unmapReference(reference.referenceId));
});

test("blob URLs are used as-is", () => {
  const storage = new MemoryStorage();
  const manifest = createMediaManifestApi(storage);
  const reference = manifest.registerReference({
    mimeType: "image/png",
    sizeBytes: 1,
    referenceId: "blob:https://example.com/upload/1",
  });
  const media = manifest.mapReference({
    referenceId: reference.referenceId,
    role: "primary",
  });
  assert.strictEqual(media.url, "blob:https://example.com/upload/1");
});

test("unknown reference cannot be mapped", () => {
  const manifest = createMediaManifestApi(new MemoryStorage());
  assert.throws(() =>
    manifest.mapReference({ referenceId: "missing", role: "primary" }),
  );
});

test("rejects a video role for an image upload", () => {
  const storage = new MemoryStorage();
  const manifest = createMediaManifestApi(storage);
  const reference = manifest.registerReference({
    mimeType: "image/png",
    sizeBytes: 1,
  });
  assert.throws(() =>
    manifest.mapReference({ referenceId: reference.referenceId, role: "primary", type: "video" }),
  );
});

test("readManifest returns an empty manifest for empty storage", () => {
  const manifest = createMediaManifestApi(new MemoryStorage());
  assert.deepStrictEqual(manifest.manifest(), {
    version: 1,
    references: [],
    mappings: [],
  });
});


