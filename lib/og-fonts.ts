import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Static TTFs for next/og (Satori can't read woff2 or variable fonts).
// Bundled locally so OG images render the brand fonts, including Slovak
// diacritics, without fetching anything at build or request time.
export async function ogFonts() {
  const dir = join(process.cwd(), "lib/og-fonts");
  const [oxanium, inter] = await Promise.all([
    readFile(join(dir, "Oxanium-Bold.ttf")),
    readFile(join(dir, "Inter-Regular.ttf")),
  ]);
  return [
    { name: "Oxanium", data: oxanium, weight: 700 as const, style: "normal" as const },
    { name: "Inter", data: inter, weight: 400 as const, style: "normal" as const },
  ];
}
