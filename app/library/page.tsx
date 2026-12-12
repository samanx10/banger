import { entries } from "../catalog";
import { meta } from "../search";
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
      {["Skills", "Workflows", "References", "Docs"].map((group) => (
        <section key={group} id={group.toLowerCase()}>
          <h2>{group}</h2>
          <div className="grid">
            {entries
              .filter((e) => e.group === group)
              .map((e) => (
                <a
                  className="card"
                  key={e.slug}
                  href={"/library/" + e.slug + "/"}
                >
                  <span className="info">
                    <strong>{e.title}</strong>
                    <span className="desc">{e.description}</span>
                  </span>
                </a>
              ))}
          </div>
        </section>
      ))}
    </>
  );
}
