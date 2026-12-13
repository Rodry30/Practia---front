import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IconComponent, IconName } from './icon.component';
@Component({selector:'app-pendiente',imports:[RouterLink,IconComponent],template:`
<p class="eyebrow">TU ESPACIO DE TRABAJO</p><h1>{{title}}</h1><p class="muted">Todo tiene su momento. Estamos preparando el siguiente paso.</p>
<section class="empty-state"><div class="empty-illustration"><span class="empty-orbit" aria-hidden="true"></span><app-icon [name]="icon" /></div><span class="badge"><app-icon name="clock" /> Próximamente</span><h2>Un nuevo espacio<br>para seguir avanzando.</h2><p>{{description}}</p><div class="empty-detail"><app-icon name="info" /><span>Esta sección está en desarrollo. Cuando esté disponible, podrás gestionar aquí esta etapa de tus prácticas.</span></div><a class="button" routerLink="/inicio">Volver a mi inicio <app-icon name="arrow" /></a></section>`})
export class PendienteComponent {
 private readonly route=inject(ActivatedRoute);
 private readonly data=this.route.snapshot.data;
 readonly title=this.data['title'] as string;
 readonly description=this.data['description'] as string;
 readonly icon:IconName=({'expedientes':'folder','constancias':'certificate','evaluaciones':'review','chat':'chat','revision-ia':'spark','notificaciones':'bell'} as Record<string,IconName>)[this.route.snapshot.routeConfig?.path ?? ''] ?? 'folder';
}
