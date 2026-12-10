/* eslint-disable @next/next/no-img-element */
// The picture a link to a project shows on LinkedIn, Slack, X and the
// rest. Served by src/app/projects/[slug]/og.jpg/route.ts, which draws
// one per project at build time from the fields its homepage card uses:
//
//   shots            the phone screenshots, fanned out on the Grid
//   poster or image  that picture, cropped to fill the frame
//   none of those    a title card: the name and summary on the Grid
//
// JPEG, not the PNG that ImageResponse returns: the game screenshots are
// about 1.5 MB as PNG and a tenth of that as JPEG.

import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import type { ReactElement } from "react";
import sharp, { type Sharp } from "sharp";
import {
  categoryLight,
  DATA,
  projectLight,
  type Light,
  type Project,
} from "@/data";

const WIDTH = 1200;
const HEIGHT = 630;

// The theme's colors (globals.css) as hex, because ImageResponse reads
// neither CSS variables nor oklch().
const BACKGROUND = "#020609";
const FOREGROUND = "#ebf6f8";
const MUTED = "#9fb5bf";
const LIGHTS: Record<Light, { body: string; core: string }> = {
  apps: { body: "#6fe4fb", core: "#dffcff" },
  ai: { body: "#e6ffff", core: "#ffffff" },
  systems: { body: "#f4af2d", core: "#fee64c" },
  games: { body: "#df7407", core: "#fece8c" },
};

const publicPath = (src: string) => path.join(process.cwd(), "public", src);

/** Draws JSX at the preview's size, in the fonts of the site's own card. */
async function draw(card: ReactElement) {
  const [title, body] = await Promise.all([
    readFile(publicPath("fonts/ClashDisplay-Semibold.ttf")),
    readFile(publicPath("fonts/CabinetGrotesk-Medium.ttf")),
  ]);
  const png = new ImageResponse(card, {
    width: WIDTH,
    height: HEIGHT,
    fonts: [
      { name: "Clash Display", data: title, weight: 600 },
      { name: "Cabinet Grotesk", data: body, weight: 500 },
    ],
  });
  return sharp(await png.arrayBuffer());
}

/**
 * The floor a project page stands on, in the project's light. Same
 * geometry as .grid-floor-plane in globals.css: 48px cells on a plane
 * tilted 70 degrees under a 900px perspective.
 */
function GridFloor({ light }: { light: Light }) {
  const { body, core } = LIGHTS[light];
  const horizon = 60;
  const tilt = (70 * Math.PI) / 180;
  const scale = (depth: number) => 900 / (900 - depth * Math.sin(tilt));
  const y = (depth: number) => horizon + depth * Math.cos(tilt) * scale(depth);
  const near = 13 * 48; // the first row past the bottom edge

  let lines = "";
  for (let x = -14.5 * 48; x < 15 * 48; x += 48) {
    lines += `M${WIDTH / 2 + x} ${horizon}L${WIDTH / 2 + x * scale(near)} ${y(near)}`;
  }
  for (let depth = 48; depth < near; depth += 48) {
    lines += `M0 ${y(depth)}H${WIDTH}`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
    <defs>
      <radialGradient id="sky" cy="1" r=".6">
        <stop stop-color="${body}" stop-opacity=".3"/>
        <stop offset="1" stop-color="${body}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="horizon">
        <stop offset=".04" stop-color="${body}" stop-opacity="0"/>
        <stop offset=".28" stop-color="${body}"/>
        <stop offset=".5" stop-color="${core}"/>
        <stop offset=".72" stop-color="${body}"/>
        <stop offset=".96" stop-color="${body}" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="floor" gradientUnits="userSpaceOnUse" x2="0" y2="${HEIGHT}">
        <stop offset=".1" stop-color="${body}" stop-opacity=".15"/>
        <stop offset=".3" stop-color="${body}" stop-opacity=".3"/>
        <stop offset="1" stop-color="${body}" stop-opacity=".08"/>
      </linearGradient>
    </defs>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="${BACKGROUND}"/>
    <rect width="${WIDTH}" height="${horizon}" fill="url(#sky)"/>
    <path d="${lines}" fill="none" stroke="url(#floor)"/>
    <rect y="${horizon - 1}" width="${WIDTH}" height="2" fill="url(#horizon)"/>
  </svg>`;
  return (
    <img
      src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`}
      alt=""
      width={WIDTH}
      height={HEIGHT}
      style={{ position: "absolute", left: 0, top: 0 }}
    />
  );
}

