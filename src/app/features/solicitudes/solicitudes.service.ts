import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RuntimeConfigService } from '../../core/config/runtime-config.service';
export interface PoliticaPresentacion {escuelaId:string;version:string;fuente:string;confirmadoInstitucionalmente:boolean;tiposRequeridos:string[];}
export interface DocumentoRecibido {id:string;tipo:string;nombre:string;tamanio:number;sha256:string;}
export interface SolicitudRecibida {id:string;numero:string;estado:string;presentadoEn:string;asunto:string;politicaVersion:string;documentos:DocumentoRecibido[];}
@Injectable({providedIn:'root'})
export class SolicitudesService {
 private readonly http=inject(HttpClient);private readonly config=inject(RuntimeConfigService);
 private get base(){return `${this.config.apiBaseUrl}/api/expedientes/solicitudes`;}
 politica(){return this.http.get<PoliticaPresentacion>(`${this.base}/politica`);}
 presentar(datos:{claveEnvio:string;asunto:string;declaracion:boolean;politicaVersion:string;tipos:string[]},archivos:File[]){
  const body=new FormData();body.append('datos',new Blob([JSON.stringify(datos)],{type:'application/json'}));
  archivos.forEach(file=>body.append('archivos',file,file.name));
  return this.http.post<SolicitudRecibida>(this.base,body);
 }
 recibo(id:string){return this.http.get<SolicitudRecibida>(`${this.base}/${encodeURIComponent(id)}`);}
 descargar(id:string,documentoId:string){return this.http.get(`${this.base}/${encodeURIComponent(id)}/documentos/${encodeURIComponent(documentoId)}`,{responseType:'blob'});}
}
