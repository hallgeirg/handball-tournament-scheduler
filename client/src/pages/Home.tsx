import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sparkles, Printer, AlertTriangle } from "lucide-react";
import ScheduleDisplay from "@/components/ScheduleDisplay";
import { generateSchedule, type Schedule } from "@/lib/scheduler";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function Home() {
  const [teams, setTeams] = useState<number | null>(null);
  const [courts, setCourts] = useState<number | null>(null);
  const [teamNames, setTeamNames] = useState<string[]>([]);
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  
  // Time settings
  const [startTime, setStartTime] = useState("09:00");
  const [matchDuration, setMatchDuration] = useState(20);
  const [breakTime, setBreakTime] = useState(10);
  const [timeBetweenMatches, setTimeBetweenMatches] = useState(5);

  const handleTeamsChange = (value: string) => {
    const numTeams = parseInt(value);
    setTeams(numTeams);
    setTeamNames(Array.from({ length: numTeams }, (_, i) => `Lag ${i + 1}`));
    setSchedule(null);
  };

  const handleCourtsChange = (value: string) => {
    setCourts(parseInt(value));
    setSchedule(null);
  };

  const handleTeamNameChange = (index: number, name: string) => {
    const newNames = [...teamNames];
    newNames[index] = name;
    setTeamNames(newNames);
  };

  const handleGenerateSchedule = () => {
    if (teams && courts) {
      const newSchedule = generateSchedule(teams, courts);
      setSchedule(newSchedule);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const teamOptions = Array.from({ length: 17 }, (_, i) => i + 4);
  const courtOptions = teams
    ? Array.from({ length: Math.min(9, Math.floor(teams / 2)) }, (_, i) => i + 2)
    : [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto py-6">
          <div className="flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-2xl font-bold text-foreground">Håndball kampoppsett</h1>
              <p className="text-sm text-muted-foreground">
                Lag enkle og oversiktlige kampoppsett for håndballturnering
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto py-8 space-y-8">
        {/* Configuration Card */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Velg turneringsoppsett</CardTitle>
            <p className="text-sm text-muted-foreground">
              Velg antall lag og baner for å generere kampoppsettet
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Team and Court Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="teams" className="text-foreground">Antall lag</Label>
                <Select value={teams?.toString()} onValueChange={handleTeamsChange}>
                  <SelectTrigger id="teams">
                    <SelectValue placeholder="Velg antall lag" />
                  </SelectTrigger>
                  <SelectContent>
                    {teamOptions.map((num) => (
                      <SelectItem key={num} value={num.toString()}>
                        {num} lag
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {teams && (
                <div className="space-y-2">
                  <Label htmlFor="courts" className="text-foreground">Antall baner</Label>
                  <Select value={courts?.toString()} onValueChange={handleCourtsChange}>
                    <SelectTrigger id="courts">
                      <SelectValue placeholder="Velg antall baner" />
                    </SelectTrigger>
                    <SelectContent>
                      {courtOptions.map((num) => (
                        <SelectItem key={num} value={num.toString()}>
                          {num} baner
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* Team Names */}
            {teams && (
              <div className="space-y-3">
                <Label className="text-foreground">Lagnavn (valgfritt)</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {teamNames.map((name, index) => (
                    <Input
                      key={index}
                      value={name}
                      onChange={(e) => handleTeamNameChange(index, e.target.value)}
                      placeholder={`Lag ${index + 1}`}
                      className="bg-background border-border"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Time Settings */}
            {teams && courts && (
              <div className="space-y-4 pt-4 border-t border-border">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-primary"></div>
                  <h3 className="font-semibold text-foreground">Tidsinnstillinger</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Angi tidspunkter og varighet for kampene
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startTime" className="text-foreground">Starttidspunkt</Label>
                    <Input
                      id="startTime"
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="bg-background border-border"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="matchDuration" className="text-foreground">Kamplengde (minutter)</Label>
                    <Input
                      id="matchDuration"
                      type="number"
                      min="5"
                      max="60"
                      value={matchDuration}
                      onChange={(e) => setMatchDuration(parseInt(e.target.value) || 20)}
                      className="bg-background border-border"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="breakTime" className="text-foreground">Pausetid (minutter)</Label>
                    <Input
                      id="breakTime"
                      type="number"
                      min="0"
                      max="30"
                      value={breakTime}
                      onChange={(e) => setBreakTime(parseInt(e.target.value) || 10)}
                      className="bg-background border-border"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="timeBetweenMatches" className="text-foreground">Tid mellom kamper (min)</Label>
                    <Input
                      id="timeBetweenMatches"
                      type="number"
                      min="0"
                      max="15"
                      value={timeBetweenMatches}
                      onChange={(e) => setTimeBetweenMatches(parseInt(e.target.value) || 5)}
                      className="bg-background border-border"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Generate Button */}
            {teams && courts && (
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleGenerateSchedule}
                  className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                  size="lg"
                >
                  Generer kampoppsett
                </Button>
                {schedule && (
                  <Button
                    onClick={handlePrint}
                    variant="outline"
                    size="lg"
                    className="border-primary text-primary hover:bg-primary/10"
                  >
                    <Printer className="w-4 h-4 mr-2" />
                    Skriv ut
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Warning for consecutive matches */}
        {schedule && schedule.hasConsecutiveMatches && (
          <Alert className="border-yellow-500/50 bg-yellow-500/10">
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
            <AlertTitle className="text-yellow-500">Advarsel: Påfølgende kamper</AlertTitle>
            <AlertDescription className="text-yellow-500/90">
              Med {teams} lag og {courts} baner er det matematisk umulig å unngå at noen lag spiller direkte etter hverandre.
              Følgende lag må spille påfølgende kamper:{" "}
              <span className="font-semibold">
                {schedule.consecutiveTeams.map(team => teamNames[team - 1]).join(", ")}
              </span>
            </AlertDescription>
          </Alert>
        )}

        {/* Schedule Display */}
        {schedule && (
          <ScheduleDisplay
            schedule={schedule}
            teamNames={teamNames}
            matchDuration={matchDuration}
            breakTime={breakTime}
            timeBetweenMatches={timeBetweenMatches}
            startTime={startTime}
          />
        )}

        {/* Empty State */}
        {!teams && (
          <div className="text-center py-16">
            <Sparkles className="w-16 h-16 text-primary mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">
              Velg antall lag og baner for å komme i gang
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16 py-6">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          Kampoppsett basert på maler fra Norut AS
        </div>
      </footer>
    </div>
  );
}

