import Shell from "../shell";
import { meta } from "../search";
import { repo } from "../footer";
import { image, pairs, study } from "./study";
import styles from "./showcase.module.css";

export const metadata = meta(
  "/showcase/",
  "Showcase: twelve benchmark demos | Banger",
  "Screenshots of six briefs built with and without Banger, with each score, the reviewer's preference and the limits of the study.",
);

const size = { 1440: [1440, 1000], 375: [375, 812] } as const;
const mean =
  pairs.reduce((sum, { arms }) => sum + arms[1].score - arms[0].score, 0) /
  pairs.length;
const higher = pairs.filter(({ arms }) => arms[1].score > arms[0].score).length;
const preferred = pairs.filter(({ arms }) => arms[1].preferred).length;
const source = repo + "/tree/main/" + study;

export default function Showcase() {
  return (
    <Shell>
      <div className={"sheet " + styles.page}>
        <h1>Showcase</h1>
        <p>
          These are the twelve demos from my 26 December study: six briefs, each
          built once without Banger and once with it, by the same model in one
          pass.
        </p>
        <div className={styles.caveats}>
          <h2>Read this before comparing</h2>
          <ul>
            <li>
              <strong>The difference is small.</strong> With Banger scored
              higher on {higher} of {pairs.length} briefs, by {mean.toFixed(2)}{" "}
              points out of 100 on average. Reviewers preferred it in{" "}
              {preferred} of {pairs.length}.
            </li>
            <li>
              <strong>The baseline was contaminated.</strong> Every session,
              baselines included, inherited my global instructions, which tell
              the agent to read a Banger skill for UI work. Tool logs show that
              none of the twelve opened it or the kit source, but the baseline
              was not a clean environment.
            </li>
            <li>
              One pair per brief, scored by a model reviewer with no human
              adjudication. This is too little to show a general effect.
            </li>
            <li>
              Both conditions have serious accessibility findings on some
              briefs. These are prototypes with made-up data, not finished
              products.
            </li>
          </ul>
          <p>
            <a href="/benchmarks/">Every recorded run</a> ·{" "}
            <a href={source}>Method, demo source and evidence</a>
          </p>
        </div>
        {pairs.map((pair) => (
          <section
            key={pair.id}
            className={styles.pair}
            aria-labelledby={pair.id}
          >
            <h2 id={pair.id}>
              {pair.id}: {pair.archetype}
            </h2>
            <p>{pair.prompt}</p>
            <div className={styles.arms}>
              {pair.arms.map((arm) => (
                <figure key={arm.arm}>
                  <figcaption>
                    <h3>{arm.label}</h3>
                    <span>
                      {arm.score} / 100 ·{" "}
                      {arm.preferred ? "Preferred" : "Not preferred"} ·{" "}
                      {arm.serious} serious axe{" "}
                      {arm.serious === 1 ? "rule" : "rules"}
                    </span>
                  </figcaption>
                  <div className={styles.shots}>
                    {([1440, 375] as const).map((width) => {
                      const src =
                        "/showcase/img/" + image(pair.id, arm.arm, width);
                      return (
                        <a key={width} href={src}>
                          <img
                            src={src}
                            width={size[width][0]}
                            height={size[width][1]}
                            loading="lazy"
                            alt={`${pair.archetype} demo ${arm.label.toLowerCase()} at ${width} pixels wide`}
                          />
                        </a>
                      );
                    })}
                  </div>
                </figure>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Shell>
  );
}
