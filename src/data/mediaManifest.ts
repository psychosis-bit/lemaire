/* ------------------------------------------------------------------ */
/* Media manifest                                                     */
/* ------------------------------------------------------------------ */
/* Maps uploaded reference photos and the registered public/media     */
/* assets to contract-compliant ProductMedia entries. A mapping       */
/* records only media (id, type, url, alt, role, dimensions) — it     */
/* never invents garment SKUs, specs, or product ownership.           */
/* ------------------------------------------------------------------ */

import { z } from "zod";
import {
  ProductMediaSchema,
  type ProductMedia,
  type ProductMediaType,
  type ProductMediaRole,
} from "../contracts/types";

export const MediaManifestVersion = 1 as const;

export const UploadedReferenceSchema = z.object({
  referenceId: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number().int().nonnegative(),
  uploadedAt: z.string().datetime(),
});
export type UploadedReference = z.infer<typeof UploadedReferenceSchema>;

export const MediaMappingSchema = z.object({
  referenceId: z.string(),
  media: ProductMediaSchema,
});
export type MediaMapping = z.infer<typeof MediaMappingSchema>;

export const MediaManifestSchema = z.object({
  version: z.literal(MediaManifestVersion),
  references: z.array(UploadedReferenceSchema),
  mappings: z.array(MediaMappingSchema),
});
export type MediaManifest = z.infer<typeof MediaManifestSchema>;

export interface MediaManifestStorage {
  read(): string | null;
  write(value: string): void;
}

export interface MediaManifestApi {
  registerReference(input: {
    mimeType: string;
    sizeBytes: number;
    referenceId?: string;
    uploadedAt?: string;
  }): UploadedReference;
  mapReference(input: {
    referenceId: string;
    role: ProductMediaRole;
    alt?: string | null;
    type?: ProductMediaType;
    width?: number;
    height?: number;
    duration?: number;
  }): ProductMedia;
  mediaForReference(referenceId: string): ProductMedia | null;
  unmapReference(referenceId: string): boolean;
  mediaForReferences(referenceIds: string[]): ProductMedia[];
  manifest(): MediaManifest;
  persist(): void;
}

/* ------------------------------------------------------------------ */
/* Registered public/media assets                                     */
/* ------------------------------------------------------------------ */

/**
 * Origin used when the manifest is evaluated outside a browser (Node
 * tests, API server). In the browser the current origin is used, so the
 * same manifest resolves correctly on any dev or preview port.
 */
export const FALLBACK_MEDIA_ORIGIN = "http://localhost:5173";

function runtimeOrigin(): string {
  const location = (globalThis as { location?: { origin?: string } }).location;
  return location?.origin && location.origin !== "null"
    ? location.origin
    : FALLBACK_MEDIA_ORIGIN;
}

/**
 * Resolve a `/media/...` public path to the absolute URL required by
 * ProductMediaSchema (`z.string().url()`).
 */
export function publicMediaUrl(
  publicPath: string,
  origin: string = runtimeOrigin(),
): string {
  return new URL(publicPath, origin).href;
}

interface PublicMediaDefinition {
  readonly file: string;
  readonly role: ProductMediaRole;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
  readonly sizeBytes: number;
  readonly uploadedAt: string;
}

/**
 * The 18 unique image files in public/media/, in registration order
 * (media-01 … media-18). `sizeBytes` and `uploadedAt` are the actual
 * file metadata; `width`/`height` are the registered display dimensions.
 */
