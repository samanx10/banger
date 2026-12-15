import { entries } from "../catalog";
import { meta } from "../search";
import Browse from "./browse";
export const metadata = meta(
  "/library/",
  "UI skills, prompts and design guides | Banger",
  "Browse Banger’s coding agent skills, UI workflows, design references and guides. Read each resource online or download the original Markdown.",
);
export default function Index() {
  return (
    <>
      <h1>Design library</h1>
      <p>
        Browse the instructions behind Banger. To let your agent choose them for
        you, <a href="/auto/">install the kit</a>.{" "}
        <a href="/llms.txt">Markdown index</a>
      </p>
      <Browse entries={entries} />
    </>
  );
}
