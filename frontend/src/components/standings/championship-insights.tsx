import type { ConstructorStandingRow, DriverStandingRow } from "@/types/standings";
import { Trophy } from "lucide-react";

const INSIGHT_CARD_BACKGROUND = "bg-[#2B3542] hover:bg-[#2B3542]";
const SEASON_ANALYSIS_BACKGROUND = "bg-[#20252D]";

type ChampionshipInsightsProps =
  | { kind: "driver"; rows?: Array<DriverStandingRow | null> | null }
  | { kind: "constructor"; rows?: Array<ConstructorStandingRow | null> | null };

interface InsightStanding {
  position: number;
  name: string;
  points: number;
}

function getRankedStandings(props: ChampionshipInsightsProps): InsightStanding[] {
  const rows =
    props.kind === "driver"
      ? (props.rows ?? []).flatMap((row) =>
          row ? [{ position: row.position, name: row.driverName, points: row.points }] : []
        )
      : (props.rows ?? []).flatMap((row) =>
          row ? [{ position: row.position, name: row.constructorName, points: row.points }] : []
        );

  return rows
    .filter(
      ({ position, name }) =>
        Number.isInteger(position) &&
        position >= 1 &&
        position <= 3 &&
        typeof name === "string" &&
        name.trim().length > 0
    )
    .sort((left, right) => left.position - right.position);
}

function getDriverNarrative(rows: InsightStanding[]): string[] {
  const placeDescriptions: Record<number, (name: string) => string> = {
    1: (name) => `${name} secured the Drivers' Championship.`,
    2: (name) => `${name} finished as runner-up.`,
    3: (name) => `${name} rounded out the top three.`,
  };

  return rows.flatMap(({ position, name }) => {
    const describePlace = placeDescriptions[position];
    return describePlace ? [describePlace(name)] : [];
  });
}

function getConstructorNarrative(rows: InsightStanding[]): string[] {
  if (rows.length === 0) {
    return [];
  }

  const placeDescriptions: Record<number, (name: string) => string> = {
    1: (name) => `${name} won the Constructors' Championship`,
    2: (name) => `${name} finished runner-up`,
    3: (name) => `${name} finished third`,
  };
  const podiumPhrases = rows.flatMap(({ position, name }) => {
    const describePlace = placeDescriptions[position];
    return describePlace ? [describePlace(name)] : [];
  });
  const podium = `${podiumPhrases.join("; ")}.`;
  const champion = rows.find(({ position }) => position === 1);
  const runnerUp = rows.find(({ position }) => position === 2);

  if (
    !champion ||
    !runnerUp ||
    !Number.isFinite(champion.points) ||
    !Number.isFinite(runnerUp.points) ||
    champion.points < runnerUp.points
  ) {
    return [podium];
  }

  const gap = champion.points - runnerUp.points;
  const competitiveness =
    gap === 0
      ? "The top two finished level on points."
      : `The champion finished ${new Intl.NumberFormat("en-US", {
          maximumFractionDigits: 2,
        }).format(gap)} points ahead of the runner-up.`;

  return [podium, competitiveness];
}

export function ChampionshipInsights(props: ChampionshipInsightsProps) {
  const rows = getRankedStandings(props);
  const narratives =
    props.kind === "driver" ? getDriverNarrative(rows) : getConstructorNarrative(rows);
  const unavailableMessage =
    props.kind === "driver"
      ? "Top-three driver standings are unavailable."
      : "Top-three constructor standings are unavailable.";
  const accentStyles = {
    first: {
      cardClass: "border-l-amber-300/60",
    },
    second: {
      cardClass: "border-l-cyan-300/50",
    },
    third: {
      cardClass: "border-l-rose-300/40",
    },
  };

  return (
    <section
      aria-labelledby={`${props.kind}-insights-heading`}
      className={`rounded-lg border border-slate-700/70 p-3 text-slate-100 shadow-sm transition-shadow duration-200 hover:shadow-md motion-reduce:transition-none sm:p-4 ${SEASON_ANALYSIS_BACKGROUND}`}
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-amber-300/10 text-amber-300">
            <Trophy aria-hidden="true" size={17} strokeWidth={1.8} />
          </span>
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-cyan-300/90">
              Season analysis
            </p>
            <h3
              className="mt-0.5 font-display text-base font-semibold text-white"
              id={`${props.kind}-insights-heading`}
            >
              <span className="sr-only">💡 Insights</span>
              <span aria-hidden="true">Championship Insights</span>
            </h3>
          </div>
        </div>
        <span className="w-fit border-l border-slate-600 pl-2.5 font-mono text-[10px] font-medium uppercase tracking-wider text-slate-400">
          {props.kind === "driver" ? "Driver standings" : "Constructor standings"}
        </span>
      </div>

      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {narratives.length > 0 ? (
          narratives.map((narrative, index) => {
            const accentIndex = index % 3;
            const accent =
              accentIndex === 1
                ? accentStyles.second
                : accentIndex === 2
                  ? accentStyles.third
                  : accentStyles.first;

            return (
              <article
                className={`min-w-0 rounded-md border border-l-2 border-slate-700/60 px-3.5 py-3 transition-colors duration-200 motion-reduce:transition-none ${INSIGHT_CARD_BACKGROUND} ${accent.cardClass}`}
                key={narrative}
              >
                <p className="text-sm font-medium leading-relaxed text-slate-100">
                  {narrative.split(/(\d+(?:\.\d+)?)/g).map((part, partIndex) =>
                    /^\d+(?:\.\d+)?$/.test(part) ? (
                      <strong
                        className="font-mono font-bold tabular-nums text-amber-200"
                        key={partIndex}
                      >
                        {part}
                      </strong>
                    ) : (
                      part
                    )
                  )}
                </p>
              </article>
            );
          })
        ) : (
          <p className="rounded-md border border-dashed border-slate-600/70 bg-slate-950/20 px-4 py-3 text-sm leading-relaxed text-slate-300 sm:col-span-2">
            {unavailableMessage}
          </p>
        )}
      </div>
    </section>
  );
}
