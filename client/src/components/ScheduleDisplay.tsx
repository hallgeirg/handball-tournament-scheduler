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
      <Card>
        <CardHeader>
          <CardTitle>Kampmatrise</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="border border-gray-300 p-2 bg-gray-50"></th>
                  {teamNames.map((name, index) => (
                    <th 
                      key={index}
                      className="border border-gray-300 p-2 text-sm font-semibold"
                      style={{ 
                        backgroundColor: getTeamColor(index),
                        color: index === 0 ? 'white' : 'black'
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
                      className="border border-gray-300 p-2 font-semibold text-sm"
                      style={{ 
                        backgroundColor: getTeamColor(rowIndex),
                        color: rowIndex === 0 ? 'white' : 'black'
                      }}
                    >
                      {teamNames[rowIndex]}
                    </td>
                    {row.map((cell, colIndex) => (
                      <td 
                        key={colIndex}
                        className="border border-gray-300 p-2 text-center"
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
      <Card>
        <CardHeader>
          <CardTitle>Forslag til banefordeling</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="border border-gray-300 p-2 bg-gray-50 text-left">Runde</th>
                  {Array.from({ length: schedule.courts }, (_, i) => (
                    <th 
                      key={i}
                      className="border border-gray-300 p-3 bg-red-50 text-red-900 font-semibold"
                    >
                      Bane {i + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {schedule.courtDistribution.map((round, roundIndex) => (
                  <tr key={roundIndex}>
                    <td className="border border-gray-300 p-2 font-medium bg-gray-50">
                      Runde {roundIndex + 1}
                    </td>
                    {Array.from({ length: schedule.courts }, (_, courtIndex) => {
                      const match = round[courtIndex];
                      return (
                        <td 
                          key={courtIndex}
                          className="border border-gray-300 p-3"
                        >
                          {match ? (
                            <div className="flex items-center justify-center gap-2">
                              <span 
                                className="px-3 py-1 rounded text-sm font-medium"
                                style={{ 
                                  backgroundColor: getTeamColor(match.team1),
                                  color: match.team1 === 0 ? 'white' : 'black'
                                }}
                              >
                                {teamNames[match.team1]}
                              </span>
                              <span className="text-gray-400">-</span>
                              <span 
                                className="px-3 py-1 rounded text-sm font-medium"
                                style={{ 
                                  backgroundColor: getTeamColor(match.team2),
                                  color: match.team2 === 0 ? 'white' : 'black'
                                }}
                              >
                                {teamNames[match.team2]}
                              </span>
                            </div>
                          ) : (
                            <span className="text-gray-400">-</span>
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
    '#000000', // Black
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

