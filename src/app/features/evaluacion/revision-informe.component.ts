import { VersionesInformeComponent } from '../subsanacion/versiones-informe.component';
import { FormalizarObservacionesComponent } from './formalizar-observaciones.component';
import { Component, Input, OnChanges, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { RevisionesService, DetalleRevisionInforme, estadoInforme } from './revisiones.service';
import { EnviosService } from '../comision/envios.service';
@Component({selector:'app-revision-informe',imports:[VersionesInformeComponent,FormalizarObservacionesComponent,DatePipe,DecimalPipe,FormsModule],styleUrl:'../secretaria/secretaria.css',template:`
<section class="review-panel"><h2>Revisión del informe</h2>
@if(error()){<div class="alert error-alert" role="alert">{{error()}}</div>}
@if(cargando()){<p role="status">Consultando revisión…</p>}@else if(detalle();as d){
<span class="badge">{{estado(d.informe.estado)}}</span><h3>Versión entregada al docente · Versión {{d.informe.numeroVersion}}</h3><p>{{d.informe.nombre}}</p>
@if(!comision){<button type="button" class="secondary" (click)="descargarOriginal()" [disabled]="descargando()">Descargar informe recibido</button>}
@if(d.revision;as r){<h3>Observaciones registradas</h3><p style="white-space:pre-wrap;overflow-wrap:anywhere">{{r.observaciones}}</p><p>Registradas el {{r.creadaEn|date:'dd/MM/yyyy HH:mm'}}. {{['OBSERVACIONES_FORMALIZADAS','OBSERVACIONES_COMUNICADAS','SUBSANACION_PRESENTADA','SUBSANACION_EN_COMISION'].includes(d.informe.estado)?'Formalizadas por la Comisión.':'Pendientes de formalización por la Comisión.'}}</p><p><strong>{{r.nombre}}</strong> · {{r.tamanio/1024|number:'1.0-1'}} KB</p><button type="button" class="secondary" (click)="descargarRevision()" [disabled]="descargando()">Descargar PDF de observaciones firmadas</button>@if(comision){<app-formalizar-observaciones [expedienteId]="referencia" [revisionId]="r.id" [versionId]="r.versionId" [estadoInforme]="d.informe.estado" (formalizada)="marcarFormalizada()" />}
}@else if(comision){<p>El docente todavía no ha registrado observaciones con su PDF firmado.</p>
}@else if(d.informe.estado==='PENDIENTE_REVISION'){
<p>Revisa el informe original y registra las observaciones. Adjunta un PDF con las observaciones y las firmas correspondientes; se conservará aparte del original.</p>
<form (ngSubmit)="guardar()"><div><label for="observaciones-docente">Resumen de observaciones</label><textarea id="observaciones-docente" name="observaciones" [(ngModel)]="observaciones" maxlength="5000" rows="6" required [disabled]="guardando()||incierto()" style="display:block;width:100%;box-sizing:border-box;margin:8px 0 16px;padding:12px;border:1px solid #cbd5e1;border-radius:12px;font:inherit"></textarea></div>
<div><label for="pdf-observaciones">PDF con observaciones firmadas</label><input id="pdf-observaciones" type="file" accept=".pdf,application/pdf" (change)="seleccionar($event)" [disabled]="guardando()||incierto()" aria-describedby="pdf-ayuda" /><p id="pdf-ayuda" class="muted">PDF, máximo 10 MB. {{archivo()?.name||'Sin archivo seleccionado.'}}</p></div>
<label style="display:flex;gap:10px;align-items:flex-start;margin:16px 0"><input type="checkbox" name="firmaDeclarada" [(ngModel)]="firmaDeclarada" [disabled]="guardando()||incierto()" required /><span>Confirmo que el PDF adjunto contiene las observaciones firmadas.</span></label>
@if(incierto()){<p role="status">No se confirmó la respuesta. Reintenta con los mismos datos o actualiza para comprobar si quedó registrada.</p>}
<button type="submit" [disabled]="guardando()||!archivo()||!observaciones.trim()||!firmaDeclarada">{{guardando()?'Registrando revisión…':incierto()?'Reintentar la misma revisión':'Registrar observaciones'}}</button></form>
}@else{<p>El informe no está pendiente de revisión en esta etapa.</p>}
}
<button type="button" class="secondary" (click)="cargar()" [disabled]="guardando()||cargando()">Actualizar revisión</button></section>@if(detalle();as d){<app-versiones-informe [expedienteId]="d.informe.expedienteId" [ambito]="comision?'comision':'docente'" />}
`}) export class RevisionInformeComponent implements OnChanges {
 @Input({required:true}) referencia='';@Input() comision=false;
 private readonly api=inject(RevisionesService);private readonly envios=inject(EnviosService);private clave=crypto.randomUUID();
 readonly detalle=signal<DetalleRevisionInforme|null>(null);readonly archivo=signal<File|null>(null);readonly cargando=signal(false);readonly guardando=signal(false);readonly incierto=signal(false);readonly error=signal('');readonly descargando=signal(false);readonly estado=estadoInforme;
 observaciones='';firmaDeclarada=false;
 ngOnChanges(){this.cargar();}
 cargar(){if(this.guardando())return;this.cargando.set(true);this.error.set('');this.detalle.set(null);this.archivo.set(null);this.observaciones='';this.firmaDeclarada=false;this.incierto.set(false);this.clave=crypto.randomUUID();this.api.consultar(this.referencia,this.comision).subscribe({next:d=>{this.detalle.set(d);this.cargando.set(false);},error:e=>{this.cargando.set(false);this.error.set(this.mensaje(e));}});}
 seleccionar(event:Event){const input=event.target as HTMLInputElement,f=input.files?.[0]||null;this.error.set('');if(f&&(!f.name.toLowerCase().endsWith('.pdf')||f.size===0||f.size>10*1024*1024)){this.archivo.set(null);input.value='';this.error.set('Adjunta un PDF con contenido, de hasta 10 MB.');return;}this.archivo.set(f);}
 guardar(){const d=this.detalle(),f=this.archivo();if(!d||!f||this.guardando()||!this.firmaDeclarada||!this.observaciones.trim())return;this.guardando.set(true);this.error.set('');this.api.registrar(this.referencia,{revisionId:this.clave,versionId:d.informe.versionId,observaciones:this.observaciones.trim(),firmaDeclarada:this.firmaDeclarada},f).subscribe({next:r=>{this.detalle.set({...d,informe:{...d.informe,estado:'OBSERVADO_DOCENTE'},revision:r.revision});this.archivo.set(null);this.guardando.set(false);this.incierto.set(false);},error:(e:HttpErrorResponse)=>{this.guardando.set(false);this.incierto.set(e.status===0||e.status>=500);this.error.set(this.mensaje(e));}});}
 marcarFormalizada(){const d=this.detalle();if(d)this.detalle.set({...d,informe:{...d.informe,estado:'OBSERVACIONES_FORMALIZADAS'}});}
 descargarOriginal(){const d=this.detalle();if(!d||this.descargando())return;this.descargando.set(true);this.error.set('');this.envios.descargar(d.informe.informeId).subscribe({next:b=>this.entregar(b,d.informe.nombre),error:e=>this.falloDescarga(e)});}
 descargarRevision(){const r=this.detalle()?.revision;if(!r||this.descargando())return;this.descargando.set(true);this.error.set('');this.api.descargar(this.referencia,this.comision).subscribe({next:b=>this.entregar(b,r.nombre),error:e=>this.falloDescarga(e)});}
 private entregar(b:Blob,nombre:string){const url=URL.createObjectURL(b),link=document.createElement('a');link.href=url;link.download=nombre;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);this.descargando.set(false);}
 private falloDescarga(e:HttpErrorResponse){this.descargando.set(false);this.error.set(this.mensaje(e));}
 private mensaje(e:HttpErrorResponse){return e.error?.mensaje||(e.status===401?'Tu sesión terminó. Vuelve a ingresar.':'No pudimos completar la operación. Comprueba tu conexión y reintenta.');}
}
