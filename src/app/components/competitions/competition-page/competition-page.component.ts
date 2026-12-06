import {
  Component,
  DestroyRef,
  inject,
  Signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { HoldHeightDirective } from 'src/app/directives/hold-height.directive';
import { CompetitionActions } from 'store/actions/competition.actions';
import {
  competitionPageViewModel,
  CompetitionPageViewModel,
} from 'store/view-models/competition-page.view-model';
import { PointComponent } from '../../point/point.component';
import { PokemonComponent } from '../../pokemon/pokemon/pokemon.component';
import { CompetitionComponent } from '../competition/competition.component';

@Component({
  selector: 'sp-competition-page',
  templateUrl: './competition-page.component.html',
  styleUrl: './competition-page.component.sass',
  imports: [CompetitionComponent, HoldHeightDirective, PointComponent, PokemonComponent, RouterLink],
})
export class CompetitionPageComponent {
  private readonly store: Store = inject(Store);

  vm: Signal<CompetitionPageViewModel> = this.store.selectSignal(
    competitionPageViewModel
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.store.dispatch(CompetitionActions.clear());
    });
  }

  filterPokemon(event: any): void {
    this.store.dispatch(
      CompetitionActions.filter({ query: event.target.value })
    );
  }
}
