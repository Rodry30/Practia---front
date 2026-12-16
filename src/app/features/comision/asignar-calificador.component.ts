import { EnvioInforme } from './envios.service';
import { EnviarInformeComponent } from './enviar-informe.component';
import { Component, Input, Output, EventEmitter, OnChanges, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { CalificadoresService, AsignacionCalificador, PaginaDocentes, DocenteDisponible } from './calificadores.service';
import { SkeletonComponent } from '../../shared/components/skeleton.component';
@Component({selector:'app-asignar-calificador',imports:[EnviarInformeComponent,DatePipe,FormsModule,SkeletonComponent],styleUrl:'../secretaria/secretaria.css',styles:[`.integrado{border:0;padding:0;margin:0}.docente-option{border-bottom:1px solid var(--color-hairline)}input[type=text],input:not([type]){font:inherit;padding:10px;border:1px solid var(--color-hairline);border-radius:8px;max-width:100%;box-sizing:border-box}`],template:`
<section class="review-panel" [class.integrado]="integrado" aria-labelledby="asignacion-title"><h2 id="asignacion-title">Docente calificador</h2>
@if(error()){<div class="alert error-alert" role="alert">{{error()}}</div>}
@if(cargando()){<app-skeleton />}@else if(asignacion();as a){<span class="badge">Docente asignado</span><h3>{{a.docenteNombre}}</h3><p>Asignado el {{a.creadoEn|date:'dd/MM/yyyy HH:mm'}} por la Comisión.</p><app-enviar-informe [expedienteId]="expedienteId" [asignacionId]="a.id" [mostrarRevision]="mostrarRevision" (envioActualizado)="envioActualizado.emit($event)" /><button type="button" class="secondary" (click)="cargar()">Actualizar asignación</button>
}@else if(consultaLista()){
<p>Selecciona un docente activo de tu Escuela para este expediente. La asignación inicial quedará registrada con responsable y fecha.</p>
<form (ngSubmit)="buscar(0)" class="toolbar"><div><label for="buscar-docente">Buscar docente</label><input id="buscar-docente" name="busqueda" [(ngModel)]="busqueda" maxlength="80" [disabled]="guardando()||incierto()" /></div><button type="submit" class="secondary" [disabled]="buscando()||guardando()||incierto()">Buscar</button></form>
@if(buscando()){<p role="status">Consultando docentes…</p>}@else if(pagina();as p){
@if(!p.docentes.length){<p role="status">No hay docentes disponibles para esta búsqueda. Cambia el nombre o consulta con el responsable de las cuentas de tu Escuela.</p>}
@for(docente of p.docentes;track docente.id){<label class="docente-option" style="display:flex;gap:12px;align-items:center;padding:12px 0"><input type="radio" name="docente" [checked]="seleccionado()?.id===docente.id" (change)="seleccionado.set(docente)" [disabled]="guardando()||incierto()" /><span>{{docente.nombre}}</span></label>}
<div class="pager"><button type="button" class="secondary" (click)="buscar(p.pagina-1)" [disabled]="p.pagina===0||guardando()||incierto()">Anterior</button><span>Página {{p.pagina+1}}</span><button type="button" class="secondary" (click)="buscar(p.pagina+1)" [disabled]="!p.hayMas||guardando()||incierto()">Siguiente</button></div>}
@if(seleccionado();as d){<p><strong>Seleccionado: {{d.nombre}}</strong></p>}
<p class="muted">Verifica el docente antes de confirmar. Esta pantalla no cambia una asignación ya registrada ni envía todavía el informe.</p>
@if(incierto()){<p role="status">No se confirmó la respuesta. Reintenta la misma asignación o actualiza para comprobar si quedó registrada.</p>}
<div class="toolbar"><button type="button" (click)="asignar()" [disabled]="!seleccionado()||guardando()">{{guardando()?'Registrando asignación…':incierto()?'Reintentar la misma asignación':'Asignar docente'}}</button><button type="button" class="secondary" (click)="cargar()" [disabled]="guardando()">Actualizar asignación</button></div>
}@else{<button type="button" class="secondary" (click)="cargar()">Reintentar consulta</button>}
</section>`})
export class AsignarCalificadorComponent implements OnChanges {
 @Input() integrado=false;@Input() mostrarRevision=true;@Output() envioActualizado=new EventEmitter<EnvioInforme|null>();@Output() asignacionActualizada=new EventEmitter<AsignacionCalificador|null>();@Input({required:true}) expedienteId='';@Input({required:true}) versionExpediente=0;
 private readonly api=inject(CalificadoresService);private clave=crypto.randomUUID();busqueda='';private consultaBusqueda='';
 readonly cargando=signal(false);readonly consultaLista=signal(false);readonly buscando=signal(false);readonly guardando=signal(false);readonly incierto=signal(false);readonly error=signal('');readonly asignacion=signal<AsignacionCalificador|null>(null);readonly pagina=signal<PaginaDocentes|null>(null);readonly seleccionado=signal<DocenteDisponible|null>(null);
 ngOnChanges(){this.cargar();}
 cargar(){if(this.guardando())return;this.cargando.set(true);this.consultaLista.set(false);this.error.set('');this.incierto.set(false);this.pagina.set(null);this.seleccionado.set(null);this.clave=crypto.randomUUID();this.api.consultar(this.expedienteId).subscribe({next:r=>{this.asignacion.set(r.asignacion);this.asignacionActualizada.emit(r.asignacion);this.cargando.set(false);this.consultaLista.set(true);if(!r.asignacion)this.buscar(0);},error:e=>{this.cargando.set(false);this.error.set(this.mensaje(e));}});}
 buscar(pagina:number){if(this.guardando()||this.incierto()||this.buscando())return;this.error.set('');if(pagina===0)this.consultaBusqueda=this.busqueda.trim();this.buscando.set(true);this.pagina.set(null);this.api.docentes(this.consultaBusqueda,pagina).subscribe({next:p=>{this.pagina.set(p);this.buscando.set(false);},error:e=>{this.buscando.set(false);this.error.set(this.mensaje(e));}});}
 asignar(){const docente=this.seleccionado();if(!docente||this.guardando())return;this.guardando.set(true);this.error.set('');this.api.asignar(this.expedienteId,{asignacionId:this.clave,docenteId:docente.id,versionExpedienteEsperada:this.versionExpediente}).subscribe({next:r=>{this.asignacion.set(r.asignacion);this.asignacionActualizada.emit(r.asignacion);this.guardando.set(false);this.incierto.set(false);},error:(e:HttpErrorResponse)=>{this.guardando.set(false);this.incierto.set(e.status===0||e.status>=500);this.error.set(this.mensaje(e));}});}
 private mensaje(e:HttpErrorResponse){return e.error?.mensaje|| (e.status===401?'Tu sesión terminó. Vuelve a ingresar.':'No pudimos completar la consulta. Comprueba tu conexión y reintenta.');}
}
