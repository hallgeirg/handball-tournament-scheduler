import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import scheduleData from "@/data/schedules.json";
import ScheduleDisplay from "@/components/ScheduleDisplay";
import { Printer, Sparkles, Clock } from "lucide-react";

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
  
  // Time settings
  const [matchDuration, setMatchDuration] = useState<number>(20); // minutes
  const [breakTime, setBreakTime] = useState<number>(10); // minutes
  const [timeBetweenMatches, setTimeBetweenMatches] = useState<number>(5); // minutes
  const [startTime, setStartTime] = useState<string>("09:00");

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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border print:hidden">
        <div className="container py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Håndball kampoppsett</h1>
              <p className="text-sm text-muted-foreground">Lag enkle og oversiktlige kampoppsett for håndballturnering</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container py-8">
        {/* Input Form */}
        <div className="print:hidden mb-8 space-y-6">
          {/* Tournament Setup */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Velg turneringsoppsett</CardTitle>
              <CardDescription className="text-muted-foreground">
                Velg antall lag og baner for å generere kampoppsettet
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Team Selection */}
                <div className="space-y-2">
                  <Label htmlFor="teams" className="text-foreground">Antall lag</Label>
                  <Select value={selectedTeams?.toString()} onValueChange={handleTeamsChange}>
                    <SelectTrigger id="teams" className="bg-secondary border-border text-foreground">
                      <SelectValue placeholder="Velg antall lag" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      {availableTeams.map(count => (
                        <SelectItem key={count} value={count.toString()} className="text-popover-foreground">
                          {count} lag
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Court Selection */}
                {selectedTeams && (
                  <div className="space-y-2">
                    <Label htmlFor="courts" className="text-foreground">Antall baner</Label>
                    <Select 
                      value={selectedCourts?.toString()} 
                      onValueChange={handleCourtsChange}
                    >
                      <SelectTrigger id="courts" className="bg-secondary border-border text-foreground">
                        <SelectValue placeholder="Velg antall baner" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        {availableCourts.map(count => (
                          <SelectItem key={count} value={count.toString()} className="text-popover-foreground">
                            {count} {count === 1 ? 'bane' : 'baner'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              {/* Team Names */}
              {selectedTeams && selectedCourts && (
                <div className="space-y-3">
                  <Label className="text-foreground">Lagnavn (valgfritt)</Label>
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
                          className="flex-1 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Time Settings */}
          {selectedTeams && selectedCourts && (
            <Card className="border-border">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  <CardTitle className="text-foreground">Tidsinnstillinger</CardTitle>
                </div>
                <CardDescription className="text-muted-foreground">
                  Angi tidspunkter og varighet for kampene
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Start Time */}
                  <div className="space-y-2">
                    <Label htmlFor="startTime" className="text-foreground">Starttidspunkt</Label>
                    <Input
                      id="startTime"
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="bg-secondary border-border text-foreground"
                    />
                  </div>

                  {/* Match Duration */}
                  <div className="space-y-2">
                    <Label htmlFor="matchDuration" className="text-foreground">Kamplengde (minutter)</Label>
                    <Input
                      id="matchDuration"
                      type="number"
                      min="5"
                      max="120"
                      value={matchDuration}
                      onChange={(e) => setMatchDuration(parseInt(e.target.value) || 20)}
                      className="bg-secondary border-border text-foreground"
                    />
                  </div>

                  {/* Break Time */}
                  <div className="space-y-2">
                    <Label htmlFor="breakTime" className="text-foreground">Pausetid (minutter)</Label>
                    <Input
                      id="breakTime"
                      type="number"
                      min="0"
                      max="60"
                      value={breakTime}
                      onChange={(e) => setBreakTime(parseInt(e.target.value) || 10)}
                      className="bg-secondary border-border text-foreground"
                    />
                  </div>

                  {/* Time Between Matches */}
                  <div className="space-y-2">
                    <Label htmlFor="timeBetween" className="text-foreground">Tid mellom kamper (min)</Label>
                    <Input
                      id="timeBetween"
                      type="number"
                      min="0"
                      max="30"
                      value={timeBetweenMatches}
                      onChange={(e) => setTimeBetweenMatches(parseInt(e.target.value) || 5)}
                      className="bg-secondary border-border text-foreground"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Generate Button */}
          {selectedTeams && selectedCourts && (
            <Button 
              onClick={handleGenerateSchedule}
              size="lg"
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              Generer kampoppsett
            </Button>
          )}
        </div>

        {/* Schedule Display */}
        {showSchedule && currentSchedule && (
          <div className="space-y-6">
            {/* Print Button */}
            <div className="flex justify-end print:hidden">
              <Button onClick={handlePrint} variant="outline" className="border-border text-foreground hover:bg-secondary">
                <Printer className="w-4 h-4 mr-2" />
                Skriv ut
              </Button>
            </div>

            {/* Schedule */}
            <ScheduleDisplay 
              schedule={currentSchedule}
              teamNames={teamNames}
              matchDuration={matchDuration}
              breakTime={breakTime}
              timeBetweenMatches={timeBetweenMatches}
              startTime={startTime}
            />
          </div>
        )}

        {/* Empty State */}
        {!showSchedule && (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <p className="text-lg text-muted-foreground">Velg antall lag og baner for å komme i gang</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12 py-6 print:hidden">
        <div className="container text-center text-sm text-muted-foreground">
          <p>Kampoppsett basert på maler fra Norut AS</p>
        </div>
      </footer>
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

