# Editing the site's content

Everything on natewhite.dev, the `/resume` page, and the downloadable
`/resume.pdf` is generated from plain data files in `src/data/`. You edit
data, never the pages. Each fact lives in exactly one place, so a change
shows up everywhere it appears on the next deploy.

After any edit, run:

```bash
npm run check:content
```

It takes a couple of seconds and tells you, in plain words, if something
doesn't line up (details at the bottom). `npm run build` runs it too, so a
broken edit can't deploy.

## Where each thing lives

| You want to change...                                   | Edit                                   |
| ------------------------------------------------------- | -------------------------------------- |
| Name, location, email, LinkedIn/GitHub links            | `src/data/profile.ts`                  |
| Education (homepage and resume)                         | `src/data/profile.ts` → `education`    |
| Homepage bio and hero line                              | `src/data/profile.ts` → `description`, `summary` |
| Skills (homepage chips and the resume, one list)        | `src/data/skills.ts`                   |
| A job (homepage timeline, resume, PDF)                  | `src/data/experience.ts`               |
| Resume headline, summary, phone                         | `src/data/resume.ts` → `RESUME`        |
| Which projects are on the resume, and their bullets     | `src/data/resume.ts` → `PROJECT_PICKS` |
| A project card on the homepage                          | `src/data/projects-list.tsx`           |
| A project's full write-up page (`/projects/<slug>`)     | `src/data/projects/<slug>.tsx`         |
| What a shared link to a project shows                   | its card in `src/data/projects-list.tsx` |
| Images and videos                                       | `public/` (see `public/README.md`)     |
| Which color each category is                            | `src/data/project-filters.ts` (`light`), explained in `src/data/lights.ts` |

The hero's "Now ·" line follows the first job in `experience.ts` with
`end: null`, so a new job updates it with no extra edit.

## Recipes

### Change a resume detail

- **Moved, new email, new LinkedIn URL:** change it once in `profile.ts`.
  The homepage, `/resume`, and the PDF all read it from there.
- **Skills:** `skills.ts` (one list for the homepage and the resume).
- **Headline, summary, phone:** `resume.ts`, in the `RESUME`
  object.
- Bump `updated` in `RESUME` (for example `"Nov 2026"`); `/resume`
  shows it as "Updated Nov 2026".

### Add or edit a job

Add an entry at the **top** of `EXPERIENCE` in `experience.ts` (the list
is newest first, and the check enforces that):

```ts
{
  company: "Company, Inc.",
  companyUrl: "https://company.com",
  title: "Software Engineer",
  location: "Chicago, IL",
  start: "Jan 2027",          // "Mon YYYY"
  end: null,                  // null = Present; or "Aug 2027"
  blurb: "One line about the company, shown on the homepage only.",
  bullets: [
    "What you built or changed, with a number if there is one.",
  ],
  tags: ["Tool", "Certification"],
  projectSlug: "my-project",  // optional: links "Case study" to /projects/my-project
},
```

That one entry appears on the homepage timeline, on `/resume`, and in
the PDF.

The resume always lists **every** job. The homepage highlights jobs,
and it can show fewer but never more. To keep a job on the resume but
off the homepage, add `onHome: false`. There's no way to put a job on
the homepage without it also being on the resume.

When a job ends, set `end` to its last month, like `end: "Mar 2027"`.

### Add a project card

Add an entry to `ENTRIES` in `projects-list.tsx`. Its position in the
list is its position on the homepage.

```ts
{
  title: "My Project",
  slug: "my-project",              // lowercase-with-dashes; the page is /projects/my-project
  dates: "2026",                   // "2026", "2025 - 2026", or "Apr 2025 - Present"
  active: true,
  categories: ["Full-Stack"],      // from project-filters.ts: AI/ML, Full-Stack, Games, Systems
  summary: "Two or three sentences for the card.",
  description: "A longer paragraph for the top of the project page.",
  technologies: ["TypeScript", "Next.js"],
  links: [],                       // or [{ type: "Website", href: "https://...", icon: <Icons.globe className="size-3" /> }]
  image: "/projects/my-project/hero.png",  // optional; put the file in public/projects/my-project/
},
```

Media is optional. Without an image the card draws a generated cover.
`shots` (2-3 phone screenshots) and `video` (+ a `poster` still) are
also supported; see the comment at the top of the file.

