// OCF limits bursts per site. Keep the source images individually addressable,
// but let each gallery load its original image bytes in a single, gzip-able request.
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { extname } from "node:path";

const mime = { ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml" };
await mkdir("out/galleries", { recursive: true });
for (const group of ["team", "projects", "student-life", "home"]) {
  const images = {};
  for (const name of (await readdir("out/" + group, { recursive: true })).sort()) {
    const type = mime[extname(name)];
    if (!type || name.startsWith("hero-bonfire") || (group === "home" && !name.endsWith(".webp"))) continue;
    const src = "/" + group + "/" + name;
    const bytes = await readFile("out" + src);
    images[src] = "data:" + type + ";base64," + bytes.toString("base64");
  }
  if (!Object.keys(images).length) throw new Error("No images for " + group);
  await writeFile("out/galleries/" + group + ".json", JSON.stringify(images));
}
