import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RuntimeConfigService } from '../../core/config/runtime-config.service';
import { EnvioInforme } from '../comision/envios.service';
export interface RevisionInforme {id:string;versionId:string;docenteId:string;resultado:'OBSERVADO'|'CONFORME';observaciones:string;creadaEn:string;nombre:string|null;tamanio:number;firmaDeclarada:boolean;}
export interface DetalleRevisionInforme {informe:EnvioInforme;revision:RevisionInforme|null;}
export function estadoInforme(estado:string){return ({PENDIENTE_REVISION:'Pendiente de revisión',INFORME_VALIDADO:'Informe validado por la Comisión',CONFORME_DOCENTE:'Conforme por docente · Pendiente de validación',OBSERVADO_DOCENTE:'Observado por docente',OBSERVACIONES_FORMALIZADAS:'Observaciones formalizadas',OBSERVACIONES_COMUNICADAS:'Observaciones comunicadas',SUBSANACION_PRESENTADA:'Subsanación presentada',SUBSANACION_EN_COMISION:'Corrección recibida por la Comisión'} as Record<string,string>)[estado]||estado;}
@Injectable({providedIn:'root'}) export class RevisionesService {
 private readonly http=inject(HttpClient);private readonly config=inject(RuntimeConfigService);
 private ruta(id:string,comision:boolean){return `${this.config.apiBaseUrl}/api/evaluacion/${comision?'comision/expedientes':'docente/informes'}/${encodeURIComponent(id)}/revision`;}
 consultar(id:string,comision=false){return this.http.get<DetalleRevisionInforme>(this.ruta(id,comision));}
 registrar(id:string,datos:{revisionId:string;versionId:string;observaciones:string;firmaDeclarada:boolean;incorporacionIaId?:string},archivo:File){const form=new FormData();form.append('datos',new Blob([JSON.stringify(datos)],{type:'application/json'}));form.append('archivo',archivo,archivo.name);return this.http.post<{revision:RevisionInforme;nuevo:boolean}>(this.ruta(id,false),form);}
 conformidad(id:string,datos:{revisionId:string;versionId:string;comentario:string;confirmada:boolean}){return this.http.post<{revision:RevisionInforme;nuevo:boolean}>(`${this.config.apiBaseUrl}/api/evaluacion/docente/informes/${encodeURIComponent(id)}/conformidad`,datos);}
 descargar(id:string,comision=false){return this.http.get(`${this.ruta(id,comision)}/archivo`,{responseType:'blob'});}
}
