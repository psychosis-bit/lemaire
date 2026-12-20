/* ------------------------------------------------------------------ */
/* AspectImage                                                        */
/* ------------------------------------------------------------------ */
/* Aspect-ratio locked product imagery. Prevents layout shift by      */
/* reserving the image box from the media's width/height before the   */
/* file loads. Unmapped or failed reference media renders a pending   */
/* placeholder instead of inventing a picture.                        */
/* ------------------------------------------------------------------ */

import React from "react";
import { cn } from "@/lib/cn";

interface AspectImageProps {
  src: string;
  alt: string | null;
  width?: number | null;
  height?: number | null;
  priority?: boolean;
  className?: string;
  pendingLabel?: string;
}

function getAspectRatio(
  width: number | null | undefined,
  height: number | null | undefined,
): number | undefined {
  if (!width || !height || width <= 0 || height <= 0) return undefined;
  return height / width;
}

export function AspectImage({
  src,
  alt,
  width,
  height,
  priority = false,
  className,
  pendingLabel = "Image pending",
}: AspectImageProps): React.ReactNode {
  const ratio = getAspectRatio(width, height);
  const hasSource = Boolean(src);
  const [broken, setBroken] = React.useState<boolean>(false);

  const containerStyle: React.CSSProperties = {};
  if (ratio) containerStyle.aspectRatio = ratio;

  const containerClass = cn(
    "flex items-center justify-center overflow-hidden border border-hairline bg-ground-chalk text-ink-faint text-xs",
    className,
  );

  const imgWidth = width ? width : undefined;
  const imgHeight = height ? height : undefined;

  return (
    <div style={containerStyle} className={containerClass}>
      {hasSource && !broken ? (
        <img
          src={src}
          alt={alt ?? ""}
          width={imgWidth}
          height={imgHeight}
          decoding="async"
          loading={priority ? "eager" : "lazy"}
          onError={() => setBroken(true)}
          className="block w-full h-full object-cover object-center"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <span
            className="text-ink-muted"
            aria-label={broken ? "Failed to load image" : alt ?? pendingLabel}
          >
            {broken ? "Failed to load image" : alt ?? pendingLabel}
          </span>
        </div>
      )}
    </div>
  );
}
