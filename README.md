# nate-portfolio

Source for [natewhite.dev](https://natewhite.dev), Nate White's portfolio
site. Next.js 16 App Router, TypeScript, Tailwind, shadcn/ui, and Magic UI,
deployed on Vercel.

Forked from [dillionverma/portfolio](https://github.com/dillionverma/portfolio)
(MIT).

## Local dev

```bash
npm install
npm run dev
```

Dev server runs at http://localhost:3000.

## Where things live

| Path                                   | What's in it                                          |
| -------------------------------------- | ----------------------------------------------------- |
| `src/data/experience.ts`               | Work history. **A new job is one entry here.**        |
| `src/data/resume.ts`                   | The resume as data: headline, summary, skills, projects |
| `src/data/profile.ts`                  | Name, location, contact links, education, bio          |
| `src/data/skills.ts`                   | Skills: homepage chips (filter the projects) and the resume |
| `src/data/projects-list.tsx`           | Project cards on the homepage                         |
| `src/data/projects/<slug>.tsx`         | Per-project deep dives (STAR-style case studies)      |
| `src/app/page.tsx`                     | Home: hero, about, experience, skills, projects, education, contact |
| `src/app/resume/page.tsx`              | `/resume`, the resume as a web page (print-ready)     |
| `src/app/resume.pdf/route.tsx`         | `/resume.pdf`, generated from the same data at build  |
| `src/lib/resume-pdf.tsx`               | The PDF document itself                               |
| `scripts/check-content.ts`             | `npm run check:content`, the data consistency check   |
| `src/app/projects/[slug]/page.tsx`     | Per-project detail page                               |
| `src/app/projects/[slug]/og.jpg/route.ts` | Each project's link preview picture, drawn at build |
| `src/lib/project-og.tsx`               | The drawing of that picture                           |
| `src/lib/particles.ts`                 | TS port of the Mayhem Engine emitter (hero + playground) |
| `src/components/section/`              | Home-page sections (experience, projects, contact)    |
| `src/app/globals.css`                  | Theme (TRON: Legacy, with sources), the four category lights, the Grid floor, print styles |
| `src/data/lights.ts`                   | Category to light: blue apps, white AI/ML, gold systems, orange games |
| `public/`                              | Static media. See `public/README.md` for drop-zone layout. |

### Editing content

**See [CONTENT.md](./CONTENT.md)** for step-by-step recipes (change a
resume detail, add a job, add a project card or write-up) with
copy-paste templates.

The homepage, `/resume`, `/resume.pdf`, and the ATS keyword tool's
`RESUME_TEXT` all read from `src/data/`. Edit the data, push, and every
copy updates on the next deploy; there's no PDF to re-export by hand.
Run `npm run check:content` after editing. `npm run build` runs it too
and also fails if the PDF no longer fits on one page.

## Deploying

Push to `main`. Vercel rebuilds and deploys automatically. The custom
domain `natewhite.dev` is configured in the Vercel dashboard.

## License

Template is MIT, see [LICENSE](./LICENSE). Content (bio, project writeups,
images) is all rights reserved to Nate White.
