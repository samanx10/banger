import { readFileSync } from "node:fs";
import Library from "./library";
export default function Page() {
  return (
    <Library
      entries={JSON.parse(readFileSync("public/content/index.json", "utf8"))}
    />
  );
}
