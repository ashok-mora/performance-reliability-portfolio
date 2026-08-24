import Image from "next/image";
import { monogram, profilePhoto } from "@/lib/profile";
import { cn } from "@/lib/utils";

/**
 * A single 4:5 asset is downloaded and cropped to a square on narrow viewports
 * via aspect-ratio plus a face-biased object-position. One request, no layout
 * shift, and no separately art-directed source to keep in sync.
 */
export function ProfilePortrait({
  className,
  priority = false,
  squareOnMobile = true,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 40vw, 360px",
}: {
  className?: string;
  priority?: boolean;
  squareOnMobile?: boolean;
  sizes?: string;
}) {
  const shape = squareOnMobile
    ? "aspect-square sm:aspect-[4/5]"
    : "aspect-[4/5]";

  if (!profilePhoto.available || !profilePhoto.portrait) {
    return <MonogramPlaceholder className={cn(shape, className)} />;
  }

  const { src, width, height, blurDataURL } = profilePhoto.portrait;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-border bg-card",
        shape,
        className,
      )}
    >
      <Image
        src={src}
        alt={profilePhoto.alt}
        width={width}
        height={height}
        sizes={sizes}
        priority={priority}
        placeholder={blurDataURL ? "blur" : "empty"}
        blurDataURL={blurDataURL}
        className="h-full w-full object-cover"
        style={{ objectPosition: profilePhoto.objectPosition }}
      />
    </div>
  );
}

export function ProfileAvatar({
  size = 96,
  className,
  priority = false,
}: {
  size?: number;
  className?: string;
  priority?: boolean;
}) {
  if (!profilePhoto.available || !profilePhoto.square) {
    return (
      <MonogramPlaceholder
        className={cn("aspect-square rounded-full", className)}
        style={{ width: size, height: size }}
      />
    );
  }

  const { src, blurDataURL } = profilePhoto.square;

  return (
    <Image
      src={src}
      alt={profilePhoto.alt}
      width={size}
      height={size}
      sizes={`${size}px`}
      priority={priority}
      placeholder={blurDataURL ? "blur" : "empty"}
      blurDataURL={blurDataURL}
      className={cn(
        "rounded-full border border-border object-cover",
        className,
      )}
    />
  );
}

function MonogramPlaceholder({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      aria-hidden
      style={style}
      className={cn(
        "flex items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-card",
        className,
      )}
    >
      <span className="font-mono text-2xl tracking-widest text-muted-foreground">
        {monogram}
      </span>
    </div>
  );
}
