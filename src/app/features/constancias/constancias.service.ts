import { Injectable, inject } from '@angular/core';import { HttpClient } from '@angular/common/http';import { RuntimeConfigService } from '../../core/config/runtime-config.service';
export interface ConstanciaEmitida {id:string;expedienteId:string;numero:string;nombre:string;tamanio:number;emitidaEn:string;secretariaId:string;validacionId:string;versionInformeId:string;firmaDeclarada:boolean;}
export interface ConsultaEmision {numeroExpediente:string;estudianteId:string;versionExpediente:number;constancia:ConstanciaEmitida|null;validacion:{id:string;versionId:string;numeroVersion:number;validadaEn:string;nombreInforme:string|null;};}
export interface PaginaConstancias {constancias:ConstanciaEmitida[];pagina:number;tamanio:number;hayMas:boolean;}
@Injectable({providedIn:'root'}) export class ConstanciasService {
 private readonly http=inject(HttpClient);private readonly config=inject(RuntimeConfigService);
 private base(){return `${this.config.apiBaseUrl}/api/expedientes/secretaria`;}
 private ruta(id:string){return `${this.base()}/expedientes/${encodeURIComponent(id)}/constancia`;}
 consultar(id:string){return this.http.get<ConsultaEmision>(this.ruta(id));}
 emitir(id:string,datos:{emisionId:string;validacionId:string;versionExpedienteEsperada:number;numero:string;firmaDeclarada:boolean;confirmada:boolean},archivo:File){const form=new FormData();form.append('datos',new Blob([JSON.stringify(datos)],{type:'application/json'}));form.append('archivo',archivo,archivo.name);return this.http.post<{constancia:ConstanciaEmitida;nuevo:boolean}>(this.ruta(id),form);}
 listar(pagina:number){return this.http.get<PaginaConstancias>(`${this.base()}/constancias`,{params:{pagina,tamanio:20}});}
 descargar(id:string){return this.http.get(`${this.ruta(id)}/archivo`,{responseType:'blob'});}
}