const PHONE = { width: 336, height: 660 };

function Phone({ src, x, y, turn }: { src: string; x: number; y: number; turn: number }) {
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        display: "flex",
        overflow: "hidden",
        border: "8px solid #27272a",
        borderRadius: 38,
        boxShadow: "0 0 60px 10px #000",
        transform: `rotate(${turn}deg)`,
      }}
    >
      <img src={src} alt="" {...PHONE} />
    </div>
  );
}

/** The homepage card's phone fan, in the same left, center, right order. */
async function phoneFan(shots: ReadonlyArray<string>, light: Light) {
  const [left, center, right] = await Promise.all(
    shots.map(async (src) => {
      const shot = await sharp(publicPath(src)).resize({ ...PHONE, position: "top" }).png().toBuffer();
      return `data:image/png;base64,${shot.toString("base64")}`;
    })
  );
  return draw(
    <div style={{ display: "flex", width: "100%", height: "100%" }}>
      <GridFloor light={light} />
      {left && <Phone src={left} x={114} y={92} turn={-8} />}
      {right && <Phone src={right} x={734} y={92} turn={8} />}
      {center && <Phone src={center} x={424} y={40} turn={0} />}
    </div>
  );
}

/** A wide picture, cropped from the top like the homepage card's. */
function cropToFill(src: string, crop: Project["previewCrop"]) {
  const picture = sharp(publicPath(src));
  return (crop ? picture.extract(crop) : picture).resize(WIDTH, HEIGHT, { position: "top" });
}

/** For a project with no pictures: the top of its page, at poster size. */
function titleCard(project: Project) {
  // Short copy is set larger, so it fills the card and reads at
  // thumbnail size. Long copy has to fit a two-line title.
  const short = project.title.length <= 16 && project.summary.length <= 200;
  return draw(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        padding: "112px 80px 56px",
        fontFamily: "Cabinet Grotesk",
        color: FOREGROUND,
      }}
    >
      <GridFloor light={projectLight(project)} />
      <div style={{ display: "flex", gap: 32, fontSize: 24, letterSpacing: "0.14em" }}>
        {project.categories.map((c) => {
          const color = LIGHTS[categoryLight(c)].body;
          return (
            <div key={c} style={{ display: "flex", alignItems: "center", gap: 14, color }}>
              <div style={{ width: 32, height: 4, backgroundColor: color }} />
              {c.toUpperCase()}
            </div>
          );
        })}
      </div>
      <div
        style={{
          display: "block",
          marginTop: 20,
          fontFamily: "Clash Display",
          fontSize: short ? 104 : 76,
          lineHeight: 1.1,
          textWrap: "balance",
        }}
      >
        {project.title}
      </div>
      <div
        style={{
          display: "block",
          marginTop: 22,
          fontSize: short ? 34 : 28,
          lineHeight: 1.45,
          color: MUTED,
          lineClamp: 4,
        }}
      >
        {project.summary}
      </div>
      <div style={{ display: "flex", marginTop: "auto", fontSize: 26 }}>
        {new URL(DATA.url).host}
      </div>
    </div>
  );
}

function compose(project: Project): Sharp | Promise<Sharp> {
  const picture = project.poster ?? project.image;
  if (project.shots?.length) return phoneFan(project.shots, projectLight(project));
  if (picture) return cropToFill(picture, project.previewCrop);
  return titleCard(project);
}

/** A project's link preview: a 1200 x 630 JPEG. */
export async function renderProjectOg(project: Project) {
  const image = await compose(project);
  return image
    .flatten({ background: BACKGROUND })
    .jpeg({ quality: 85, mozjpeg: true, chromaSubsampling: "4:4:4" })
    .toBuffer();
}
