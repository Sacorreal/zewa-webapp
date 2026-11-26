import { renderZewaShareImage, SHARE_IMAGE_SIZE } from "@/components/brand/zewa-share-image";
import { SHARE_IMAGE_ALT } from "@/lib/seo/site-metadata";

export const alt = SHARE_IMAGE_ALT;
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderZewaShareImage();
}
