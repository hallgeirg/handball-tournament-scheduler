import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import scheduleData from "@/data/schedules.json";
import ScheduleDisplay from "@/components/ScheduleDisplay";
import { Printer } from "lucide-react";

interface Schedule {
  teams: number;
  courts: number;
  matchMatrix: (number | null)[][];
  courtDistribution: { team1: number; team2: number }[][];
}

type ScheduleData = Record<string, Schedule>;

const typedScheduleData = scheduleData as ScheduleData;

// Get available team counts
const availableTeams = Array.from(
  new Set(Object.keys(typedScheduleData).map(key => parseInt(key.split('_')[0])))
).sort((a, b) => a - b);

export default function Home() {
  const [selectedTeams, setSelectedTeams] = useState<number | null>(null);
  const [selectedCourts, setSelectedCourts] = useState<number | null>(null);
  const [teamNames, setTeamNames] = useState<string[]>([]);
  const [showSchedule, setShowSchedule] = useState(false);

  // Get available courts for selected team count
  const availableCourts = useMemo(() => {
    if (!selectedTeams) return [];
    return Object.keys(typedScheduleData)
      .filter(key => key.startsWith(`${selectedTeams}_`))
      .map(key => parseInt(key.split('_')[1]))
      .sort((a, b) => a - b);
  }, [selectedTeams]);

  // Get current schedule
  const currentSchedule = useMemo(() => {
    if (!selectedTeams || !selectedCourts) return null;
    const key = `${selectedTeams}_${selectedCourts}`;
    return typedScheduleData[key] || null;
  }, [selectedTeams, selectedCourts]);

  // Initialize team names when team count changes
  const handleTeamsChange = (value: string) => {
    const teams = parseInt(value);
    setSelectedTeams(teams);
    setSelectedCourts(null);
    setShowSchedule(false);
    
    // Initialize default team names
    const names = Array.from({ length: teams }, (_, i) => `Lag ${i + 1}`);
    setTeamNames(names);
  };

  const handleCourtsChange = (value: string) => {
    setSelectedCourts(parseInt(value));
    setShowSchedule(false);
  };

  const handleTeamNameChange = (index: number, value: string) => {
    const newNames = [...teamNames];
    newNames[index] = value;
    setTeamNames(newNames);
  };

  const handleGenerateSchedule = () => {
    setShowSchedule(true);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 print:hidden">
        <div className="container py-6">
          <h1 className="text-3xl font-bold text-gray-900">Håndball kampoppsett</h1>
          <p className="text-gray-600 mt-1">Lag enkle og oversiktlige kampoppsett for håndballturnering</p>
        </div>
      </header>

      <main className="container py-8">
        {/* Input Form */}
        <div className="print:hidden mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Velg turneringsoppsett</CardTitle>
              <CardDescription>
                Velg antall lag og baner for å generere kampoppsettet
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Team Selection */}
              <div className="space-y-2">
                <Label htmlFor="teams">Antall lag</Label>
                <Select value={selectedTeams?.toString()} onValueChange={handleTeamsChange}>
                  <SelectTrigger id="teams">
                    <SelectValue placeholder="Velg antall lag" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableTeams.map(count => (
                      <SelectItem key={count} value={count.toString()}>
                        {count} lag
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Court Selection */}
              {selectedTeams && (
                <div className="space-y-2">
                  <Label htmlFor="courts">Antall baner</Label>
                  <Select 
                    value={selectedCourts?.toString()} 
                    onValueChange={handleCourtsChange}
                  >
                    <SelectTrigger id="courts">
                      <SelectValue placeholder="Velg antall baner" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableCourts.map(count => (
                        <SelectItem key={count} value={count.toString()}>
                          {count} {count === 1 ? 'bane' : 'baner'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Team Names */}
              {selectedTeams && selectedCourts && (
                <div className="space-y-3">
                  <Label>Lagnavn (valgfritt)</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {teamNames.map((name, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div 
                          className="w-4 h-4 rounded flex-shrink-0"
                          style={{ backgroundColor: getTeamColor(index) }}
                        />
                        <Input
                          value={name}
                          onChange={(e) => handleTeamNameChange(index, e.target.value)}
                          placeholder={`Lag ${index + 1}`}
                          className="flex-1"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Generate Button */}
              {selectedTeams && selectedCourts && (
                <Button 
                  onClick={handleGenerateSchedule}
                  size="lg"
                  className="w-full"
                >
                  Generer kampoppsett
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Schedule Display */}
        {showSchedule && currentSchedule && (
          <div className="space-y-6">
            {/* Print Button */}
            <div className="flex justify-end print:hidden">
              <Button onClick={handlePrint} variant="outline">
                <Printer className="w-4 h-4 mr-2" />
                Skriv ut
              </Button>
            </div>

            {/* Schedule */}
            <ScheduleDisplay 
              schedule={currentSchedule}
              teamNames={teamNames}
            />
          </div>
        )}

        {/* Empty State */}
        {!showSchedule && (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg">Velg antall lag og baner for å komme i gang</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-12 py-6 print:hidden">
        <div className="container text-center text-sm text-gray-600">
          <p>Kampoppsett basert på maler fra Norut AS</p>
        </div>
      </footer>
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

