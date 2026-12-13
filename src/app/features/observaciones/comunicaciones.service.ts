import { Injectable, inject } from '@angular/core';import { HttpClient } from '@angular/common/http';import { RuntimeConfigService } from '../../core/config/runtime-config.service';import { FormalizacionObservaciones } from '../evaluacion/formalizaciones.service';
export interface Comunicacion {id:string;formalizacionId:string;secretariaId:string;comunicadaEn:string;mensajeSecretaria:string;}
export interface DetalleComunicacion {formalizacion:FormalizacionObservaciones;comunicacion:Comunicacion|null;estado:string;}
export interface PaginaObservaciones {observaciones:{expedienteId:string;informeId:string;nombrePdf:string;formalizadaEn:string;comunicadaEn:string|null;estado:string;}[];pagina:number;tamanio:number;hayMas:boolean;}
@Injectable({providedIn:'root'}) export class ComunicacionesService {
 private readonly http=inject(HttpClient);private readonly config=inject(RuntimeConfigService);
 private base(){return `${this.config.apiBaseUrl}/api/evaluacion`;}
 private ruta(id:string,secretaria:boolean){return `${this.base()}/${secretaria?'secretaria':'estudiante'}/expedientes/${encodeURIComponent(id)}/${secretaria?'comunicacion':'observaciones'}`;}
 listar(secretaria:boolean,pendientes:boolean,pagina:number){return this.http.get<PaginaObservaciones>(`${this.base()}/${secretaria?'secretaria':'estudiante'}/observaciones`,{params:{pendientes,pagina,tamanio:20}});}
 detalle(id:string,secretaria:boolean){return this.http.get<DetalleComunicacion>(this.ruta(id,secretaria));}
 comunicar(id:string,datos:{comunicacionId:string;formalizacionId:string;mensajeSecretaria:string;comunicacionConfirmada:boolean}){return this.http.post<{comunicacion:Comunicacion;nuevo:boolean}>(this.ruta(id,true),datos);}
 descargar(id:string,secretaria:boolean){return this.http.get(`${this.ruta(id,secretaria)}/archivo`,{responseType:'blob'});}
}