const publicMediaDefinitions: readonly PublicMediaDefinition[] = [
  {
    file: "download (40).jpg",
    role: "look",
    width: 1200,
    height: 1600,
    alt: "Black-and-white editorial look in an oversized dark blazer, striped tie and wide trousers",
    sizeBytes: 44997,
    uploadedAt: "2026-12-20T18:15:36Z",
  },
  {
    file: "download (39).jpg",
    role: "look",
    width: 1200,
    height: 1600,
    alt: "Editorial look with a brown tweed blazer, striped tie and wide navy trousers, seated",
    sizeBytes: 99243,
    uploadedAt: "2026-12-20T18:15:31Z",
  },
  {
    file: "download (38).jpg",
    role: "look",
    width: 1200,
    height: 1600,
    alt: "Editorial look with a brown leather bomber jacket and layered grey-brown tailoring",
    sizeBytes: 48048,
    uploadedAt: "2026-12-20T18:15:26Z",
  },
  {
    file: "download (37).jpg",
    role: "alternate",
    width: 1200,
    height: 1600,
    alt: "Editorial alternate in a camel tailored jacket, striped tie and wide trousers",
    sizeBytes: 35370,
    uploadedAt: "2026-12-20T18:15:20Z",
  },
  {
    file: "QUA Summer '26.jpg",
    role: "detail",
    width: 1200,
    height: 1600,
    alt: "Editorial detail in a chocolate pleated top, sunglasses and wide black trousers",
    sizeBytes: 45009,
    uploadedAt: "2026-12-20T18:15:07Z",
  },
  {
    file: "M C K E N N A.jpg",
    role: "primary",
    width: 1200,
    height: 1600,
    alt: "Black-and-white primary look in a long dark coat among sculptural stones",
    sizeBytes: 59194,
    uploadedAt: "2026-12-20T18:14:57Z",
  },
  {
    file: "download (35).jpg",
    role: "look",
    width: 1200,
    height: 1600,
    alt: "Editorial look in a dark structured top beside stacked spools of thread",
    sizeBytes: 54453,
    uploadedAt: "2026-12-20T18:14:50Z",
  },
  {
    file: "Armani.jpg",
    role: "alternate",
    width: 1200,
    height: 1600,
    alt: "Editorial alternate in a grey hooded leather jacket and grey wide trousers",
    sizeBytes: 46256,
    uploadedAt: "2026-12-20T18:14:37Z",
  },
  {
    file: "download (34).jpg",
    role: "primary",
    width: 1200,
    height: 1600,
    alt: "Primary look in a grey asymmetric textured coat and black wide trousers",
    sizeBytes: 52159,
    uploadedAt: "2026-12-20T18:14:32Z",
  },
  {
    file: "download (33).jpg",
    role: "primary",
    width: 1200,
    height: 1600,
    alt: "Primary look in an oversized camel coat and matching wide trousers",
    sizeBytes: 61607,
    uploadedAt: "2026-12-20T18:14:26Z",
  },
  {
    file: "download (32).jpg",
    role: "look",
    width: 1600,
    height: 1000,
    alt: "Black-and-white editorial look of a motion-blurred crowd in a bright hall",
    sizeBytes: 31203,
    uploadedAt: "2026-12-20T18:12:49Z",
  },
  {
    file: "download (31).jpg",
    role: "look",
    width: 1200,
    height: 1600,
    alt: "Black-and-white editorial look in a flowing dark dress against a white wall",
    sizeBytes: 38046,
    uploadedAt: "2026-12-20T18:11:21Z",
  },
  {
    file: "Minimalist Fashion Editorial — Strong Silhouette.jpg",
    role: "look",
    width: 1200,
    height: 1600,
    alt: "Black-and-white editorial look in a dark oversized blazer with a cast shadow",
    sizeBytes: 33311,
    uploadedAt: "2026-12-20T18:11:09Z",
  },
  {
    file: "download (30).jpg",
    role: "primary",
    width: 1200,
    height: 1600,
    alt: "Black-and-white primary look in a pale tailored pantsuit against a grey backdrop",
    sizeBytes: 47762,
    uploadedAt: "2026-12-20T18:10:51Z",
  },
  {
    file: "download (29).jpg",
    role: "primary",
    width: 1200,
    height: 1600,
    alt: "Black-and-white primary look in a sculptural dark outfit with long pale hair",
    sizeBytes: 50735,
    uploadedAt: "2026-12-20T18:10:44Z",
  },
  {
    file: "download (28).jpg",
    role: "look",
    width: 1600,
    height: 1066,
    alt: "Black-and-white editorial look with a dark figure in swirling white fabric",
    sizeBytes: 23638,
    uploadedAt: "2026-12-20T18:10:20Z",
  },
  {
    file: "Black dress editorial _ AI fashion mood.jpg",
    role: "look",
    width: 1600,
    height: 900,
    alt: "Black-and-white editorial look in a strapless black dress and sunglasses",
    sizeBytes: 15418,
    uploadedAt: "2026-12-20T18:08:21Z",
  },
  {
    file: "download (36).jpg",
    role: "look",
    width: 1200,
    height: 1600,
    alt: "Editorial look in a camel coat with a raised arm against a pale backdrop",
    sizeBytes: 61260,
    uploadedAt: "2026-12-20T18:15:10Z",
  },
];

function publicMediaReferenceId(file: string): string {
  return `/media/${file}`;
}

/**
 * Static manifest of the 18 registered public/media assets, validated
 * against MediaManifestSchema: 18 unique references and 18 unique
 * mappings (no stale 19th entry, no duplicate `download (33).jpg`).
 */
export const publicMediaManifest: MediaManifest = MediaManifestSchema.parse({
  version: MediaManifestVersion,
  references: publicMediaDefinitions.map(({ file, sizeBytes, uploadedAt }) => ({
    referenceId: publicMediaReferenceId(file),
    mimeType: "image/jpeg",
    sizeBytes,
    uploadedAt,
  })),
  mappings: publicMediaDefinitions.map(
    ({ file, role, width, height, alt }, index) => ({
      referenceId: publicMediaReferenceId(file),
      media: {
        id: `media-${String(index + 1).padStart(2, "0")}`,
        type: "image",
        url: publicMediaUrl(publicMediaReferenceId(file)),
        alt,
        role,
        width,
        height,
      },
    }),
  ),
});

/** The 18 registered public/media entries in manifest order (media-01 … media-18). */
export const publicMedia: readonly ProductMedia[] =
  publicMediaManifest.mappings.map((mapping) => mapping.media);

/** Look up a registered public/media entry by its `/media/<file>` reference id. */
export function publicMediaByReference(referenceId: string): ProductMedia | null {
  return (
    publicMediaManifest.mappings.find(
      (mapping) => mapping.referenceId === referenceId,
    )?.media ?? null
  );
}

