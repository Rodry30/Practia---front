import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { RevisionInformeComponent } from './revision-informe.component';
@Component({selector:'app-revisar-informe-page',imports:[RevisionInformeComponent,RouterLink],template:`<div class="page-heading"><div><p class="eyebrow">DOCENTE CALIFICADOR</p><h1>Revisar informe<span class="blue-text">.</span></h1></div><a class="button secondary" routerLink="/docente/informes">Volver a informes</a></div><p><a class="button secondary" routerLink="/chat">Abrir conversaciones de mis informes</a></p><app-revision-informe [referencia]="id" />`})
export class RevisarInformePageComponent {readonly id=inject(ActivatedRoute).snapshot.paramMap.get('id')||'';}
