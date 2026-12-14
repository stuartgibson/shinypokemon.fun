# Adding Competition Points

Points are most commonly added from a screenshot shared in Slack. The screenshot will typically include a Slack username (to match against a player) and a screenshot of the shiny pokemon with a catch date. Parse the image to extract the information. **Never guess** if there is any ambiguity — ask the user to clarify.

## 1. Identify the current competition

Look in `src/data/competitions/YYYY.data.ts` (for the current year) to find the active competition based on today's date (between `startDate` and `endDate`). Note the competition's UUID and who selected it (`relationships.selectedBy`).

## 2. Find the correct points data file

The file number (`XX`) corresponds to the nth competition of the current year. Count the competitions listed in `src/data/competitions/YYYY.data.ts` to determine which number the active competition is. Empty data files may already exist for future competitions — use the one that matches the competition's position.

The file is at `src/data/points/YYYY/XX.data.ts`.

## 3. Find the player UUID

Look up the player by name or Slack display name in `src/data/players.data.ts`. Use their UUID for the relationship. If no match is found, ask the user.

## 4. Find the pokemon UUID

Search for the pokemon by name in `src/data/pokemon/gen*.data.ts` (and `regionals.data.ts` / `other.data.ts`). Use their UUID for the relationship. Note the `dexNo` for the comment.

**Evolution rule:** A pokemon counts for a competition if any of its evolutions appears in the competition's `validPokemon` list. Do not flag this as a problem — if you find a pre-evolution of a listed pokemon, just add the entry. Use the UUID of the pokemon that was actually caught (the pre-evolution), not its evolution.

**Competition rules:** The official rules are in `src/app/components/pages/rules/rules.component.html`. Check them before querying whether a point is valid — in particular the Scoring section's uniqueness rule: a player can score as many points for the same pokemon as would allow unique evolutions/forms/visible gender differences valid for the theme (e.g. three Lillipup = three points, as they could become Lillipup, Herdier and Stoutland; three Stoutland = one point). Only ask the user if a catch exceeds what that rule allows, or something else in the rules is in doubt.

## 5. Determine firstCatch

Only one player per competition receives `firstCatch: true` — the first player to score any point in the competition. Check the existing entries in the points data file: if any entry already has `firstCatch: true`, set `firstCatch: false` for the new entry.

**The theme chooser exception:** The player who selected the competition theme (listed in `relationships.selectedBy` on the competition) cannot receive `firstCatch: true`. If they are the first person to score a point, set their `firstCatch: false`. The next non-theme-chooser player to score a point gets `firstCatch: true` instead. (The firstCatch winner chooses the next theme, but you cannot choose a theme twice in a row.)

## 6. Add the entry

Generate a new UUID for the entry using `python3 -c "import uuid; print(uuid.uuid4())"` (`uuidgen` is not available in this environment). The format is:

```typescript
  //  [Competition Theme] [Start Date D Mon YYYY] to [End Date D Mon YYYY]
  //  [Player Real Name] (@[Display Name])
  //  [Dex Number]. [Pokemon Name]
  '[new-uuid]': {
    data: {
      id: '[same-new-uuid]',
      type: 'point',
      attributes: {
        ball: null,
        catchDate: '[YYYY-MM-DD]',
        firstCatch: [true|false],
        game: null,
        method: null,
        oldSystemPoint: false,
        value: 1,
      },
      relationships: {
        competition: {
          data: {
            id: '[competition-uuid]',
            type: 'competition',
          },
        },
        player: {
          data: {
            id: '[player-uuid]',
            type: 'player',
          },
        },
        pokemon: {
          data: {
            id: '[pokemon-uuid]',
            type: 'pokemon',
          },
        },
      },
    },
  },
```

## 7. If a new competition data file is needed

If a new `XX.data.ts` file is needed:
1. Create it in `src/data/points/YYYY/`
2. Add its import and spread to `src/data/points/YYYY.data.ts`

## Reading large data files

Many data files in this project exceed the token limit for reading whole files. **Never try to read an entire large data file.** Instead:

- **Competition files** (`competitions/YYYY.data.ts`): Use `Grep` to search for the relevant `startDate` or `endDate` to find the active competition, then read just that section with `offset` and `limit`.
- **Player files** (`players.data.ts`): Use `Grep` to search for the player's name or display name.
- **Pokemon files** (`pokemon/gen*.data.ts`, etc.): Use `Grep` to search for the pokemon name.
- **Points files** (`points/YYYY/XX.data.ts`): Use `Grep` to check for `firstCatch: true` entries. When appending a new entry, read the last ~10 lines to find the insertion point.
- **Counting competitions**: Use `Grep` to search for `startDate` in the competitions file and count the matches to determine competition numbering.

General rule: **use `Grep` to locate what you need, then read only the surrounding lines** with `offset`/`limit` parameters.

## Notes

- `catchDate` is when the user tells you it was caught, or today's date if not specified
- `ball`, `game`, and `method` are always `null` — we no longer track these
- `oldSystemPoint` is always `false` for new entries
- `value` is always `1` unless told otherwise
- The comment date format uses a single space before "to" (e.g. `15 Feb 2026 to 7 Mar 2026`)
- Dex numbers in comments are zero-padded to 4 digits (e.g. `0001`)
- Never guess at ambiguous information from screenshots — always ask
- Pull requests can be created and merged with the GitHub MCP tools (`create_pull_request`, `merge_pull_request`) when the user asks.
- When adding points, if there is no ambiguity and no questions need asking, commit, push, create the PR and merge it immediately without waiting for the user to ask. If those tools are unavailable, give the user the GitHub compare link to create one manually: `https://github.com/stuartgibson/shinypokemon.fun/compare/<branch-name>`
