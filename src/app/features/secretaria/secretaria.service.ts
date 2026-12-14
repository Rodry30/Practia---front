import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RuntimeConfigService } from '../../core/config/runtime-config.service';
import { SolicitudRecibida } from '../solicitudes/solicitudes.service';
export interface ResumenExpediente {id:string;numero:string;asunto:string;estudianteId:string;estado:string;presentadoEn:string;version:number;}
export interface BandejaSecretaria {expedientes:ResumenExpediente[];pagina:number;tamanio:number;hayMas:boolean;}
export interface ItemRevision {documentoId:string;conforme:boolean;observacion:string;}
export interface RevisionAdministrativa {id:string;secretariaId:string;resultado:'CONFORME'|'RECHAZADO';creadoEn:string;items:ItemRevision[];}
export interface DerivacionComision {id:string;revisionAdministrativaId:string;escuelaId:string;secretariaId:string;destino:string;observacion:string;creadoEn:string;}
export interface DetalleRevision {solicitud:SolicitudRecibida;estudianteId:string;version:number;revision:RevisionAdministrativa|null;derivacion:DerivacionComision|null;}
export const NOMBRES_REQUISITOS:Record<string,string>={'RQ-01':'Pago de caja','RQ-02':'Solicitud de prácticas','RQ-03':'Informe de prácticas (primer entregable)','RQ-04':'Guía de la Comisión de Prácticas de la Escuela','RQ-05':'Historial académico','RQ-06':'Constancia o constancia de servicios legalizada'};
export function nombreEstado(estado:string){return ({CONSTANCIA_EMITIDA:'Constancia emitida',PRESENTADO:'Pendiente de revisión',REQUISITOS_CONFORMES:'Requisitos conformes',RECHAZADO:'Rechazado',DERIVADO_COMISION:'Derivado a la Comisión'} as Record<string,string>)[estado]||estado;}
@Injectable({providedIn:'root'})
export class SecretariaService {
 private readonly http=inject(HttpClient);private readonly config=inject(RuntimeConfigService);
 private get base(){return `${this.config.apiBaseUrl}/api/expedientes/secretaria/expedientes`;}
 listar(estado:string,pagina:number){return this.http.get<BandejaSecretaria>(this.base,{params:{estado,pagina,tamanio:20}});}
 detalle(id:string){return this.http.get<DetalleRevision>(`${this.base}/${encodeURIComponent(id)}`);}
 revisar(id:string,body:{revisionId:string;versionEsperada:number;items:ItemRevision[]}){return this.http.post<{revision:RevisionAdministrativa;estado:string;version:number;nuevo:boolean}>(`${this.base}/${encodeURIComponent(id)}/revision`,body);}
 derivar(id:string,body:{derivacionId:string;versionEsperada:number;observacion:string}){return this.http.post<{derivacion:DerivacionComision;estado:string;version:number;nuevo:boolean}>(`${this.base}/${encodeURIComponent(id)}/derivacion`,body);}
 descargar(id:string,docId:string){return this.http.get(`${this.base}/${encodeURIComponent(id)}/documentos/${encodeURIComponent(docId)}`,{responseType:'blob'});}
}
