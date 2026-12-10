// GET /projects/<slug>/og.jpg, the picture a shared link to a project
// shows. page.tsx points og:image and twitter:image at it.
//
// Like /resume.pdf, `force-static` draws these once per deploy, so a new
// screenshot or summary reaches link previews with nothing to export by
// hand. The drawing is in src/lib/project-og.tsx.
//
// A route and not an opengraph-image.tsx file, because a prerendered
// opengraph-image.tsx has one alt text for every slug.

import { notFound } from "next/navigation";
import { DATA } from "@/data";
import { renderProjectOg } from "@/lib/project-og";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return DATA.projects.map((p) => ({ slug: p.slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const project = DATA.projects.find((p) => p.slug === slug);
  if (!project) notFound();
  const jpeg = await renderProjectOg(project);
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": "image/jpeg" },
  });
}
