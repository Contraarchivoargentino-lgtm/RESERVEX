import fs from "node:fs";
import path from "node:path";

const p = path.resolve(process.cwd(), "data", "indexed-state.json");
if (fs.existsSync(p)) {
  fs.unlinkSync(p);
  console.log("Removed", p);
} else {
  console.log("No snapshot at", p);
}
