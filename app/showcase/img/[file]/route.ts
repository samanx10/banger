import { readFileSync } from "node:fs";
import { image, pairs, widths } from "../../study";

export const dynamic = "force-static";
export const dynamicParams = false;

// Publishes the study screenshots from evals/ without keeping a second copy in
// public/. Only images: the demo pages are model-written scripts and are never
// served from this origin.
const files = new Map(
  pairs.flatMap((pair) =>
    pair.arms.flatMap(({ arm, folder }) =>
      widths.map((width) => [
        image(pair.id, arm, width),
        folder + width + ".png",
      ]),
    ),
  ),
);
export const generateStaticParams = () =>
  [...files.keys()].map((file) => ({ file }));

export async function GET(
  _: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const path = files.get((await params).file)!;
  return new Response(new Uint8Array(readFileSync(path)), {
    headers: { "Content-Type": "image/png" },
  });
}
