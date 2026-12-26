// Dev-only endpoint behind `/?tune`. Save writes the local staging file only;
// it never touches the live config (config/heart.json) and never talks to git.
import { readFile, rename, writeFile } from "node:fs/promises";
import { LIVE_PATH, STAGING_PATH } from "@/lib/heart/files";
import { sanitizeConfig } from "@/lib/heart/params";

const isDev = process.env.NODE_ENV === "development";
const notFound = () => new Response("Not found", { status: 404 });

async function readJson(file: string): Promise<unknown | null> {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch {
    return null;
  }
}

export async function GET() {
  if (!isDev) return notFound();
  const [live, staging] = await Promise.all([readJson(LIVE_PATH), readJson(STAGING_PATH)]);
  return Response.json({
    live: sanitizeConfig(live),
    staging: staging === null ? null : sanitizeConfig(staging),
  });
}

export async function PUT(request: Request) {
  if (!isDev) return notFound();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body must be JSON" }, { status: 400 });
  }
  const config = sanitizeConfig(body);
  const tmp = `${STAGING_PATH}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(config, null, 2) + "\n");
  await rename(tmp, STAGING_PATH);
  return Response.json({ staging: config, savedAt: new Date().toISOString() });
}
