import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RuntimeConfigService } from '../../core/config/runtime-config.service';
import { DetalleRevision } from '../secretaria/secretaria.service';
export interface ResumenDerivado {id:string;numero:string;asunto:string;estudianteId:string;estado:string;derivadoEn:string;version:number;}
export interface BandejaComision {expedientes:ResumenDerivado[];pagina:number;tamanio:number;hayMas:boolean;}
@Injectable({providedIn:'root'})
export class ComisionExpedientesService {
 private readonly http=inject(HttpClient);private readonly config=inject(RuntimeConfigService);
 private get base(){return `${this.config.apiBaseUrl}/api/expedientes/comision/expedientes`;}
 listar(pagina:number){return this.http.get<BandejaComision>(this.base,{params:{pagina,tamanio:20}});}
 detalle(id:string){return this.http.get<DetalleRevision>(`${this.base}/${encodeURIComponent(id)}`);}
 descargar(id:string,documentoId:string){return this.http.get(`${this.base}/${encodeURIComponent(id)}/documentos/${encodeURIComponent(documentoId)}`,{responseType:'blob'});}
}
