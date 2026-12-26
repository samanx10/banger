import { readFileSync } from "node:fs";

export const study = "evals/studies/2026-12-26";
export const arms = [
  ["baseline", "Without Banger"],
  ["banger", "With Banger"],
] as const;
export type Arm = (typeof arms)[number][0];
export const widths = [1440, 375] as const;

type Result = {
  briefId: string;
  variant: Arm;
  firstRoundScore: number;
  preference: string;
  checks: { violations: { impact: string }[] };
};

const json = <T>(path: string): T => JSON.parse(readFileSync(path, "utf8"));
const results = json<{ runs: Result[] }>("evals/results.json").runs;
const briefs =
  json<{ id: string; archetype: string; prompt: string }[]>(
    "evals/briefs.json",
  );

export const pairs = briefs.map((brief) => {
  // The review folders are masked as A and B; this file says which was which.
  const { order } = json<{ order: Arm[] }>(
    study + "/" + brief.id + "/mapping.json",
  );
  return {
    ...brief,
    arms: arms.map(([arm, label]) => {
      const run = results.find(
        (r) => r.briefId === brief.id && r.variant === arm,
      );
      if (!run) throw Error("No result for " + brief.id + " " + arm);
      return {
        arm,
        label,
        score: run.firstRoundScore,
        preferred: run.preference === "Preferred",
        serious: run.checks.violations.filter((v) =>
          ["serious", "critical"].includes(v.impact),
        ).length,
        folder:
          study + "/" + brief.id + "/review/" + "AB"[order.indexOf(arm)] + "/",
      };
    }),
  };
});

export const image = (brief: string, arm: Arm, width: number) =>
  brief.toLowerCase() + "-" + arm + "-" + width + ".png";
