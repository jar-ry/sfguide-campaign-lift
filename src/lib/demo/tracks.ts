// ─── Demo talk tracks: one story per persona ─────────────────────────────────
//
// What /demo shows and what the presenter guide (components/demo/DemoGuide.tsx)
// walks through in demo mode. Each track opens with "Imagine you wake up
// tomorrow and ...", then follows the route a presenter takes that persona
// through the app: what is on screen, what to say, what to click next.
//
// The figures in `proof` are what the seeded data shows (checked on the pages);
// agent answers are live, so a run may word a finding differently. Keep a step's
// route a real page: the guide matches the current path against it.

export type DemoPersona =
  | "campaign"
  ;

export type DemoStep = {
  title: string;
  /** Where the step happens. May carry a query (?q= auto-asks an agent). */
  route: string;
  /** What is on screen to point at. */
  show: string;
  /** The line to say. */
  say: string;
  /** What to click to move the story on. */
  click?: string;
  /** Figures worth quoting on this step. */
  proof?: string[];
};

export type DemoTrack = {
  id: DemoPersona;
  role: string;
  minutes: number;
  /** "Imagine you wake up tomorrow and ..." */
  hook: string;
  /** Why it matters before lunch. */
  stakes: string;
  today: string[];
  withIt: string[];
  steps: DemoStep[];
  close: string;
  /** The Snowflake capabilities the track shows. */
  snowflake: string[];
  /** Set-up and clean-up so the story lands the same way every time. */
  prep: string[];
};

const q = (s: string) => encodeURIComponent(s);

export const DEMO_TRACKS: DemoTrack[] = [
  {
    id: "campaign",
    role: "Campaign Manager",
    minutes: 9,
    hook:
      "Imagine you wake up tomorrow and your best-performing loyalty campaign is quietly making customers angry, because it's sending them to stores with empty shelves.",
    stakes:
      "The campaign dashboard says it's working. The voice of the customer says it's backfiring. You need to know which before you spend the rest of the budget.",
    today: [
      "Campaign results in one tool, stock in another, complaints in a third",
      "Audiences built by gut feel, offers sent to people who'd have bought anyway",
      "Post-campaign reports with no causal read",
    ],
    withIt: [
      "Measured lift against a holdout, with an investigator that reads stock and customer voice",
      "A campaign builder that sizes the audience, checks stock and guardrails, and estimates lift before you spend",
      "Learnings that feed the next brief",
    ],
    steps: [
      {
        title: "The portfolio",
        route: "/campaigns",
        show: "Overview: lift against a randomised holdout, and Needs attention. Crawler Nappies Surge – Loyalty Push (camp-001) has four alerts, one of them a stock conflict.",
        say: "Every campaign is measured against a holdout, so last-touch can't claim sales that would have happened anyway. camp-001 is live, but it shows no lift, the replies are negative, and thousands of its members shop at stores that are short of the product it promotes.",
        click: "Click Open on the stock alert, then Investigate.",
        proof: ["3,374 treated members shop at a store short of Rascal + Friends", "No lift over the holdout after 10 days (-0.40 pts)", "83% of 329 replies negative"],
      },
      {
        title: "Why it's backfiring",
        route: "/campaigns/performance/camp-001?investigate=1",
        show: "The Campaign Investigator: lift by stock position, out-of-stock replies, and the root cause.",
        say: "Members at short stores did worse than the holdout, and the replies are about empty shelves. The campaign isn't failing on its own; it's sending members to empty shelves, and amplifying the stockout.",
        click: "Point at the stock alert's fix: Suppress short-store members takes them out of the audience until their store has stock.",
        proof: ["About 263 out-of-stock replies from short stores"],
      },
      {
        title: "Build the next one properly",
        route: `/campaigns/builder?q=${q("We are carrying too much Bugaboo stock. Who should we tell, and is it worth an offer?")}`,
        show: "The Campaign Builder card: audience sized from real customers, persuadables vs sure things, guardrails (stock, consent, contact pressure), an estimated incremental lift and a recommended offer.",
        say: "Bugaboo is overstocked and down on last year, so this is a clearance problem. The builder sizes who's persuadable, checks we actually have the stock, and tells us whether an offer pays for itself before we send anything.",
        click: "Save it as a draft brief.",
      },
      {
        title: "Ideas from the data",
        route: "/campaigns/ideas",
        show: "The ideas board: campaign ideas generated from customer signals, each re-sized and guardrail-checked in code.",
        say: "The ideas aren't free text from a model. Every number on a card is re-computed by the app before you see it.",
      },
      {
        title: "Close the loop",
        route: "/campaigns/learnings",
        show: "Learnings: templated from treated-vs-holdout numbers, not written by a model. Empty until a measured campaign's learnings are published from Performance.",
        say: "When a campaign is measured, you publish what it taught you, and the next ideas and audiences read it. Nothing here is a model's opinion; it's the holdout result.",
      },
    ],
    close:
      "Before you spend another dollar, you know camp-001 is amplifying a stockout, the short-store members can come out of it, and the next campaign is sized, checked and costed.",
    snowflake: [
      "Cortex Agents (Campaign Builder, Campaign Investigator)",
      "AI_SENTIMENT and AI_CLASSIFY on customer voice",
      "Cortex Search over verbatims",
      "Semantic views",
      "Tools built from the same TypeScript as the app",
    ],
    prep: [
      "camp-001's stock conflict needs NSW Rascal + Friends to be short. If it has cleared, press Reset demo on /replenishment/recovery.",
      "Suppressing the short-store members changes camp-001's audience. Show the button; only click it if you will reset afterwards.",
      "Saving a builder draft writes a BRIEF campaign and a DRAFT audience. Delete them after the demo.",
    ],
  },
];

export const trackById = (id: string | null | undefined): DemoTrack | undefined =>
  DEMO_TRACKS.find((t) => t.id === id);

/** The path a step's route points at, decoded, without its query. */
export function stepPath(route: string): string {
  const p = route.split("?")[0].split("#")[0];
  try { return decodeURIComponent(p); } catch { return p; }
}

/** The step of `track` a page is on. Two steps can share a page (/agent asks
 *  the decline, then the spike), so a page's ?q= picks the step that asks that
 *  question; otherwise the current step if it is on this page; otherwise the
 *  first step on it. -1 when the page is not in the track. The brand page's
 *  Investigate links carry ?q=, so a presenter who clicks them lands on the
 *  right step without touching Next. */
export function stepForPath(track: DemoTrack, pathname: string, current = -1, search = ""): number {
  let path = pathname;
  try { path = decodeURIComponent(pathname); } catch { /* keep raw */ }
  path = path.replace(/\/+$/, "") || "/";
  const onPage = track.steps.map((_, i) => i).filter((i) => stepPath(track.steps[i].route) === path);
  if (!onPage.length) return -1;
  const q = new URLSearchParams(search).get("q");
  if (q !== null) {
    const asked = onPage.find((i) => new URLSearchParams(track.steps[i].route.split("?")[1] ?? "").get("q") === q);
    if (asked !== undefined) return asked;
  }
  return current >= 0 && onPage.includes(current) ? current : onPage[0];
}

/** A step's route with the persona tag, so a shared page (/agent) keeps the
 *  track's sidebar across the full-page reload. */
export function stepHref(track: DemoTrack, step: DemoStep): string {
  if (!/^\/(agent|assessment|settings|demo)(\/|\?|$)/.test(step.route)) return step.route;
  return step.route + (step.route.includes("?") ? "&" : "?") + `persona=${track.id}`;
}
