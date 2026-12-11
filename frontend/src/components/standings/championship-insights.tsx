import type { ConstructorStandingRow, DriverStandingRow } from "@/types/standings";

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

  return (
    <section
      aria-labelledby={`${props.kind}-insights-heading`}
      className="rounded-lg border border-l-2 border-f1-red/20 border-l-f1-red bg-[rgb(var(--surface-card))] px-4 py-3"
    >
      <h3
        className="font-display text-xs font-semibold uppercase tracking-wider text-f1-red"
        id={`${props.kind}-insights-heading`}
      >
        💡 Insights
      </h3>
      <div className="mt-1.5 space-y-1 text-sm leading-relaxed text-[rgb(var(--text-primary))]">
        {narratives.length > 0 ? (
          narratives.map((narrative) => <p key={narrative}>{narrative}</p>)
        ) : (
          <p>{unavailableMessage}</p>
        )}
      </div>
    </section>
  );
}
