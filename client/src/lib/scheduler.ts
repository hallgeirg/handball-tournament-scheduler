// Internal match representation for scheduling algorithm
interface InternalMatch {
  team1: number;
  team2: number;
  round: number;
  court: number;
}

// External match representation for display
interface Match {
  team1: number;
  team2: number;
}

// Schedule format expected by ScheduleDisplay component
export interface Schedule {
  teams: number;
  courts: number;
  matchMatrix: (number | null)[][];
  courtDistribution: (Match | null)[][];
  hasConsecutiveMatches: boolean;
  consecutiveTeams: number[];
}

/**
 * Generate all required matches for a round-robin tournament
 * Each team plays every other team exactly once
 */
function generateAllMatches(numTeams: number): [number, number][] {
  const matches: [number, number][] = [];
  for (let i = 1; i <= numTeams; i++) {
    for (let j = i + 1; j <= numTeams; j++) {
      matches.push([i, j]);
    }
  }
  return matches;
}

/**
 * Check if a team is playing in a specific round
 */
function isTeamPlayingInRound(schedule: InternalMatch[], team: number, round: number): boolean {
  return schedule.some(m => m.round === round && (m.team1 === team || m.team2 === team));
}

/**
 * Get all teams that are playing in a specific round
 */
function getTeamsInRound(schedule: InternalMatch[], round: number): Set<number> {
  const teams = new Set<number>();
  schedule.filter(m => m.round === round).forEach(m => {
    teams.add(m.team1);
    teams.add(m.team2);
  });
  return teams;
}

/**
 * Get the last round a team played
 */
function getLastRoundForTeam(schedule: InternalMatch[], team: number): number {
  let lastRound = 0;
  schedule.forEach(m => {
    if ((m.team1 === team || m.team2 === team) && m.round > lastRound) {
      lastRound = m.round;
    }
  });
  return lastRound;
}

/**
 * Try to schedule matches using backtracking with constraint satisfaction
 */
function scheduleWithBacktracking(
  numTeams: number,
  numCourts: number,
  remainingMatches: [number, number][],
  currentSchedule: InternalMatch[],
  currentRound: number,
  maxRounds: number
): InternalMatch[] | null {
  // Base case: all matches scheduled
  if (remainingMatches.length === 0) {
    return currentSchedule;
  }

  // Prevent infinite loops
  if (currentRound > maxRounds) {
    return null;
  }

  // Try to fill the current round with up to numCourts matches
  const matchesInCurrentRound = currentSchedule.filter(m => m.round === currentRound).length;
  
  if (matchesInCurrentRound < numCourts) {
    // Try to add a match to the current round
    const teamsInRound = getTeamsInRound(currentSchedule, currentRound);
    
    // Sort remaining matches by priority:
    // 1. Matches where neither team played in previous round (best)
    // 2. Matches where only one team played in previous round
    // 3. Matches where both teams played in previous round (worst, avoid if possible)
    const sortedMatches = remainingMatches.map((match, idx) => {
      const [t1, t2] = match;
      
      // Skip if either team is already playing in this round
      if (teamsInRound.has(t1) || teamsInRound.has(t2)) {
        return { match, idx, priority: -1 };
      }
      
      const t1LastRound = getLastRoundForTeam(currentSchedule, t1);
      const t2LastRound = getLastRoundForTeam(currentSchedule, t2);
      const t1PlayedPrevious = t1LastRound === currentRound - 1;
      const t2PlayedPrevious = t2LastRound === currentRound - 1;
      
      let priority = 100;
      
      // Penalize if teams played recently
      if (t1PlayedPrevious) priority -= 50;
      if (t2PlayedPrevious) priority -= 50;
      
      // Bonus for teams that haven't played in a while
      priority += (currentRound - t1LastRound) * 10;
      priority += (currentRound - t2LastRound) * 10;
      
      return { match, idx, priority };
    }).filter(m => m.priority >= 0).sort((a, b) => b.priority - a.priority);
    
    // Try each match in priority order
    for (const { match, idx } of sortedMatches) {
      const [t1, t2] = match;
      
      // Add this match to the current round
      // Calculate correct court number based on matches already in this round
      const matchesInThisRound = currentSchedule.filter(m => m.round === currentRound).length;
      const newMatch: InternalMatch = {
        team1: t1,
        team2: t2,
        round: currentRound,
        court: matchesInThisRound + 1
      };
      
      const newSchedule = [...currentSchedule, newMatch];
      const newRemaining = remainingMatches.filter((_, i) => i !== idx);
      
      // Recursively try to schedule the rest
      const result = scheduleWithBacktracking(
        numTeams,
        numCourts,
        newRemaining,
        newSchedule,
        currentRound,
        maxRounds
      );
      
      if (result) {
        return result;
      }
    }
    
    // If we couldn't add any more matches to this round, move to next round
    if (matchesInCurrentRound > 0) {
      return scheduleWithBacktracking(
        numTeams,
        numCourts,
        remainingMatches,
        currentSchedule,
        currentRound + 1,
        maxRounds
      );
    }
  } else {
    // Current round is full, move to next round
    return scheduleWithBacktracking(
      numTeams,
      numCourts,
      remainingMatches,
      currentSchedule,
      currentRound + 1,
      maxRounds
    );
  }
  
  return null;
}

/**
 * Generate a tournament schedule with improved algorithm
 */
