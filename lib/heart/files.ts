import path from "node:path";

export const CONFIG_DIR = path.join(process.cwd(), "config");
export const LIVE_PATH = path.join(CONFIG_DIR, "heart.json");
export const STAGING_PATH = path.join(CONFIG_DIR, "heart.staging.json");
