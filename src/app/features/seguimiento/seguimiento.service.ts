import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { RuntimeConfigService } from '../../core/config/runtime-config.service';
export interface Hito {id:string;estado:string;fecha:string;}
export interface SolicitudResumen {id:string;numero:string;asunto:string;estado:string;presentadoEn:string;}
export interface PaginaSolicitudes {solicitudes:SolicitudResumen[];pagina:number;tamanio:number;hayMas:boolean;}
export interface SeguimientoSolicitud extends SolicitudResumen {revision:{resultado:string;fecha:string;items:{documentoId:string;tipo:string;conforme:boolean;observacion:string;}[];}|null;historial:Hito[];historialLimitado:boolean;}
export interface SeguimientoInforme {estado:string;docenteNombre:string;historial:Hito[];historialLimitado:boolean;}
export interface ObservacionesPublicadas {formalizacion:{observacionesDocente:string;observacionComision:string;};comunicacion:{comunicadaEn:string;mensajeSecretaria:string;};}
@Injectable({providedIn:'root'})
export class SeguimientoService {
 private readonly http=inject(HttpClient);private readonly config=inject(RuntimeConfigService);
 private base(){return this.config.apiBaseUrl;}
 listar(pagina:number){return this.http.get<PaginaSolicitudes>(`${this.base()}/api/expedientes/solicitudes`,{params:{pagina,tamanio:20}});}
 detalle(id:string){const expediente=encodeURIComponent(id);return this.http.get<SeguimientoSolicitud>(`${this.base()}/api/expedientes/solicitudes/${expediente}/seguimiento`).pipe(switchMap(solicitud=>forkJoin({
  academico:this.http.get<SeguimientoInforme>(`${this.base()}/api/evaluacion/estudiante/expedientes/${expediente}/seguimiento`).pipe(map(datos=>({datos,error:false})),catchError(e=>of({datos:null,error:e.status!==404}))),
  observaciones:this.http.get<ObservacionesPublicadas>(`${this.base()}/api/evaluacion/estudiante/expedientes/${expediente}/observaciones`).pipe(map(datos=>({datos,error:false})),catchError(e=>of({datos:null,error:e.status!==404})))
 }).pipe(map(datos=>({solicitud,...datos})))));}
}
export const nombreEtapa=(estado:string)=>({PRESENTADO:'Solicitud recibida',REQUISITOS_CONFORMES:'Requisitos conformes',RECHAZADO:'Requisitos rechazados',DERIVADO_COMISION:'Expediente en Comisión',DOCENTE_ASIGNADO:'Docente asignado',PENDIENTE_REVISION:'Informe en revisión docente',EN_REVISION:'Informe en revisión',OBSERVACIONES_COMUNICADAS:'Observaciones disponibles',SUBSANACION_PRESENTADA:'Corrección recibida por Secretaría',SUBSANACION_EN_COMISION:'Corrección en Comisión',CONFORME_DOCENTE:'Informe conforme por el docente',INFORME_VALIDADO:'Informe validado por Comisión',CONSTANCIA_EMITIDA:'Constancia emitida'} as Record<string,string>)[estado]||'Trámite en curso';
