# Project TODO

- [x] Extract schedule data from Excel template and convert to JSON format
- [x] Create data structure for all team/court combinations (4-20 teams, 2-10 courts)
- [x] Design and implement input form for selecting teams and courts
- [x] Build match matrix display component with color-coded teams
- [x] Build court distribution display component
- [x] Implement team name customization feature
- [x] Add print-friendly styling
- [ ] Add export to PDF functionality
- [x] Test all team/court combinations
- [x] Ensure responsive design for mobile and tablet
- [x] Add Norwegian language UI labels
- [x] Optimize color scheme for readability



## Design Updates
- [x] Update to dark theme with black/dark gray background
- [x] Change accent color to green (similar to GodtGrunnlag)
- [x] Modernize layout and visual hierarchy
- [x] Update color scheme for better contrast on dark background



## Time Scheduling Features
- [x] Add match duration setting (kamplengde)
- [x] Add break time setting (pausetid) with 10 minutes default
- [x] Add start time and end time settings (klokkeslett for oppstart og avslutning)
- [x] Add time between matches setting (tid mellom kamper) with 5 minutes default
- [x] Calculate and display time for each match in the schedule
- [x] Show first match time, subsequent match times
- [x] Update court distribution display to show calculated times



## Improved Scheduling Algorithm
- [x] Create new scheduling algorithm that avoids consecutive matches for teams
- [x] Ensure matches are grouped together for each team (not spread throughout the day)
- [x] Guarantee at least 1 round rest between matches when possible
- [x] Add warning indicator when consecutive matches are mathematically unavoidable
- [x] Display which teams have consecutive matches if any
- [x] Test algorithm with all team/court combinations



## Bug Fixes
- [x] Fix scheduling algorithm bug that creates matches with only one team (no opponent)
- [x] Ensure all matches have exactly two teams or the slot is left completely empty

