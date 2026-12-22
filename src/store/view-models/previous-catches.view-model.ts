import { createSelector } from '@ngrx/store';
import { Competition } from 'models/competition.model';
import {
  Competitions,
  ICompetitionEntities,
  IPointEntities,
  IPointEntity,
  Points,
} from 'store/reducers';

export type PreviousCatchesDatum = {
  competition: Competition;
  count: number;
};

export type PreviousCatches = {
  /** Total catches before this one, across all of `competitions` */
  count: number;
  /** Where those catches were made, most recent competition first */
  competitions: PreviousCatchesDatum[];
};

/** Keyed by point ID. Points with no previous catches are left out. */
export type PreviousCatchesViewModel = Map<string, PreviousCatches>;

type DatedPoint = {
  point: IPointEntity;
  date: string;
};

/**
 * For every point, the times the same player had already caught the same
 * Pokémon in the same competition year. Catches on the same date count in the
 * order they appear in the data.
 */
export const previousCatchesViewModel = createSelector(
  Points.selectEntities,
  Competitions.selectEntities,
  (
    pointEntities: IPointEntities,
    competitionEntities: ICompetitionEntities
  ): PreviousCatchesViewModel => {
    const groups = new Map<string, DatedPoint[]>();

    for (const point of Object.values(pointEntities)) {
      const { competition, player, pokemon } = point.data.relationships;
      const { attributes, relationships } =
        competitionEntities[competition.data.id].data;

      const key = [
        relationships.year.data.id,
        player.data.id,
        pokemon.data.id,
      ].join('|');

      // Most points before 2023 have no catch date, so fall back to the start
      // of the competition to at least put them in competition order.
      const date = point.data.attributes.catchDate ?? attributes.startDate;

      const group = groups.get(key);
      if (group) {
        group.push({ point, date });
      } else {
        groups.set(key, [{ point, date }]);
      }
    }

    const viewModel: PreviousCatchesViewModel = new Map();

    for (const group of groups.values()) {
      // Sorting is stable, so same-date catches stay in data order
      group.sort((a, b) => a.date.localeCompare(b.date));

      for (let count = 1; count < group.length; count++) {
        viewModel.set(group[count].point.data.id, {
          count,
          competitions: countByCompetition(
            group.slice(0, count),
            competitionEntities
          ),
        });
      }
    }

    return viewModel;
  }
);

const countByCompetition = (
  points: DatedPoint[],
  competitionEntities: ICompetitionEntities
): PreviousCatchesDatum[] => {
  const counts = new Map<string, number>();

  for (const { point } of points) {
    const id = point.data.relationships.competition.data.id;
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  return [...counts]
    .map(([id, count]) => ({
      competition: new Competition(competitionEntities[id].data),
      count,
    }))
    .sort(
      (a, b) =>
        b.competition.startDate.getTime() - a.competition.startDate.getTime()
    );
};
