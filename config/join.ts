// Text for the /join page. Update this file each semester.

/** `closed` grays the link out and stops it from being clicked. */
export type JoinLink = { href: string; label: string; closed?: boolean };

/** Where to apply and where to ask questions. Also used on /student-life. */
export const APPLY: JoinLink = {
  href: "https://airtable.com/appBsz17DTtiSPdys/pagNLM5jPdTsKiaac/form",
  label: "Apply here",
  // Remove when applications open.
  closed: true,
};
export const SERVER: JoinLink = {
  href: "https://discord.gg/eUwWhfmFNM",
  label: "Recruitment server",
};

export type JoinRow = {
  left: string;
  /** Set in bold after `left`. */
  strong?: string;
  right?: string;
  /** Set on the right, in place of `right`. */
  links?: JoinLink[];
};

export type JoinStage = { title: string; rows: JoinRow[] };

export const SEMESTER = "fall ‘26";

/** The page design has exactly five stops, in this order. */
export const STAGES: [JoinStage, JoinStage, JoinStage, JoinStage, JoinStage] = [
  {
    title: "Apps released & coffee chats",
    rows: [{ left: "8/26 - 9/4", links: [SERVER, APPLY] }],
  },
  {
    title: "Infosessions & more!",
    rows: [
      { left: "8/27 8-10 PM - Infosession #1", right: "Social Sciences 60" },
      { left: "8/28 8-10 PM - Data Bytes", right: "Hearst Field Annex A1" },
      { left: "9/1 8-10 PM - Social Good Infosession", right: "Wheeler 20" },
      { left: "9/2 8-10 PM - Infosession #2", right: "Wheeler 102" },
    ],
  },
  { title: "Application closed", rows: [{ left: "9/4", strong: "NOON" }] },
  {
    title: "Interviews",
    rows: [
      { left: "9/5 - Behavioral Interviews", right: "Invite Only" },
      { left: "9/6 - Technical Interviews", right: "Invite Only" },
      { left: "9/6 - Meet the Members!", right: "Invite Only" },
    ],
  },
  { title: "Decisions released", rows: [{ left: "9/6" }] },
];

export const MISSION =
  "DataGood @ Berkeley partners with nonprofits to deliver impactful data science & machine learning solutions. Our mission is to empower the next generation of change-makers to harness data for social impact.";

export type JoinTrack = { name: string; points: string[] };

/** The link under the page title that jumps to the tracks. */
export const TRACKS_LINK = "Research or industry? See the two tracks";
export const TRACKS_TITLE = "Research or industry?";
export const TRACKS_INTRO = "You choose a track when you apply.";

export const TRACKS: JoinTrack[] = [
  {
    name: "Research",
    points: [
      "Learn the ropes of data science and software while building a project",
      "Work with real-world datasets",
      "No experience required",
      "Move to client projects after one semester",
    ],
  },
  {
    name: "Industry developer",
    points: [
      "Work with real clients, like National Geographic and Synopsys, to solve real problems",
      "Hit the ground running with data science, machine learning and software engineering work",
    ],
  },
];
