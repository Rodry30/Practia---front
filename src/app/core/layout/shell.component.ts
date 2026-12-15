import { Component, inject, signal, ElementRef, viewChild } from '@angular/core';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NotificacionesService } from '../../features/notificaciones/notificaciones.service';
import { AuthService } from '../auth/auth.service';
import { IconComponent } from '../../shared/components/icon.component';
import { navigationLinks } from './role-navigation';
import { SkeletonComponent } from '../../shared/components/skeleton.component';

@Component({selector:'app-shell',imports:[RouterLink,RouterLinkActive,RouterOutlet,IconComponent,SkeletonComponent],template:`
<a class="skip-link" href="#main-content">Saltar al contenido</a>
<div class="app-shell">
<aside>
  <div class="sidebar-top"><a class="brand" routerLink="/inicio"><span class="brand-mark"><app-icon name="practia" /></span>practia<span class="brand-dot">.</span></a><button class="icon-button mobile-menu" (click)="menuOpen.set(!menuOpen())" [attr.aria-expanded]="menuOpen()" aria-controls="main-nav" aria-label="Abrir o cerrar navegación"><app-icon [name]="menuOpen() ? 'close' : 'menu'" /></button></div>
  <p class="eyebrow nav-label">MI ESPACIO</p>
  <nav id="main-nav" aria-label="Navegación principal" [class.is-open]="menuOpen()">@for(item of items; track item.path){<a [routerLink]="item.path" routerLinkActive="active" ariaCurrentWhenActive="page" (click)="menuOpen.set(false)"><app-icon [name]="item.icon" /><span>{{item.label}}</span>@if(item.path==='/notificaciones' && (avisos.noLeidas()??0)>0){<span class="badge" aria-label="Notificaciones no leídas">{{avisos.noLeidas()}}</span>}<span class="nav-active-dot" aria-hidden="true"></span></a>}</nav>
  <div class="sidebar-bottom"><div class="sidebar-note"><app-icon name="book" /><strong>Un paso a la vez.</strong><p>Cada etapa te acerca a tu futuro profesional.</p></div><button class="secondary logout" (click)="auth.logout()"><app-icon name="logout" />Cerrar sesión</button><small>Practia · Portal académico</small></div>
</aside>
<div class="workspace"><header><span class="header-context">Prácticas preprofesionales <span class="header-divider">/</span> <strong>Mi espacio</strong></span>@if(!auth.session()?.cambiarPassword){<a class="icon-button" routerLink="/notificaciones" [attr.aria-label]="'Notificaciones'+(avisos.noLeidas()===null?'':': '+avisos.noLeidas()+' no leídas')" style="display:flex;align-items:center;gap:6px;text-decoration:none"><app-icon name="bell" />@if((avisos.noLeidas()??0)>0){<span class="badge">{{avisos.noLeidas()}}</span>}</a>}<div class="user-profile"><span class="avatar">{{initials()}}</span><span><strong>{{auth.session()?.nombre}}</strong><small>{{auth.session()?.rol}}</small></span></div></header>
@if(auth.modoAdministrador()){<div class="info-note" role="status"><p><strong>Modo Administrador.</strong> Operando como {{auth.session()?.nombre}} · {{auth.session()?.rol}}. Las intervenciones quedan auditadas.</p><button class="secondary" (click)="auth.volverAdministrador()">Volver al Administrador</button></div>}
<main id="main-content" #mainContent tabindex="-1" [attr.aria-busy]="navigating()">
@if(navigationError()){<div class="alert error-alert" role="alert"><app-icon name="alert" /><span>No pudimos abrir esa sección. Comprueba tu conexión y vuelve a seleccionarla en el menú.</span></div>}
@if(navigating()){<app-skeleton />}
<div [hidden]="navigating()"><router-outlet /></div>
</main><footer class="workspace-footer"><span>Tu proceso, más claro. Tu futuro, más cerca.</span><span>Practia · Prototipo académico</span></footer></div></div>`})
export class ShellComponent {
  readonly auth=inject(AuthService);
  readonly avisos=inject(NotificacionesService);
  readonly menuOpen=signal(false);
  readonly navigating=signal(false);
  readonly navigationError=signal(false);
  private readonly mainContent=viewChild<ElementRef<HTMLElement>>('mainContent');
  get items() { return navigationLinks(this.auth.session()?.rol, !!this.auth.session()?.cambiarPassword); }
  constructor(){
    inject(Router).events.pipe(takeUntilDestroyed()).subscribe(event=>{
      if(event instanceof NavigationStart){this.navigationError.set(false);this.navigating.set(true);}
      if(event instanceof NavigationEnd || event instanceof NavigationCancel || event instanceof NavigationError){
        this.navigating.set(false);
        if(event instanceof NavigationError) this.navigationError.set(true);
        if(event instanceof NavigationEnd){this.menuOpen.set(false);this.mainContent()?.nativeElement.focus();}
      }
    });
  }
  initials():string{return this.auth.session()?.nombre.trim().split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase() || 'P';}
}
