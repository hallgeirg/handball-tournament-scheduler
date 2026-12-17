import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock } from "lucide-react";

interface Match {
  team1: number;
  team2: number;
}

interface Schedule {
  teams: number;
  courts: number;
  matchMatrix: (number | null)[][];
  courtDistribution: (Match | null)[][];
  hasConsecutiveMatches: boolean;
  consecutiveTeams: number[];
}

interface ScheduleDisplayProps {
  schedule: Schedule;
  teamNames: string[];
  matchDuration: number;
  breakTime: number;
  timeBetweenMatches: number;
  startTime: string;
}

export default function ScheduleDisplay({ 
  schedule, 
  teamNames,
  matchDuration,
  breakTime,
  timeBetweenMatches,
  startTime
}: ScheduleDisplayProps) {
  
  // Calculate time for each round
  const calculateRoundTimes = () => {
    const times: string[] = [];
    const [hours, minutes] = startTime.split(':').map(Number);
    let currentMinutes = hours * 60 + minutes;
    
    for (let round = 0; round < schedule.courtDistribution.length; round++) {
      times.push(formatTime(currentMinutes));
      
      // Add match duration and time between matches for next round
      currentMinutes += matchDuration + timeBetweenMatches;
      
      // Add break time after every few rounds (e.g., after round 2, 4, etc.)
      // This is a simple heuristic - you can adjust based on needs
      if ((round + 1) % 3 === 0 && round < schedule.courtDistribution.length - 1) {
        currentMinutes += breakTime;
      }
    }
    
    return times;
  };
  
  const formatTime = (totalMinutes: number): string => {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };
  
  const roundTimes = calculateRoundTimes();
  
  // Calculate end time
  const calculateEndTime = (): string => {
    if (roundTimes.length === 0) return startTime;
    const lastRoundTime = roundTimes[roundTimes.length - 1];
    const [hours, minutes] = lastRoundTime.split(':').map(Number);
    const endMinutes = hours * 60 + minutes + matchDuration;
    return formatTime(endMinutes);
  };
  
  const endTime = calculateEndTime();

  return (
    <div className="space-y-8">
      {/* Time Summary */}
      <Card className="border-border bg-primary/5">
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center justify-center gap-8 text-center">
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-primary" />
                <p className="text-sm text-muted-foreground">Første kamp</p>
              </div>
              <p className="text-2xl font-bold text-primary">{roundTimes[0]}</p>
            </div>
            <div className="hidden sm:block w-px h-12 bg-border"></div>
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-primary" />
                <p className="text-sm text-muted-foreground">Siste kamp starter</p>
              </div>
              <p className="text-2xl font-bold text-primary">{roundTimes[roundTimes.length - 1]}</p>
            </div>
            <div className="hidden sm:block w-px h-12 bg-border"></div>
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-primary" />
                <p className="text-sm text-muted-foreground">Estimert slutt</p>
              </div>
              <p className="text-2xl font-bold text-primary">{endTime}</p>
            </div>
            <div className="hidden sm:block w-px h-12 bg-border"></div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">Antall runder</p>
              <p className="text-2xl font-bold text-foreground">{schedule.courtDistribution.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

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

      {/* Court Distribution with Times */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Forslag til banefordeling med tidspunkt</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="border border-border p-2 bg-secondary text-left text-foreground">Runde</th>
                  <th className="border border-border p-2 bg-secondary text-left text-foreground">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" />
                      <span>Tidspunkt</span>
                    </div>
                  </th>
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
                    <td className="border border-border p-2 font-bold bg-secondary text-primary">
                      {roundTimes[roundIndex]}
                    </td>
                    {Array.from({ length: schedule.courts }, (_, courtIndex) => {
                      const match = round[courtIndex];
                      // The scheduler numbers teams from 1. Names and colors use array indices.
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
                                  backgroundColor: getTeamColor(match.team1 - 1),
                                  color: getTextColor(match.team1 - 1)
                                }}
                              >
                                {teamNames[match.team1 - 1]}
                              </span>
                              <span className="text-muted-foreground">-</span>
                              <span 
                                className="px-3 py-1 rounded text-sm font-medium"
                                style={{ 
                                  backgroundColor: getTeamColor(match.team2 - 1),
                                  color: getTextColor(match.team2 - 1)
                                }}
                              >
                                {teamNames[match.team2 - 1]}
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

// Team color palette - extended to support up to 20 teams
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
    '#8B5CF6', // Purple
    '#EC4899', // Pink
    '#10B981', // Emerald
    '#F59E0B', // Amber
    '#3B82F6', // Light Blue
    '#6366F1', // Indigo
    '#14B8A6', // Teal
    '#F43F5E', // Rose
    '#84CC16', // Lime
    '#A855F7', // Violet
    '#22D3EE', // Sky
    '#FB923C', // Light Orange
  ];
  return colors[index % colors.length];
}

// Get appropriate text color based on background
function getTextColor(index: number): string {
  // White background needs dark text, others need white text
  return index === 0 ? '#000000' : '#FFFFFF';
}

