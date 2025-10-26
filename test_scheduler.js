// Test the scheduler logic
function generateAllMatches(numTeams) {
  const matches = [];
  for (let i = 1; i <= numTeams; i++) {
    for (let j = i + 1; j <= numTeams; j++) {
      matches.push([i, j]);
    }
  }
  return matches;
}

const matches = generateAllMatches(4);
console.log("All matches for 4 teams:");
matches.forEach((m, idx) => {
  console.log(`${idx + 1}. Team ${m[0]} vs Team ${m[1]}`);
});
console.log(`\nTotal matches: ${matches.length}`);
