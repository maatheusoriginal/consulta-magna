import Image from "next/image";

export function Logo() {
  return (
    <span className="magna-mark">
      <Image alt="Magna Proteção Automotiva" width={566} height={566} src="/magna.webp" priority unoptimized/>
    </span>
  );
}