The card is also the link preview on LinkedIn, Slack, X and the rest:
the title, the summary, and a 1200 x 630 picture that each build draws at
`/projects/<slug>/og.jpg`. The picture is the card's screenshot, or the
title and summary on the Grid if there isn't one. If a screenshot is
mostly margin at that size, set `previewCrop` to the part worth showing.
LinkedIn keeps its own copy of a preview; to refresh one after a deploy,
put the link through its
[Post Inspector](https://www.linkedin.com/post-inspector/).

**Color comes from the first category.** The site uses TRON: Legacy's
circuit colors, where color says whose side a program is on:

| Category   | Light  | In the film                          |
| ---------- | ------ | ------------------------------------ |
| Full-Stack | blue   | programs that fight for the users    |
| AI/ML      | white  | users and ISOs (Quorra)              |
| Systems    | gold   | Clu, who built and runs the Grid     |
| Games      | orange | Clu's army and the Games             |

The card, its project page (including that page's Grid floor), and the
category tags all take the light of the **first** entry in
`categories`, so list the main one first. A project in more than one
category is drawn with a gradient: its card lines, seam, reflection and
page floor hold the first category's light for most of the width, then
blend into the next. `["Systems", "Games"]` is a card that is gold
leaning to orange at the right edge, tagged Systems and Games.

### Add a full write-up for a project

1. Create `src/data/projects/my-project.tsx`:

   ```ts
   import type { ProjectDetail } from "../types";

   export const myProject: ProjectDetail = {
     problem: "What it set out to solve.",
     approach: "Key decisions, as markdown.",
     highlights: ["Scope or outcome, with numbers."],
     figures: [
       { src: "/projects/my-project/screen.png", alt: "What the image shows.", caption: "Optional." },
     ],
   };
   ```

   Every field is optional; `types.ts` documents the rest (code
   snippets, stack rationale, phone galleries).

2. Register it in `src/data/project-details.ts`: one import line and one
   `"my-project": myProject,` line.

### Put a project on the resume

Add it to `PROJECT_PICKS` in `resume.ts` by slug. The name and dates
come from its card, so they can't disagree with the homepage:

```ts
{
  slug: "my-project",
  tagline: "Short description",
  stack: "TypeScript, Next.js",
  bullets: ["What you did, with a number."],
},
```

Add `name: "..."` to use a shorter name than the card's title. For a
project with no card on the site, leave out `slug` and give `name`
and `dates` yourself.

### Add a skill

Skills are one list in `skills.ts`. The resume prints them as grouped
lines, and the homepage shows them as chips directly above the projects,
so the two always match. Add an entry to its group:

```ts
{ id: "kubernetes", name: "Kubernetes", group: "Tools, Infrastructure & Databases" },
```

Optional: `icon` (from `src/components/ui/svgs/`; without one the chip
shows a lit dash), `match` (other spellings the cards use, e.g.
`["PostgreSQL", "Postgres"]`), and `light` to override the chip color.

Each chip leads to its proof, found automatically:

- **Projects:** a card whose `technologies` lists the skill. The chip
  shows a count, and clicking it filters the grid to those projects
  (and the link becomes shareable, e.g. `natewhite.dev/?skill=docker`).
- **Jobs only:** a job whose `tags` or bullets mention it, or whose
  linked case study lists it. The chip shows a briefcase and jumps to
  Experience.
- **Nothing yet:** a plain chip. The content check lists these.

The chip's color is the light of the category it's used in most. So to
make a skill clickable, add it to a card's `technologies` (or a job's
`tags`); there is nothing to wire up by hand.

## What the check enforces

**Errors** stop `npm run check:content` and the build:

- Every job on the homepage is on the resume, and every skill in
  `skills.ts` is on the resume. Skill ids are unique.
- Jobs are newest first, dates look like `"Jul 2026"`, and nothing ends
  before it starts.
- Every slug a job or the resume points at has a project card, and
  every write-up in `project-details.ts` has a card too.
- Card slugs are unique, categories match a filter, and card dates look
  like `"2024"`, `"2023 - 2024"`, or `"Apr 2025 - Present"`.
- Every image, video, poster, and screenshot path exists under `public/`.
- `{{code:id}}` markers in a write-up match a code snippet's `id`.
- No em dashes in anything a visitor or recruiter reads.
- The PDF fits on one page. This one is checked by `npm run build`,
  when the PDF is generated.

**Warnings** print but don't block:

- A current job with no bullets yet.
- A skill with no project or job on the site behind it.
- Wording that reads as AI-written, anywhere a visitor reads it: words
  like leverage, robust, seamless, spearheaded; "not just X" and "isn't
  X, it's Y" contrasts; "no X, no Y" fragments; padding like "to the
  cent"; and dramatic claims like "is a lie" or "worse than no model".
- A video with no poster, or a hidden project nothing links to.

If the PDF runs long, trim a bullet or drop a project from
`PROJECT_PICKS`. Check the printed `/resume` page too (Print button):
it uses the same sizes as the PDF.
