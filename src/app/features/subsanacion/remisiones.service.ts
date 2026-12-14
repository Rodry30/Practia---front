import { Injectable, inject } from '@angular/core';import { HttpClient } from '@angular/common/http';import { RuntimeConfigService } from '../../core/config/runtime-config.service';import { VersionInforme } from './subsanaciones.service';
export interface CargoRemision {id:string;subsanacionId:string;versionId:string;docenteId:string;destino:string;actorId:string;remitidaEn:string;nota:string;}
export interface ResumenRemision {expedienteId:string;subsanacionId:string;version:VersionInforme;docenteNombre:string;estado:string;}
export interface ConsultaRemision {subsanacion:ResumenRemision|null;envioComision:CargoRemision|null;envioDocente:CargoRemision|null;}
@Injectable({providedIn:'root'}) export class RemisionesService {
 private readonly http=inject(HttpClient);private readonly config=inject(RuntimeConfigService);
 private base(docente:boolean){return `${this.config.apiBaseUrl}/api/evaluacion/${docente?'comision':'secretaria'}`;}
 private ruta(id:string,docente:boolean){return `${this.base(docente)}/expedientes/${encodeURIComponent(id)}/remision-corregido`;}
 listar(docente:boolean,pagina:number){return this.http.get<{subsanaciones:ResumenRemision[];pagina:number;tamanio:number;hayMas:boolean}>(`${this.base(docente)}/subsanaciones`,{params:{pagina,tamanio:20}});}
 consultar(id:string,docente:boolean){return this.http.get<ConsultaRemision>(this.ruta(id,docente));}
 remitir(id:string,docente:boolean,datos:{remisionId:string;subsanacionId:string;versionId:string;nota:string;confirmada:boolean}){return this.http.post<{remision:CargoRemision;nuevo:boolean}>(this.ruta(id,docente),datos);}
}
