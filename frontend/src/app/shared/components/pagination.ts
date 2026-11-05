import { Component, computed, input, model } from '@angular/core';

@Component({
  selector: 'app-pagination',
  template: `
    @if (total() > 0) {
      <div class="pagination">
        <span>{{ debut() }}–{{ fin() }} sur {{ total() }} résultat(s)</span>
        @if (nbPages() > 1) {
          <div class="pages">
            <button type="button" class="btn btn-secondaire btn-sm" [disabled]="page() <= 1" (click)="page.set(page() - 1)">Précédent</button>
            <span>Page {{ page() }} / {{ nbPages() }}</span>
            <button type="button" class="btn btn-secondaire btn-sm" [disabled]="page() >= nbPages()" (click)="page.set(page() + 1)">Suivant</button>
          </div>
        }
      </div>
    }
  `,
})
export class PaginationComponent {
  readonly total = input.required<number>();
  readonly taille = input(10);
  readonly page = model(1);

  protected readonly nbPages = computed(() => Math.max(1, Math.ceil(this.total() / this.taille())));
  protected readonly debut = computed(() => (this.page() - 1) * this.taille() + 1);
  protected readonly fin = computed(() => Math.min(this.page() * this.taille(), this.total()));
}