export function generateSchedule(numTeams: number, numCourts: number): Schedule {
  console.log(`\n=== GENERATING SCHEDULE ===`);
  console.log(`Teams: ${numTeams}, Courts: ${numCourts}`);
  const allMatches = generateAllMatches(numTeams);
  console.log(`All matches generated (${allMatches.length}):`, allMatches);
  const totalMatches = allMatches.length;
  
  // Calculate theoretical minimum rounds
  const minRounds = Math.ceil(totalMatches / numCourts);
  
  // Calculate maximum rounds (with generous buffer for backtracking)
  const maxRounds = minRounds * 3;
  
  // Try to schedule with backtracking
  const scheduledMatches = scheduleWithBacktracking(
    numTeams,
    numCourts,
    allMatches,
    [],
    1,
    maxRounds
  );
  
  if (!scheduledMatches) {
    // Fallback to greedy algorithm if backtracking fails
    return generateScheduleGreedy(numTeams, numCourts);
  }
  
  // Find the maximum round number
  const totalRounds = Math.max(...scheduledMatches.map(m => m.round));
  
  // Check for consecutive matches
  const consecutiveTeams = new Set<number>();
  for (let team = 1; team <= numTeams; team++) {
    const teamMatches = scheduledMatches
      .filter(m => m.team1 === team || m.team2 === team)
      .map(m => m.round)
      .sort((a, b) => a - b);
    
    for (let i = 0; i < teamMatches.length - 1; i++) {
      if (teamMatches[i + 1] - teamMatches[i] === 1) {
        consecutiveTeams.add(team);
        break;
      }
    }
  }
  
  // Convert to the expected format
  console.log(`Scheduled matches (${scheduledMatches.length}):`, scheduledMatches);
  console.log(`Consecutive teams:`, Array.from(consecutiveTeams));
  const result = convertToScheduleFormat(scheduledMatches, numTeams, numCourts, totalRounds, consecutiveTeams);
  console.log(`Court distribution:`, result.courtDistribution);
  return result;
}

/**
 * Fallback greedy algorithm (original implementation)
 */
function generateScheduleGreedy(numTeams: number, numCourts: number): Schedule {
  const allMatches = generateAllMatches(numTeams);
  const schedule: InternalMatch[] = [];
  const remaining = [...allMatches];
  
  let currentRound = 1;
  
  while (remaining.length > 0) {
    const roundMatches: InternalMatch[] = [];
    const teamsInRound = new Set<number>();
    
    // Sort remaining matches by team rest priority
    const sortedRemaining = remaining.map((match, idx) => {
      const [t1, t2] = match;
      const t1LastRound = getLastRoundForTeam(schedule, t1);
      const t2LastRound = getLastRoundForTeam(schedule, t2);
      const restPeriod = Math.min(
        currentRound - t1LastRound,
        currentRound - t2LastRound
      );
      return { match, idx, restPeriod };
    }).sort((a, b) => b.restPeriod - a.restPeriod);
    
    const matchesToRemove: number[] = [];
    for (const { match, idx } of sortedRemaining) {
      if (roundMatches.length >= numCourts) break;
      
      const [t1, t2] = match;
      if (!teamsInRound.has(t1) && !teamsInRound.has(t2)) {
        roundMatches.push({
          team1: t1,
          team2: t2,
          round: currentRound,
          court: roundMatches.length + 1
        });
        teamsInRound.add(t1);
        teamsInRound.add(t2);
        matchesToRemove.push(idx);
      }
    }
    
    // Remove matches in reverse order to maintain correct indices
    matchesToRemove.sort((a, b) => b - a).forEach(idx => {
      remaining.splice(idx, 1);
    });
    
    schedule.push(...roundMatches);
    currentRound++;
  }
  
  const totalRounds = currentRound - 1;
  
  // Check for consecutive matches
  const consecutiveTeams = new Set<number>();
  for (let team = 1; team <= numTeams; team++) {
    const teamMatches = schedule
      .filter(m => m.team1 === team || m.team2 === team)
      .map(m => m.round)
      .sort((a, b) => a - b);
    
    for (let i = 0; i < teamMatches.length - 1; i++) {
      if (teamMatches[i + 1] - teamMatches[i] === 1) {
        consecutiveTeams.add(team);
        break;
      }
    }
  }
  
  // Convert to the expected format
  return convertToScheduleFormat(schedule, numTeams, numCourts, totalRounds, consecutiveTeams);
}

/**
 * Convert internal match format to the expected Schedule format
 */
function convertToScheduleFormat(
  matches: InternalMatch[],
  numTeams: number,
  numCourts: number,
  totalRounds: number,
  consecutiveTeams: Set<number>
): Schedule {
  // Create match matrix (teams x teams)
  const matchMatrix: (number | null)[][] = Array.from({ length: numTeams }, () =>
    Array(numTeams).fill(null)
  );

  matches.forEach(m => {
    matchMatrix[m.team1 - 1][m.team2 - 1] = m.round;
    matchMatrix[m.team2 - 1][m.team1 - 1] = m.round;
  });

  // Create court distribution (rounds x courts)
  const courtDistribution: (Match | null)[][] = Array.from({ length: totalRounds }, () =>
    Array(numCourts).fill(null)
  );

  matches.forEach(m => {
    courtDistribution[m.round - 1][m.court - 1] = {
      team1: m.team1,
      team2: m.team2
    };
  });

  return {
    teams: numTeams,
    courts: numCourts,
    matchMatrix,
    courtDistribution,
    hasConsecutiveMatches: consecutiveTeams.size > 0,
    consecutiveTeams: Array.from(consecutiveTeams)
  };
}

