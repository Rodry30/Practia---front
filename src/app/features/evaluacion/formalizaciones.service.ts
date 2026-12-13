import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RuntimeConfigService } from '../../core/config/runtime-config.service';
export interface FormalizacionObservaciones {id:string;revisionId:string;versionId:string;informeId:string;expedienteId:string;comisionId:string;formalizadaEn:string;observacionComision:string;observacionesDocente:string;nombrePdf:string;tamanio:number;estado:string;}
@Injectable({providedIn:'root'}) export class FormalizacionesService {
 private readonly http=inject(HttpClient);private readonly config=inject(RuntimeConfigService);
 private ruta(id:string){return `${this.config.apiBaseUrl}/api/evaluacion/comision/expedientes/${encodeURIComponent(id)}/formalizacion`;}
 consultar(id:string){return this.http.get<{formalizacion:FormalizacionObservaciones|null}>(this.ruta(id));}
 registrar(id:string,datos:{formalizacionId:string;revisionId:string;versionId:string;observacionComision:string;revisionConfirmada:boolean}){return this.http.post<{formalizacion:FormalizacionObservaciones;nuevo:boolean}>(this.ruta(id),datos);}
}
