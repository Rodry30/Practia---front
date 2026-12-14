import { Component, inject, signal, ElementRef, viewChild } from '@angular/core';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../auth/auth.service';
import { IconComponent, IconName } from '../../shared/components/icon.component';
import { SkeletonComponent } from '../../shared/components/skeleton.component';

@Component({selector:'app-shell',imports:[RouterLink,RouterLinkActive,RouterOutlet,IconComponent,SkeletonComponent],template:`
<a class="skip-link" href="#main-content">Saltar al contenido</a>
<div class="app-shell">
<aside>
  <div class="sidebar-top"><a class="brand" routerLink="/inicio"><span class="brand-mark"><app-icon name="practia" /></span>practia<span class="brand-dot">.</span></a><button class="icon-button mobile-menu" (click)="menuOpen.set(!menuOpen())" [attr.aria-expanded]="menuOpen()" aria-controls="main-nav" aria-label="Abrir o cerrar navegación"><app-icon [name]="menuOpen() ? 'close' : 'menu'" /></button></div>
  <p class="eyebrow nav-label">MI ESPACIO</p>
  <nav id="main-nav" aria-label="Navegación principal" [class.is-open]="menuOpen()">@for(item of items; track item.path){<a [routerLink]="item.path" routerLinkActive="active" ariaCurrentWhenActive="page" (click)="menuOpen.set(false)"><app-icon [name]="item.icon" /><span>{{item.label}}</span><span class="nav-active-dot" aria-hidden="true"></span></a>}</nav>
  <div class="sidebar-bottom"><div class="sidebar-note"><app-icon name="book" /><strong>Un paso a la vez.</strong><p>Cada etapa te acerca a tu futuro profesional.</p></div><button class="secondary logout" (click)="auth.logout()"><app-icon name="logout" />Cerrar sesión</button><small>Practia · Portal académico</small></div>
</aside>
<div class="workspace"><header><span class="header-context">Prácticas preprofesionales <span class="header-divider">/</span> <strong>Mi espacio</strong></span><div class="user-profile"><span class="avatar">{{initials()}}</span><span><strong>{{auth.session()?.nombre}}</strong><small>{{auth.session()?.rol}}</small></span></div></header>
@if(auth.modoAdministrador()){<div class="info-note" role="status"><p><strong>Modo Administrador.</strong> Operando como {{auth.session()?.nombre}} · {{auth.session()?.rol}}. Las intervenciones quedan auditadas.</p><button class="secondary" (click)="auth.volverAdministrador()">Volver al Administrador</button></div>}
<main id="main-content" #mainContent tabindex="-1" [attr.aria-busy]="navigating()">
@if(navigationError()){<div class="alert error-alert" role="alert"><app-icon name="alert" /><span>No pudimos abrir esa sección. Comprueba tu conexión y vuelve a seleccionarla en el menú.</span></div>}
@if(navigating()){<app-skeleton />}
<div [hidden]="navigating()"><router-outlet /></div>
</main><footer class="workspace-footer"><span>Tu proceso, más claro. Tu futuro, más cerca.</span><span>Practia · Prototipo académico</span></footer></div></div>`})
export class ShellComponent {
  readonly auth=inject(AuthService);
  readonly menuOpen=signal(false);
  readonly navigating=signal(false);
  readonly navigationError=signal(false);
  private readonly mainContent=viewChild<ElementRef<HTMLElement>>('mainContent');
  get items(): {path:string;label:string;icon:IconName}[] {return this.auth.session()?.cambiarPassword?[{path:'/cambiar-clave',label:'Cambiar contraseña',icon:'lock'}]:this.auth.session()?.rol==='ADMINISTRADOR'?[{path:'/admin/operar',label:'Operar en todos los casos',icon:'review'},{path:'/admin/usuarios',label:'Gestionar usuarios',icon:'folder'},{path:'/cambiar-clave',label:'Cambiar contraseña',icon:'lock'}]:[
    {path:'/inicio',label:'Inicio',icon:'home'},
    ...(this.auth.session()?.rol==='ESTUDIANTE'?[{path:'/requisitos',label:'Requisitos y formatos',icon:'book' as IconName},{path:'/solicitudes/nueva',label:'Presentar solicitud',icon:'upload' as IconName}]:[]), {path:this.auth.session()?.rol==='SECRETARIA'?'/secretaria/expedientes':this.auth.session()?.rol==='COMISION'?'/comision/expedientes':this.auth.session()?.rol==='ESTUDIANTE'?'/mis-solicitudes':this.auth.session()?.rol==='DOCENTE'?'/docente/informes':'/expedientes',label:this.auth.session()?.rol==='DOCENTE'?'Informes recibidos':'Expedientes',icon:'folder'},
    ...(this.auth.session()?.rol==='SECRETARIA'?[{path:'/secretaria/observaciones',label:'Comunicar observaciones',icon:'bell' as IconName}]:this.auth.session()?.rol==='ESTUDIANTE'?[{path:'/mis-observaciones',label:'Mis observaciones',icon:'bell' as IconName}]:[]),
    ...(['SECRETARIA','COMISION'].includes(this.auth.session()?.rol||'')?[{path:this.auth.session()?.rol==='COMISION'?'/comision/subsanaciones':'/secretaria/subsanaciones',label:'Correcciones pendientes',icon:'folder' as IconName}]:[]),
    ...(['SECRETARIA','COMISION'].includes(this.auth.session()?.rol||'')?[{path:this.auth.session()?.rol==='COMISION'?'/comision/validaciones':'/secretaria/validaciones',label:this.auth.session()?.rol==='COMISION'?'Validar informes':'Informes validados',icon:'review' as IconName}]:[]),
    {path:this.auth.session()?.rol==='SECRETARIA'?'/secretaria/constancias':'/constancias',label:'Constancias',icon:'certificate'}, {path:this.auth.session()?.rol==='DOCENTE'?'/docente/informes':'/evaluaciones',label:'Evaluaciones',icon:'review'},
    ...(['ESTUDIANTE','DOCENTE'].includes(this.auth.session()?.rol||'')?[{path:'/chat',label:'Conversaciones',icon:'chat' as IconName}]:[]), ...(this.auth.session()?.rol==='DOCENTE'?[{path:'/revision-ia',label:'Asistente de revisión',icon:'spark' as IconName}]:[]),
    {path:'/notificaciones',label:'Notificaciones',icon:'bell'}
    ,{path:'/cambiar-clave',label:'Cambiar contraseña',icon:'lock'}
  ];}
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
