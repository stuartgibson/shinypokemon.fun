import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { Point } from 'models/point.model';
import { previousCatchesViewModel } from 'store/view-models/previous-catches.view-model';
import { DateRangeComponent } from '../../_shared/date-range/date-range.component';

@Component({
  selector: 'sp-previous-catches',
  templateUrl: './previous-catches.component.html',
  styleUrl: './previous-catches.component.sass',
  imports: [DateRangeComponent, RouterLink],
})
export class PreviousCatchesComponent {
  readonly point = input.required<Point>();

  private readonly store: Store = inject(Store);
  private readonly vm = this.store.selectSignal(previousCatchesViewModel);

  readonly previousCatches = computed(() => this.vm().get(this.point().id));
  readonly popoverID = computed(() => `previous-catches-${this.point().id}`);

  readonly label = computed(() => {
    const previous = this.previousCatches();
    if (!previous) return null;

    const { count, competitions } = previous;
    const year = competitions[0].competition.yearID;
    return `Caught ${count} ${count === 1 ? 'time' : 'times'} previously in ${year}`;
  });
}