/* ------------------------------------------------------------------ */
/* Uploaded-reference manifest API                                    */
/* ------------------------------------------------------------------ */

export function createReferenceId(): string {
  return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function mediaUrlForReference(referenceId: string): string {
  // Blob and data URLs are served directly by the browser. Registered
  // public/media paths resolve against the current origin. Everything
  // else is exposed through the media endpoint; the mapping never
  // invents a SKU.
  if (referenceId.startsWith("blob:") || referenceId.startsWith("data:")) {
    return referenceId;
  }
  if (referenceId.startsWith("/media/")) {
    return publicMediaUrl(referenceId);
  }
  return `/api/media/${encodeURIComponent(referenceId)}`;
}

function mediaForUploadedReference(input: {
  referenceId: string;
  mimeType: string;
  role: ProductMediaRole;
  alt?: string | null;
  type?: ProductMediaType;
  width?: number;
  height?: number;
  duration?: number;
}): ProductMedia {
  const type = input.type ?? (input.mimeType.startsWith("video/") ? "video" : "image");
  if (type === "image" && !input.mimeType.startsWith("image/")) {
    throw new Error(`Reference is not an image (${input.mimeType})`);
  }
  if (type === "video" && !input.mimeType.startsWith("video/")) {
    throw new Error(`Reference is not a video (${input.mimeType})`);
  }

  return ProductMediaSchema.parse({
    id: `media-${createReferenceId()}`,
    type,
    url: mediaUrlForReference(input.referenceId),
    alt: input.alt ?? null,
    role: input.role,
    ...(input.width != null ? { width: input.width } : {}),
    ...(input.height != null ? { height: input.height } : {}),
    ...(type === "video" && input.duration != null ? { duration: input.duration } : {}),
  });
}

export function createMediaManifestApi(
  storage: MediaManifestStorage,
): MediaManifestApi {
  function readManifest(): MediaManifest {
    const raw = storage.read();
    if (!raw) {
      return { version: MediaManifestVersion, references: [], mappings: [] };
    }
    return MediaManifestSchema.parse(JSON.parse(raw));
  }

  function writeManifest(manifest: MediaManifest): void {
    storage.write(JSON.stringify(MediaManifestSchema.parse(manifest)));
  }

  return {
    /**
     * Register an uploaded reference photo (blob/data URL or opaque id).
     * Returns the reference id used to later map the photo to media.
     */
    registerReference(input: {
      mimeType: string;
      sizeBytes: number;
      referenceId?: string;
      uploadedAt?: string;
    }): UploadedReference {
      const manifest = readManifest();
      const reference: UploadedReference = {
        referenceId: input.referenceId ?? createReferenceId(),
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes,
        uploadedAt: input.uploadedAt ?? new Date().toISOString(),
      };
      if (manifest.references.some((r) => r.referenceId === reference.referenceId)) {
        throw new Error(`Reference ${reference.referenceId} is already registered`);
      }
      manifest.references.push(reference);
      writeManifest(manifest);
      return reference;
    },

    /**
     * Map a registered reference to a ProductMedia entry. Only media fields
     * are produced — no SKUs, specs, or garment data are invented.
     */
    mapReference(input: {
      referenceId: string;
      role: ProductMediaRole;
      alt?: string | null;
      type?: ProductMediaType;
      width?: number;
      height?: number;
      duration?: number;
    }): ProductMedia {
      const manifest = readManifest();
      const reference = manifest.references.find((r) => r.referenceId === input.referenceId);
      if (!reference) {
        throw new Error(`Unknown reference ${input.referenceId}`);
      }

      const media = mediaForUploadedReference({
        referenceId: input.referenceId,
        mimeType: reference.mimeType,
        role: input.role,
        alt: input.alt,
        type: input.type,
        width: input.width,
        height: input.height,
        duration: input.duration,
      });

      manifest.mappings = manifest.mappings.filter(
        (m) => m.referenceId !== input.referenceId,
      );
      manifest.mappings.push({ referenceId: input.referenceId, media });
      writeManifest(manifest);
      return media;
    },

    mediaForReference(referenceId: string): ProductMedia | null {
      const manifest = readManifest();
      const mapping = manifest.mappings.find((m) => m.referenceId === referenceId);
      return mapping?.media ?? null;
    },

    unmapReference(referenceId: string): boolean {
      const manifest = readManifest();
      const before = manifest.mappings.length;
      manifest.mappings = manifest.mappings.filter((m) => m.referenceId !== referenceId);
      if (manifest.mappings.length !== before) {
        writeManifest(manifest);
        return true;
      }
      return false;
    },

    mediaForReferences(referenceIds: string[]): ProductMedia[] {
      return referenceIds
        .map((referenceId) => this.mediaForReference(referenceId))
        .filter((media): media is ProductMedia => media !== null);
    },

    manifest(): MediaManifest {
      return readManifest();
    },

    persist(): void {
      writeManifest(readManifest());
    },
  } as const;
}
