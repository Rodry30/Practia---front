import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { workspaceLinks } from '../../core/layout/role-navigation';
import { AuthService } from '../../core/auth/auth.service';
import { IconComponent, IconName } from '../../shared/components/icon.component';
@Component({selector:'app-inicio',imports:[RouterLink,IconComponent],template:`
<div class="page-heading"><div><p class="eyebrow">TU PORTAL DE PRÁCTICAS</p><h1>Hola, {{firstName()}}<span class="blue-text">.</span></h1><p class="muted">Cada paso cuenta. Tu próximo avance empieza aquí.</p></div><span class="badge"><span class="status-dot"></span> Sesión activa · {{auth.session()?.rol}}</span></div>
<section class="banner"><div class="banner-copy"><span class="badge">UN CAMINO, MUCHAS POSIBILIDADES</span><h2>Del primer paso<br>al siguiente logro.</h2><p>Organiza tu expediente, acompaña la revisión de tu informe y conoce cada etapa de tus prácticas.</p><a class="button" [routerLink]="primaryAction.path">{{primaryAction.label}} <app-icon name="arrow" /></a></div><div class="process-visual" aria-label="Etapas: expediente, revisión y constancia"><span class="decor decor-cyan" aria-hidden="true"></span><span class="decor decor-pink" aria-hidden="true"></span><div class="process-card"><div class="process-card-heading"><span class="icon-tile"><app-icon name="practia" /></span><div><strong>Tu ruta profesional</strong><small>Un espacio para avanzar</small></div></div>@for(step of steps; track step.title; let i=$index){<div class="process-step"><span class="step-number">0{{i+1}}</span><span><strong>{{step.title}}</strong><small>{{step.description}}</small></span><app-icon [name]="step.icon" /></div>}</div></div></section>
<div class="section-heading"><div><p class="eyebrow">TODO EN UN SOLO LUGAR</p><h2>Tu espacio de trabajo</h2></div><span class="muted section-caption">Elige por dónde continuar</span></div>
<div class="cards">@for(card of cards; track card.path){<a [routerLink]="card.path"><div class="card-top"><span class="icon-tile"><app-icon [name]="card.icon" /></span><app-icon class="card-arrow" name="arrow" /></div><h3>{{card.label}}</h3><p>{{card.description}}</p><span class="card-link">Explorar sección <app-icon name="chevron" /></span></a>}</div>
<div class="info-note"><app-icon name="info" /><p>Selecciona una opción para continuar con las tareas de tu rol.</p></div>`})
export class InicioComponent {
 readonly auth=inject(AuthService);
 firstName():string{return this.auth.session()?.nombre.trim().split(/\s+/)[0] || 'bienvenido';}
 readonly steps: {title:string;description:string;icon:IconName}[]=[{title:'Presenta tu expediente',description:'Solicitud y requisitos',icon:'folder'},{title:'Revisa tu informe',description:'Observaciones y acompañamiento',icon:'review'},{title:'Obtén tu constancia',description:'El reconocimiento de tu esfuerzo',icon:'certificate'}];
 get cards() { return workspaceLinks(this.auth.session()?.rol, !!this.auth.session()?.cambiarPassword); }
 get primaryAction() { return this.cards[0] || {path:'/inicio',label:'Volver al inicio'}; }
}
