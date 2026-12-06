import {
  Component,
  inject,
  Signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { LazyBackgroundDirective } from 'src/app/directives/lazy-background.directive';
import {
  competitionPageViewModel,
  CompetitionPageViewModel,
} from 'store/view-models/competition-page.view-model';
import { CompetitionComponent } from '../competition/competition.component';

@Component({
    selector: 'sp-competition-page-infographic',
    templateUrl: './competition-page-infographic.component.html',
    styleUrl: './competition-page-infographic.component.sass',
    imports: [CompetitionComponent, LazyBackgroundDirective, RouterLink]
})
export class CompetitionPageInfographicComponent {
  private readonly store: Store = inject(Store);

  vm: Signal<CompetitionPageViewModel> = this.store.selectSignal(
    competitionPageViewModel
  );
}
