import fs from "fs";
import path from "path";

const dir = path.join(__dirname, "..", "..", "db", "queries");

export function loadQuery(name: string): string {
  return fs.readFileSync(path.join(dir, `${name}.sql`), "utf8");
}