import { RevisionInformeComponent } from '../evaluacion/revision-informe.component';
import { estadoInforme } from '../evaluacion/revisiones.service';
import { Component, Input, Output, EventEmitter, OnChanges, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { EnviosService, EnvioInforme, FuenteInforme } from './envios.service';
@Component({selector:'app-enviar-informe',imports:[RevisionInformeComponent,DatePipe,DecimalPipe],styleUrl:'../secretaria/secretaria.css',styles:[`section{margin:24px 0;padding:20px;background:var(--color-cloud);border:1px solid var(--color-hairline);border-radius:12px}section>button{margin:8px 10px 0 0}section h3{margin-top:0}`],template:`
<section aria-labelledby="envio-title"><h3 id="envio-title">Envío del informe</h3>
@if(error()){<div class="alert error-alert" role="alert">{{error()}}</div>}
@if(cargando()){<p role="status">Consultando envío…</p>}@else if(envio();as e){
<span class="badge">Informe enviado · {{estado(e.estado)}}</span><p><strong>{{e.nombre}}</strong></p><p>Primera versión enviada el {{e.enviadoEn|date:'dd/MM/yyyy HH:mm'}}. Ya está disponible en la bandeja del docente asignado.</p>@if(mostrarRevision){<app-revision-informe [referencia]="expedienteId" [comision]="true" />}
}@else if(fuente();as f){
<div class="info-note" role="status"><p><strong>Pendiente de envío al docente.</strong> La asignación ya está registrada. Completa el envío con el botón de abajo para que el informe aparezca en su bandeja de Informes recibidos.</p></div>
<p>Se enviará al docente asignado el primer entregable del informe de prácticas en PDF que presentó el estudiante. Se conservará el archivo original del expediente.</p><p><strong>{{f.nombre}}</strong> · {{f.tamanio/1024|number:'1.0-1'}} KB</p>
@if(incierto()){<p role="status">No se confirmó la respuesta. Reintenta el mismo envío o actualiza para comprobar su registro.</p>}
<button type="button" (click)="enviar()" [disabled]="guardando()">{{guardando()?'Enviando informe…':incierto()?'Reintentar el mismo envío':'Enviar informe al docente'}}</button>
}
<button type="button" class="secondary" (click)="cargar()" [disabled]="guardando()||cargando()">Actualizar envío</button>
</section>`}) export class EnviarInformeComponent implements OnChanges {
 @Input() mostrarRevision=true;@Output() envioActualizado=new EventEmitter<EnvioInforme|null>();@Input({required:true}) expedienteId='';@Input({required:true}) asignacionId='';
 readonly estado=estadoInforme;private readonly api=inject(EnviosService);private clave=crypto.randomUUID();
 readonly envio=signal<EnvioInforme|null>(null);readonly fuente=signal<FuenteInforme|null>(null);
 readonly cargando=signal(false);readonly guardando=signal(false);readonly incierto=signal(false);readonly error=signal('');
 ngOnChanges(){this.cargar();}
 cargar(){if(this.guardando())return;this.cargando.set(true);this.error.set('');this.envio.set(null);this.fuente.set(null);this.incierto.set(false);this.clave=crypto.randomUUID();this.api.consultar(this.expedienteId).subscribe({next:r=>{this.envio.set(r.envio);this.envioActualizado.emit(r.envio);this.fuente.set(r.fuente);this.cargando.set(false);},error:e=>{this.error.set(this.mensaje(e));this.cargando.set(false);}});}
 enviar(){const f=this.fuente();if(!f||this.guardando())return;this.guardando.set(true);this.error.set('');this.api.enviar(this.expedienteId,{envioId:this.clave,asignacionId:this.asignacionId,documentoOrigenId:f.documentoId}).subscribe({next:r=>{this.envio.set(r.envio);this.envioActualizado.emit(r.envio);this.fuente.set(null);this.guardando.set(false);this.incierto.set(false);},error:(e:HttpErrorResponse)=>{this.guardando.set(false);this.incierto.set(e.status===0||e.status>=500);this.error.set(this.mensaje(e));}});}
 private mensaje(e:HttpErrorResponse){return e.error?.mensaje||(e.status===401?'Tu sesión terminó. Vuelve a ingresar.':'No pudimos completar el envío. Comprueba tu conexión y reintenta.');}
}
