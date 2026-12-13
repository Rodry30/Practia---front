import { Component } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  template: `<section class="page-skeleton" role="status" aria-live="polite" aria-label="Cargando contenido"><span class="sr-only">Estamos preparando tu espacio…</span><div class="skeleton skeleton-label"></div><div class="skeleton skeleton-title"></div><div class="skeleton skeleton-copy"></div><div class="skeleton skeleton-banner"></div><div class="cards">@for (item of [1,2,3,4]; track item) {<div class="skeleton skeleton-card"></div>}</div></section>`,
})
export class SkeletonComponent {}
