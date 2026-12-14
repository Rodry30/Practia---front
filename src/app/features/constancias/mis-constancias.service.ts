import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RuntimeConfigService } from '../../core/config/runtime-config.service';
export interface MiConstancia {id:string;expedienteId:string;numero:string;nombre:string;tamanio:number;emitidaEn:string;}
export interface MisConstancias {constancias:MiConstancia[];pagina:number;tamanio:number;hayMas:boolean;}
@Injectable({providedIn:'root'})
export class MisConstanciasService {
 readonly http=inject(HttpClient);readonly config=inject(RuntimeConfigService);
 private base(){return `${this.config.apiBaseUrl}/api/expedientes/constancias`;}
 listar(pagina:number){return this.http.get<MisConstancias>(this.base(),{params:{pagina,tamanio:20}});}
 consultar(id:string){return this.http.get<MiConstancia>(`${this.base()}/${encodeURIComponent(id)}`);}
 descargar(id:string){return this.http.get(`${this.base()}/${encodeURIComponent(id)}/archivo`,{responseType:'blob'});}
}
