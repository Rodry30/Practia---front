import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
@Component({selector:'app-pendiente',imports:[RouterLink],template:`<p class="eyebrow">MÓDULO DE PRACTIA</p><h1>{{title}}</h1><section class="empty-state"><span>◌</span><h2>Este módulo está preparado para su desarrollo.</h2><p>{{description}}</p><a class="text-link" routerLink="/inicio">Volver al inicio →</a></section>`})
export class PendienteComponent {private readonly data=inject(ActivatedRoute).snapshot.data;readonly title=this.data['title'] as string;readonly description=this.data['description'] as string;}
