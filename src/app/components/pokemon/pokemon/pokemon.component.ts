import { Component, input } from '@angular/core';
import { Pokemon } from 'models/pokemon.model';
import { LazyBackgroundDirective } from 'src/app/directives/lazy-background.directive';

@Component({
    selector: 'sp-pokemon',
    templateUrl: './pokemon.component.html',
    styleUrl: './pokemon.component.sass',
    imports: [LazyBackgroundDirective]
})
export class PokemonComponent {
  readonly pokemon = input.required<Pokemon>();
}
