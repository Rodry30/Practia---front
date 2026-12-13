import { Component, Input, Output, EventEmitter, OnChanges, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { FormalizacionesService, FormalizacionObservaciones } from './formalizaciones.service';
@Component({selector:'app-formalizar-observaciones',imports:[DatePipe,FormsModule],styleUrl:'../secretaria/secretaria.css',template:`
<section aria-labelledby="formalizacion-title"><h3 id="formalizacion-title">Formalización por la Comisión</h3>
@if(error()){<div class="alert error-alert" role="alert">{{error()}}</div>}
@if(cargando()){<p role="status">Consultando formalización…</p>}@else if(formalizacion();as f){
<span class="badge">Observaciones formalizadas</span><p>La Comisión formalizó esta revisión el {{f.formalizadaEn|date:'dd/MM/yyyy HH:mm'}}.</p>
@if(f.observacionComision){<h4>Nota de la Comisión</h4><p style="white-space:pre-wrap;overflow-wrap:anywhere">{{f.observacionComision}}</p>}
<p><strong>PDF ratificado:</strong> {{f.nombrePdf}}</p><p class="muted">Registro conservado para continuar con la comunicación de observaciones al estudiante.</p>
}@else if(consultaLista()&&estadoInforme==='OBSERVADO_DOCENTE'){
<p>Revisa las observaciones del docente y descarga su PDF antes de confirmar. La formalización conserva esa revisión y registra la ratificación de la Comisión.</p>
<form (ngSubmit)="formalizar()"><div><label for="nota-comision">Nota de la Comisión (opcional)</label><textarea id="nota-comision" name="nota" [(ngModel)]="nota" maxlength="2000" rows="4" [disabled]="guardando()||incierto()" style="display:block;width:100%;box-sizing:border-box;margin:8px 0 16px;padding:12px;border:1px solid #cbd5e1;border-radius:12px;font:inherit"></textarea></div>
<label style="display:flex;gap:10px;align-items:flex-start;margin:16px 0"><input type="checkbox" name="confirmacion" [(ngModel)]="confirmacion" [disabled]="guardando()||incierto()" required /><span>Confirmo que revisé las observaciones y el PDF del docente, y ratifico esta revisión para continuar el trámite.</span></label>
@if(incierto()){<p role="status">No se confirmó la respuesta. Reintenta con los mismos datos o actualiza para comprobar el registro.</p>}
<button type="submit" [disabled]="!confirmacion||guardando()">{{guardando()?'Formalizando…':incierto()?'Reintentar la misma formalización':'Formalizar observaciones'}}</button></form>
}@else if(consultaLista()){<p>La formalización requiere una revisión con observaciones registrada por el docente.</p>}
<button type="button" class="secondary" (click)="cargar()" [disabled]="guardando()||cargando()">Actualizar formalización</button></section>
`}) export class FormalizarObservacionesComponent implements OnChanges {
 @Input({required:true}) expedienteId='';@Input({required:true}) revisionId='';@Input({required:true}) versionId='';@Input({required:true}) estadoInforme='';@Output() formalizada=new EventEmitter<void>();
 private readonly api=inject(FormalizacionesService);private clave=crypto.randomUUID();nota='';confirmacion=false;
 readonly formalizacion=signal<FormalizacionObservaciones|null>(null);readonly cargando=signal(false);readonly consultaLista=signal(false);readonly guardando=signal(false);readonly incierto=signal(false);readonly error=signal('');
 ngOnChanges(){this.cargar();}
 cargar(){if(this.guardando())return;this.cargando.set(true);this.consultaLista.set(false);this.error.set('');this.formalizacion.set(null);this.nota='';this.confirmacion=false;this.incierto.set(false);this.clave=crypto.randomUUID();this.api.consultar(this.expedienteId).subscribe({next:r=>{this.formalizacion.set(r.formalizacion);this.consultaLista.set(true);this.cargando.set(false);},error:e=>{this.cargando.set(false);this.error.set(this.mensaje(e));}});}
 formalizar(){if(!this.confirmacion||this.guardando())return;this.guardando.set(true);this.error.set('');this.api.registrar(this.expedienteId,{formalizacionId:this.clave,revisionId:this.revisionId,versionId:this.versionId,observacionComision:this.nota.trim(),revisionConfirmada:this.confirmacion}).subscribe({next:r=>{this.formalizacion.set(r.formalizacion);this.guardando.set(false);this.incierto.set(false);this.formalizada.emit();},error:(e:HttpErrorResponse)=>{this.guardando.set(false);this.incierto.set(e.status===0||e.status>=500);this.error.set(this.mensaje(e));}});}
 private mensaje(e:HttpErrorResponse){return e.error?.mensaje||(e.status===401?'Tu sesión terminó. Vuelve a ingresar.':'No pudimos completar la formalización. Comprueba tu conexión y reintenta.');}
}
