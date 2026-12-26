export const EMAIL = "datagood@berkeley.edu";

const PROMPTS = ["Your organization:", "What you'd like help with:", "Any data you have:", "Who we should talk to:"];

/** Opens an email to us with these prompts already filled in. Used on /partner. */
export const EMAIL_LINK = `mailto:${EMAIL}?subject=${encodeURIComponent("Project idea")}&body=${encodeURIComponent(
  PROMPTS.map((prompt) => `${prompt}\r\n\r\n`).join(""),
)}`;

/** Ids from config/projects.ts, in the order their logos appear on /partner. Each needs a logo. */
export const CLIENT_IDS = [
  "hp",
  "oecd",
  "national-geographic",
  "synopsys",
  "the-nature-conservancy",
  "teach-for-america",
];
