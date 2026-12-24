import Image, { type ImageProps } from "next/image";
import { asset } from "@/lib/asset";

/** next/image does not add the base path to a plain address, and the site can live in a subfolder. */
export function Picture({ src, alt, ...rest }: Omit<ImageProps, "src"> & { src: string }) {
  return <Image src={asset(src)} alt={alt} {...rest} />;
}
