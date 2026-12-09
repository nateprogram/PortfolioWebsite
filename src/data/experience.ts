// Work history, newest first. This is the one place a job gets added.
//
// Everything downstream reads from here:
//   - the Experience timeline on the homepage
//   - the /resume page
//   - the generated /resume.pdf (src/app/resume.pdf/route.tsx)
//   - RESUME_TEXT, which the ATS keyword tool matches against
//
// So a new role only needs one new entry at the top of EXPERIENCE; the
// site, the HTML resume, and the PDF all pick it up on the next deploy.
// The resume always lists every entry; the homepage highlights a subset,
// so the resume can hold more than the homepage but never less.
//
// Conventions:
//   start / end   "Mon YYYY". `end: null` renders as "Present".
//   blurb         one-line context shown on the homepage timeline only
//   bullets       resume bullets; also shown on the timeline
//   tags          short tool / credential chips
//   projectSlug   links the entry to its /projects/<slug> case study
//   onHome        false keeps a role on the resume but off the homepage

export type ExperienceEntry = {
  company: string;
  companyUrl?: string;
  /** Rendered after the company name, e.g. "formerly The Spur Group". */
  companyNote?: string;
  title: string;
  location: string;
  start: string;
  end: string | null;
  blurb?: string;
  bullets: ReadonlyArray<string>;
  tags?: ReadonlyArray<string>;
  projectSlug?: string;
  /** Show on the homepage timeline. Defaults to true. */
  onHome?: boolean;
};

export const EXPERIENCE: ReadonlyArray<ExperienceEntry> = [
  {
    company: "Cyclotron, Inc.",
    title: "AI Engineer",
    location: "Remote, US",
    start: "Jul 2026",
    end: null,
    blurb: "Microsoft Solutions Partner.",
    bullets: [
      "Build a custom ticketing system with AI auto-routing that gets every ticket to the right team without manual triage.",
      "Write TypeScript in a full Azure DevOps dev pipeline (repos, pull requests, CI/CD) integrated with Power Apps.",
      "Design and deliver Copilot Studio training that has helped makers build their own AI agents.",
      "Provide hands-on enablement that takes teams from idea to working agent, with best practices built in.",
      "Help organizations control AI spend by governing where Copilot Studio agents run and which AI features and connectors they can use.",
      "Design custom DLP policies that protect sensitive data without slowing makers down.",
      "Set up ALM pipelines and a clean Dev/Test/Prod environment strategy for safe, repeatable deployments.",
    ],
    tags: ["Azure DevOps", "Anthropic Associate Certified"],
  },
  {
    company: "Veltarium Software LLC",
    companyUrl: "https://veltarium.com",
    title: "Founder & Engineer",
    location: "Chicago, IL",
    start: "Mar 2026",
    end: null,
    blurb: "My software company. SquadPact is its main product.",
    bullets: [
      "Built SquadPact, a scheduling, RSVP, chat, and payments app for adult soccer leagues, shipped to web, iOS, and Android from one TypeScript codebase (Next.js + Capacitor).",
      "Designed a 30-model Prisma schema and 114 API route handlers covering leagues, seasons, rosters, events, RSVPs, team and direct chat, payments, and a player marketplace.",
      "Per-league scrapers (GSSL, Rats) fill in schedules, teams, and results. A scheduled job moves each team through commitment, recruiting, payment, and active phases.",
      "Integrates Neon Postgres, Clerk auth, Stripe (platform fee), Firebase push, Resend email, and Vercel Blob.",
      "Also shipped Budget Buddy (web paycheck planner) and Adaptive Strength Trainer (Android AI training app).",
    ],
    projectSlug: "squadpact",
  },
  {
    company: "Spur Reply",
    companyUrl: "https://thespurgroup.com/",
    companyNote: "formerly The Spur Group",
    title: "Software Development Intern",
    location: "Redmond, WA",
    start: "Jun 2021",
    end: "Aug 2021",
    bullets: [
      "Shipped React + TypeScript client microsites through the firm's .NET + Azure DevOps pipeline.",
      "Built Power BI dashboards on client data for several projects.",
    ],
    projectSlug: "spur-2021",
  },
  {
    company: "Spur Reply",
    companyUrl: "https://thespurgroup.com/",
    companyNote: "formerly The Spur Group",
    title: "Software Development Intern",
    location: "Redmond, WA",
    start: "Jun 2020",
    end: "Aug 2020",
    bullets: [
      "Automated a weekly newsletter to 10,000+ Microsoft employees that had been assembled by hand.",
      "Built an employee morale survey in Microsoft Power Automate that ran inside Microsoft Teams.",
    ],
    projectSlug: "spur-2020",
  },
];

/** The roles the homepage timeline highlights. The resume shows all. */
export const HOME_EXPERIENCE = EXPERIENCE.filter((e) => e.onHome !== false);

/** The role shown in the hero. First entry with no end date. */
export const CURRENT_ROLE = EXPERIENCE.find((e) => e.end === null);

export function formatRange(entry: Pick<ExperienceEntry, "start" | "end">) {
  return `${entry.start} - ${entry.end ?? "Present"}`;
}
