# Club fixtures

`sides.csv` and `matches.csv` hold a half season for the sample club, Kestrel Park FC, in
the import format of the Fixtures plugin (Fixtures > Import). The seed does not hold
`match` entries: Fixtures owns that content type, and a seeded one would stop the plugin
installing. All clubs, grounds and people are invented; the league names are made up.

The dates are fixed in the files (January to March 2027) and are not shifted at seed time.
On a later date, change the year in both files, or add the same number of days to every date.

## Import

1. Install Fixtures on a site seeded with `scripts/dev-site.sh club` (the `team` and `venue`
   entries must exist: the CSVs refer to them by slug).
2. Create a season (2026/27), then three competitions in it, each with the divisions listed here:

   | Competition | Divisions |
   |---|---|
   | Haldenford and District League | Division 2, Division 5 |
   | Haldenford Women's League | Women's Division 1 |
   | Friendlies | none |

3. On the import screen pick that season and no competition (the `competition` column sets each
   row's competition). Import `sides.csv`, then `matches.csv`. The three Kestrel Park sides link to the
   `mens-1st`, `mens-2nd` and `women` team entries; the five opponents have no team entry.
   `venue` is a venue slug (`millfield`, `mill-lane-park`) for home games and free text for
   away games.

The CSV carries no scores or states, so after the import enter these in the Fixtures
admin.

## Results to enter

| # | Date | Match | Result |
|---|---|---|---|
| 1 | 9 Jan | Kestrel Park Men's 1st v Hollins United | 3-1 |
| 2 | 9 Jan | Westbrook Town v Kestrel Park Men's 2nd | 2-2 |
| 3 | 10 Jan | Kestrel Park Women v Ashdown Ladies | 4-0 |
| 4 | 23 Jan | Ferncliffe v Kestrel Park Men's 1st | 1-1 |
| 5 | 23 Jan | Kestrel Park Men's 2nd v Orchard Rangers | 0-2 |
| 6 | 6 Feb | Kestrel Park Men's 1st v Orchard Rangers (friendly, a charity cricket game) | `score_text`: Kestrel Park 142/6 (20 ov), Orchard Rangers 139/8 (20 ov); Kestrel Park won by 3 runs |
| 7 | 7 Feb | Kestrel Park Women v Ferncliffe | 2-3 |

Mark as postponed, with the reason "Waterlogged pitch": 13 Feb, Kestrel Park Men's 1st v
Westbrook Town (round 12).

Leave the last four matches scheduled: 20 Feb, 28 Feb, 6 Mar and 13 Mar. That is 7 played,
1 postponed and 4 scheduled matches, 12 in all.
