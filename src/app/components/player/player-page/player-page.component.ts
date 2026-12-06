import { Component, Signal, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { LazyBackgroundDirective } from 'src/app/directives/lazy-background.directive';
import { PlayerPageViewModel, playerPageViewModel } from 'store/view-models/player-page.view-model';
import { DateRangeComponent } from "../../_shared/date-range/date-range.component";
import { formatDateTime } from "../../../helpers/dates.helper";

@Component({
    templateUrl: './player-page.component.html',
    styleUrl: './player-page.component.sass',
    imports: [DateRangeComponent, LazyBackgroundDirective]
})
export class PlayerPageComponent {
  private readonly store:Store = inject(Store);

  vm:Signal<PlayerPageViewModel> = this.store.selectSignal(playerPageViewModel);

  dateFormatted = (date:Date):string|null =>
    formatDateTime(date)


}
