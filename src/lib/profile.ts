import manifestJson from "./profile-manifest.json";
import { site } from "./site";

export type ProfileVariant = {
  src: string;
  width: number;
  height: number;
  blurDataURL?: string;
};

type Manifest = {
  available: boolean;
  portrait: ProfileVariant | null;
  square: ProfileVariant | null;
};

const manifest = manifestJson as Manifest;

export const profilePhoto = {
  available: manifest.available && Boolean(manifest.portrait && manifest.square),
  portrait: manifest.portrait,
  square: manifest.square,
  /**
   * The subject stands slightly right of centre with the head near the top of
   * the frame, so square-cropped renderings of the 4:5 asset need to bias
   * upward or they cut the chin.
   */
  objectPosition: "50% 18%",
  alt: `${site.name}, ${site.title}, photographed at a technology conference`,
};

export const monogram = site.name
  .split(" ")
  .map((part) => part[0])
  .join("")
  .slice(0, 2)
  .toUpperCase();
