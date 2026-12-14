import { Injectable,inject } from '@angular/core';import { HttpClient } from '@angular/common/http';import { RuntimeConfigService } from '../../core/config/runtime-config.service';
export interface HallazgoIa {id:string;criterio:string;sugerencia:string;referencia:string;}
export interface AnalisisIa {id:string;informeId:string;versionId:string;numeroVersion:number;nombreInforme:string;sha256Origen:string;estado:string;proveedor:string;modelo:string;criteriosVersion:string;promptVersion:string;intentos:number;error:string|null;creadoEn:string;finalizadoEn:string|null;hallazgos:HallazgoIa[];}
export interface IncorporacionIa {id:string;versionId:string;analisisId:string;proveedor:string;modelo:string;criteriosVersion:string;hallazgos:HallazgoIa[];textoAdaptado:string;revisionId:string|null;}
export interface ConsultaIa {versionId:string;numeroVersion:number;estado:string;configuracion:{disponible:boolean;proveedor:string;modelo:string;criterios:string;criteriosVersion:string;};analisis:AnalisisIa[];incorporacion:IncorporacionIa|null;}
@Injectable({providedIn:'root'}) export class IaService {
 private http=inject(HttpClient);private config=inject(RuntimeConfigService);private base(id:string){return `${this.config.apiBaseUrl}/api/evaluacion/docente/informes/${encodeURIComponent(id)}/ia`;}
 consultar(id:string){return this.http.get<ConsultaIa>(this.base(id));}
 solicitar(id:string,datos:{analisisId:string;versionId:string;envioConfirmado:boolean}){return this.http.post<AnalisisIa>(this.base(id),datos);}
 reintentar(id:string,analisis:string){return this.http.post<AnalisisIa>(`${this.base(id)}/${encodeURIComponent(analisis)}/reintento`,{});}
 incorporar(id:string,datos:{incorporacionId:string;analisisId:string;versionId:string;hallazgoIds:string[];textoAdaptado:string;confirmada:boolean}){return this.http.post<IncorporacionIa>(`${this.base(id)}/incorporaciones`,datos);}
 procedencia(id:string){return this.http.get<IncorporacionIa|null>(`${this.config.apiBaseUrl}/api/evaluacion/comision/expedientes/${encodeURIComponent(id)}/revision/ia`);}
}
