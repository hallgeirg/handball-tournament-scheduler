import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Schedule {
  teams: number;
  courts: number;
  matchMatrix: (number | null)[][];
  courtDistribution: { team1: number; team2: number }[][];
}

interface ScheduleDisplayProps {
  schedule: Schedule;
  teamNames: string[];
}

export default function ScheduleDisplay({ schedule, teamNames }: ScheduleDisplayProps) {
  return (
    <div className="space-y-8">
      {/* Match Matrix */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Kampmatrise</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="border border-border p-2 bg-secondary"></th>
                  {teamNames.map((name, index) => (
                    <th 
                      key={index}
                      className="border border-border p-2 text-sm font-semibold"
                      style={{ 
                        backgroundColor: getTeamColor(index),
                        color: getTextColor(index)
                      }}
                    >
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {schedule.matchMatrix.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    <td 
                      className="border border-border p-2 font-semibold text-sm"
                      style={{ 
                        backgroundColor: getTeamColor(rowIndex),
                        color: getTextColor(rowIndex)
                      }}
                    >
                      {teamNames[rowIndex]}
                    </td>
                    {row.map((cell, colIndex) => (
                      <td 
                        key={colIndex}
                        className="border border-border p-2 text-center bg-card text-card-foreground"
                      >
                        {cell !== null ? cell : '-'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Court Distribution */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Forslag til banefordeling</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="border border-border p-2 bg-secondary text-left text-foreground">Runde</th>
                  {Array.from({ length: schedule.courts }, (_, i) => (
                    <th 
                      key={i}
                      className="border border-border p-3 bg-primary/20 text-primary font-semibold"
                    >
                      Bane {i + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {schedule.courtDistribution.map((round, roundIndex) => (
                  <tr key={roundIndex}>
                    <td className="border border-border p-2 font-medium bg-secondary text-foreground">
                      Runde {roundIndex + 1}
                    </td>
                    {Array.from({ length: schedule.courts }, (_, courtIndex) => {
                      const match = round[courtIndex];
                      return (
                        <td 
                          key={courtIndex}
                          className="border border-border p-3 bg-card"
                        >
                          {match ? (
                            <div className="flex items-center justify-center gap-2 flex-wrap">
                              <span 
                                className="px-3 py-1 rounded text-sm font-medium"
                                style={{ 
                                  backgroundColor: getTeamColor(match.team1),
                                  color: getTextColor(match.team1)
                                }}
                              >
                                {teamNames[match.team1]}
                              </span>
                              <span className="text-muted-foreground">-</span>
                              <span 
                                className="px-3 py-1 rounded text-sm font-medium"
                                style={{ 
                                  backgroundColor: getTeamColor(match.team2),
                                  color: getTextColor(match.team2)
                                }}
                              >
                                {teamNames[match.team2]}
                              </span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Team color palette matching the Excel template
function getTeamColor(index: number): string {
  const colors = [
    '#FFFFFF', // White
    '#DC2626', // Red
    '#16A34A', // Green
    '#2563EB', // Blue
    '#EAB308', // Yellow
    '#DB2777', // Magenta
    '#06B6D4', // Cyan
    '#F97316', // Orange
  ];
  return colors[index % colors.length];
}

// Get appropriate text color based on background
function getTextColor(index: number): string {
  // White background needs dark text, others need white text
  return index === 0 ? '#000000' : '#FFFFFF';
}

