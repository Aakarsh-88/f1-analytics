import { render, screen } from "@testing-library/react";

import { ChampionshipInsights } from "@/components/standings/championship-insights";
import type { ConstructorStandingRow, DriverStandingRow } from "@/types/standings";

describe("ChampionshipInsights", () => {
  it("uses explicit driver positions rather than input ordering", () => {
    const rows: DriverStandingRow[] = [
      {
        position: 3,
        driverName: "Driver Three",
        driverCode: "THR",
        constructorName: "Team",
        constructorRef: "team",
        points: 100,
        wins: 1,
      },
      {
        position: 1,
        driverName: "Driver One",
        driverCode: "ONE",
        constructorName: "Team",
        constructorRef: "team",
        points: 200,
        wins: 5,
      },
      {
        position: 2,
        driverName: "Driver Two",
        driverCode: "TWO",
        constructorName: "Team",
        constructorRef: "team",
        points: 150,
        wins: 2,
      },
    ];

    render(<ChampionshipInsights kind="driver" rows={rows} />);

    const insights = screen.getByRole("region", { name: "💡 Insights" });
    expect(insights.textContent).toContain("Driver One secured the Drivers' Championship.");
    expect(insights.textContent).toContain("Driver Two finished as runner-up.");
    expect(insights.textContent).toContain("Driver Three rounded out the top three.");
    expect(insights.textContent?.indexOf("Driver One")).toBeLessThan(
      insights.textContent?.indexOf("Driver Two") ?? 0
    );
  });

  it("reports constructor point gaps only when both top positions have valid points", () => {
    const rows: ConstructorStandingRow[] = [
      { position: 2, constructorName: "Second", constructorRef: "second", points: 120, wins: 2 },
      { position: 1, constructorName: "First", constructorRef: "first", points: 145, wins: 4 },
      { position: 3, constructorName: "Third", constructorRef: "third", points: 80, wins: 1 },
    ];

    const { rerender } = render(<ChampionshipInsights kind="constructor" rows={rows} />);
    const insights = screen.getByRole("region", { name: "💡 Insights" });
    expect(insights).toHaveTextContent("The champion finished 25 points ahead of the runner-up.");

    rerender(
      <ChampionshipInsights
        kind="constructor"
        rows={rows.map((row) => (row.position === 2 ? { ...row, points: Number.NaN } : row))}
      />
    );
    expect(insights).not.toHaveTextContent(/points ahead of the runner-up/);
  });

  it("handles absent top-three standings without inferring ranks", () => {
    render(<ChampionshipInsights kind="driver" rows={[]} />);

    expect(screen.getByText("Top-three driver standings are unavailable.")).toBeInTheDocument();
  });
});
