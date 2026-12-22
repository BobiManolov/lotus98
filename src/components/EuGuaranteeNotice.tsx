import Image from "next/image";
import { EU_GUARANTEE_NOTICE } from "@/content/legal";

/** Хармонизираното съобщение на ЕС за законовата гаранция – показва се цяло и без промени. */
export function EuGuaranteeNotice() {
  const { src, width, height, alt } = EU_GUARANTEE_NOTICE;
  return (
    <figure className="mx-auto w-full max-w-xl">
      <a href={src} target="_blank" rel="noopener noreferrer" className="block border border-slate-200">
        <Image src={src} width={width} height={height} alt={alt} unoptimized className="h-auto w-full" />
      </a>
      <figcaption className="mt-2 text-center text-sm text-slate-500">
        Натиснете съобщението, за да го отворите в голям размер.
      </figcaption>
    </figure>
  );
}
