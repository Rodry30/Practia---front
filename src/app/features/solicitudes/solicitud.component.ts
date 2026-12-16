import { ReferenciaTramiteComponent } from '../../shared/components/referencia-tramite.component';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { IconComponent } from '../../shared/components/icon.component';
import { SkeletonComponent } from '../../shared/components/skeleton.component';
import { RequisitosService, Requisito } from '../requisitos/requisitos.service';
import { SolicitudesService, PoliticaPresentacion, SolicitudRecibida, DocumentoRecibido } from './solicitudes.service';
@Component({selector:'app-solicitud',imports:[ReferenciaTramiteComponent,FormsModule,RouterLink,DatePipe,DecimalPipe,IconComponent,SkeletonComponent],styleUrl:'./solicitud.component.css',template:`
<div class="page-heading"><div><p class="eyebrow">EXPEDIENTES Y CONSTANCIAS</p><h1>{{recibo()?'Solicitud recibida':'Presentar solicitud'}}<span class="blue-text">.</span></h1><p class="muted">{{recibo()?'Conserva el número de recepción de tu trámite.':'Prepara los requisitos vigentes y envía tu expediente a revisión.'}}</p></div><a class="secondary button" routerLink="/requisitos"><app-icon name="book" />Ver requisitos</a></div>
@if(cargando()){<app-skeleton />}
@if(error()){<div class="alert error-alert" role="alert"><app-icon name="alert" /><span>{{error()}}</span></div>}
@if(!cargando() && !politica() && !recibo()){<button class="secondary" (click)="abrir()">Reintentar consulta</button>}
@if(recibo(); as r){
 <section class="receipt" aria-labelledby="recibo-title"><span class="badge">{{estadoRecibo(r.estado)}}</span><h2 id="recibo-title">{{r.numero}}</h2><app-referencia-tramite [expedienteId]="r.id" [soloNombre]="true" /><p>{{r.estado==='PRESENTADO'?'Practia registró tu solicitud. Secretaría debe revisar los documentos antes de continuar el trámite.':r.estado==='CONSTANCIA_EMITIDA'?'Secretaría registró la emisión de tu constancia.':r.estado==='DERIVADO_COMISION'?'Tu expediente fue derivado a la Comisión de Prácticas de tu Escuela.':'Secretaría registró el resultado de la revisión administrativa de tu solicitud.'}}</p><dl><div><dt>Asunto</dt><dd>{{r.asunto}}</dd></div><div><dt>Fecha de recepción</dt><dd>{{r.presentadoEn|date:'dd/MM/yyyy HH:mm'}}</dd></div><div><dt>Número interno de trámite</dt><dd>{{r.numero}}</dd></div></dl><p class="muted">Este cargo acredita la recepción en el sistema; la constancia se emite al finalizar el proceso.</p></section>
 <section class="attachments"><h2>Documentos recibidos</h2>@for(doc of r.documentos;track doc.id){<div class="received-file"><span><strong>{{nombreTipo(doc.tipo)}}</strong><small>{{doc.nombre}} · {{doc.tamanio/1024|number:'1.0-1'}} KB</small></span><button class="secondary" [disabled]="descargando()!==null" (click)="descargar(r.id,doc)"><app-icon name="arrow" />{{descargando()===doc.id?'Descargando…':'Descargar'}}</button></div>}</section>
 <div class="actions"><a class="button secondary" [routerLink]="['/mis-solicitudes',r.id]">Ver estado y observaciones</a>@if(r.estado==='CONSTANCIA_EMITIDA'){<a class="button" [routerLink]="['/constancias',r.id]">Ver y descargar constancia</a>}<a class="secondary button" routerLink="/inicio">Volver al inicio</a></div>
} @else if(politica(); as p){
 @if(!p.confirmadoInstitucionalmente){<div class="info-note"><app-icon name="info" /><p>Lista confirmada para el prototipo por el responsable del proyecto. Su validación institucional está pendiente.</p></div>}
 <form (ngSubmit)="enviar()" novalidate [attr.aria-busy]="enviando()">
 <fieldset [disabled]="enviando() || envioIncierto()"><legend>1. Datos de la solicitud</legend><label for="asunto">Asunto</label><input id="asunto" name="asunto" [(ngModel)]="asunto" maxlength="160" required aria-describedby="asunto-help" /><small id="asunto-help">El titular y la Escuela se obtienen de tu sesión.</small></fieldset>
 <fieldset [disabled]="enviando() || envioIncierto()"><legend>2. Adjunta tu expediente completo</legend><p class="muted">Todos los documentos son obligatorios. Solo PDF, hasta 10 MB por archivo y 50 MB en total.</p>
 @for(tipo of p.tiposRequeridos;track tipo){<div class="upload-row"><label [for]="'archivo-'+tipo"><span class="badge">{{tipo}}</span><strong>{{nombreTipo(tipo)}}</strong><span class="required">Obligatorio</span></label><input [id]="'archivo-'+tipo" type="file" accept=".pdf,application/pdf" (change)="seleccionar(tipo,$event)" [attr.aria-describedby]="'estado-'+tipo" /><small [id]="'estado-'+tipo">{{archivos()[tipo]?archivos()[tipo].name+' · '+(archivos()[tipo].size/1024).toFixed(1)+' KB':'Sin archivo seleccionado'}}</small></div>}
 </fieldset>
 <fieldset [disabled]="enviando() || envioIncierto()"><legend>3. Confirma el envío</legend><label class="declaration"><input type="checkbox" name="declaracion" [(ngModel)]="declaracion" /><span>Confirmo que estos documentos corresponden a mi solicitud y que los revisé antes de enviarlos.</span></label><p class="muted">El envío registra la solicitud como Presentado. Secretaría verificará su contenido; no se aprueba ni emite una constancia automáticamente.</p></fieldset>
 @if(envioIncierto()){<div class="info-note" role="status"><app-icon name="info" /><p>No pudimos confirmar la respuesta. Conservamos los datos para reintentar el mismo envío sin crear un duplicado. Mantén esta página abierta.</p></div>}
 <div class="actions"><span class="muted">{{seleccionados()}} de {{p.tiposRequeridos.length}} documentos seleccionados</span><button type="submit" [disabled]="enviando()"><app-icon name="upload" />{{enviando()?'Enviando expediente…':envioIncierto()?'Reintentar el mismo envío':'Presentar solicitud'}}</button></div>
 </form>
}`})
export class SolicitudComponent {
 private readonly api=inject(SolicitudesService);private readonly requisitos=inject(RequisitosService);private readonly route=inject(ActivatedRoute);private readonly router=inject(Router);
 readonly cargando=signal(true);readonly enviando=signal(false);readonly envioIncierto=signal(false);readonly error=signal('');readonly politica=signal<PoliticaPresentacion|null>(null);readonly recibo=signal<SolicitudRecibida|null>(null);readonly archivos=signal<Record<string,File>>({});readonly items=signal<Requisito[]>([]);readonly descargando=signal<string|null>(null);
 asunto='Solicitud de constancia de prácticas preprofesionales';declaracion=false;private clave=crypto.randomUUID();
 constructor(){this.route.paramMap.pipe(takeUntilDestroyed()).subscribe(()=>this.abrir());}
 abrir(){this.error.set('');this.cargando.set(true);const id=this.route.snapshot.paramMap.get('id');
  if(id){this.api.recibo(id).subscribe({next:r=>{this.recibo.set(r);this.cargando.set(false);this.requisitos.consultar().subscribe({next:c=>this.items.set(c.requisitos),error:()=>{}});},error:e=>{this.cargando.set(false);this.error.set(this.mensaje(e));}});return;}
  this.recibo.set(null);this.politica.set(null);this.archivos.set({});this.declaracion=false;this.envioIncierto.set(false);this.clave=crypto.randomUUID();
  forkJoin({p:this.api.politica(),c:this.requisitos.consultar()}).subscribe({next:({p,c})=>{if(p.tiposRequeridos.some(tipo=>!c.requisitos.some(r=>r.codigo===tipo))){this.error.set('La lista de presentación no coincide con el catálogo. Comunícate con Secretaría.');}else{this.politica.set(p);this.items.set(c.requisitos);}this.cargando.set(false);},error:e=>{this.cargando.set(false);this.error.set(this.mensaje(e));}});
 }
 estadoRecibo(estado:string){return ({CONSTANCIA_EMITIDA:'CONSTANCIA EMITIDA',PRESENTADO:'PRESENTADO · PENDIENTE DE REVISIÓN',DERIVADO_COMISION:'DERIVADO A LA COMISIÓN',REQUISITOS_CONFORMES:'REQUISITOS CONFORMES',RECHAZADO:'SOLICITUD RECHAZADA'} as Record<string,string>)[estado]||estado;}
 nombreTipo(tipo:string){return this.items().find(x=>x.codigo===tipo)?.nombre||tipo;}
 seleccionados(){return Object.keys(this.archivos()).length;}
 seleccionar(tipo:string,event:Event){const input=event.target as HTMLInputElement;const file=input.files?.[0];const next={...this.archivos()};delete next[tipo];this.error.set('');if(file){if(!file.name.toLowerCase().endsWith('.pdf')||file.size===0||file.size>10*1024*1024){input.value='';this.error.set('Selecciona un PDF con contenido y de hasta 10 MB.');}else next[tipo]=file;}this.archivos.set(next);}
 enviar(){if(this.enviando()||!this.politica())return;this.error.set('');const p=this.politica()!;
  if(!this.asunto.trim()||!this.declaracion||p.tiposRequeridos.some(t=>!this.archivos()[t])){this.error.set('Completa el asunto, adjunta los requisitos vigentes y confirma la declaración.');return;}
  const files=p.tiposRequeridos.map(t=>this.archivos()[t]);if(files.reduce((s,f)=>s+f.size,0)>50*1024*1024){this.error.set('Los documentos suman más de 50 MB. Reduce su tamaño antes de enviarlos.');return;}
  this.enviando.set(true);this.api.presentar({claveEnvio:this.clave,asunto:this.asunto.trim(),declaracion:this.declaracion,politicaVersion:p.version,tipos:p.tiposRequeridos},files).subscribe({next:r=>{this.enviando.set(false);this.envioIncierto.set(false);this.recibo.set(r);this.archivos.set({});void this.router.navigate(['/solicitudes',r.id]);},error:(e:HttpErrorResponse)=>{this.enviando.set(false);this.envioIncierto.set(e.status===0||e.status>=500||e.error?.codigo==='CLAVE_REUTILIZADA');this.error.set(this.mensaje(e));}});
 }
 descargar(id:string,doc:DocumentoRecibido){this.error.set('');this.descargando.set(doc.id);this.api.descargar(id,doc.id).subscribe({next:blob=>{const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=doc.nombre;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);this.descargando.set(null);},error:()=>{this.descargando.set(null);this.error.set('No pudimos descargar el documento. Reintenta en unos momentos.');}});}
 private mensaje(e:HttpErrorResponse){if(e.status===401)return 'Tu sesión terminó. Vuelve a iniciar sesión.';if(e.status===413)return 'Máximo 10 MB por archivo y 50 MB de documentos por envío.';return e.error?.mensaje||'No pudimos completar la operación. Comprueba tu conexión y reintenta.';}
}
