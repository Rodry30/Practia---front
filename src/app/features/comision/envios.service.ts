import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RuntimeConfigService } from '../../core/config/runtime-config.service';
export interface EnvioInforme {id:string;informeId:string;expedienteId:string;docenteId:string;versionId:string;documentoOrigenId:string;enviadoEn:string;nombre:string;tamanio:number;estado:string;numeroVersion:number;}
export interface FuenteInforme {documentoId:string;nombre:string;tamanio:number;}
@Injectable({providedIn:'root'}) export class EnviosService {
 private readonly http=inject(HttpClient);private readonly config=inject(RuntimeConfigService);
 private base(){return `${this.config.apiBaseUrl}/api/evaluacion`;}
 consultar(id:string){return this.http.get<{envio:EnvioInforme|null;fuente:FuenteInforme|null}>(`${this.base()}/comision/expedientes/${encodeURIComponent(id)}/envio`);}
 enviar(id:string,body:{envioId:string;asignacionId:string;documentoOrigenId:string}){return this.http.post<{envio:EnvioInforme;nuevo:boolean}>(`${this.base()}/comision/expedientes/${encodeURIComponent(id)}/envio`,body);}
 listar(pagina:number){return this.http.get<{informes:EnvioInforme[];pagina:number;tamanio:number;hayMas:boolean}>(`${this.base()}/docente/informes`,{params:{pagina,tamanio:20}});}
 descargar(id:string){return this.http.get(`${this.base()}/docente/informes/${encodeURIComponent(id)}/archivo`,{responseType:'blob'});}
}
