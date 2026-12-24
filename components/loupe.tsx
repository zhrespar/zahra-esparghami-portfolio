import { Picture } from "@/components/picture";

/** A picture seen through a magnifying glass. Pointing at it brings the picture closer. */
export function Loupe({ src, alt = "", className = "" }: { src: string; alt?: string; className?: string }) {
  return (
    <span className={`loupe ${className}`}>
      <span className="loupe-rim">
        <span className="loupe-lens"><Picture src={src} alt={alt} width={400} height={400} unoptimized /></span>
      </span>
    </span>
  );
}
