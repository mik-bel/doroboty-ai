export function MatchScore({ score }: { score: number }) {
  const band = score >= 80 ? "green" : score >= 60 ? "yellow" : score >= 40 ? "orange" : "red";
  return (
    <span
      className="match-score"
      data-score-band={band}
      title="Ocena zgodności tekstów, nie prawdopodobieństwo zatrudnienia"
    >
      Match Score: {score}
    </span>
  );
}
