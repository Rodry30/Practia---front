import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RuntimeConfigService } from '../../core/config/runtime-config.service';
export interface DocenteDisponible {id:string;nombre:string;escuelaId:string;}
export interface PaginaDocentes {docentes:DocenteDisponible[];pagina:number;tamanio:number;hayMas:boolean;}
export interface AsignacionCalificador {id:string;informeId:string;expedienteId:string;docenteId:string;docenteNombre:string;comisionId:string;creadoEn:string;estado:string;}
@Injectable({providedIn:'root'})
export class CalificadoresService {
 private readonly http=inject(HttpClient);private readonly config=inject(RuntimeConfigService);
 private ruta(id:string){return `${this.config.apiBaseUrl}/api/evaluacion/comision/expedientes/${encodeURIComponent(id)}/asignacion`;}
 consultar(id:string){return this.http.get<{asignacion:AsignacionCalificador|null}>(this.ruta(id));}
 docentes(busqueda:string,pagina:number){return this.http.get<PaginaDocentes>(`${this.config.apiBaseUrl}/api/auth/docentes`,{params:{busqueda,pagina,tamanio:20}});}
 asignar(id:string,body:{asignacionId:string;docenteId:string;versionExpedienteEsperada:number}){return this.http.post<{asignacion:AsignacionCalificador;nuevo:boolean}>(this.ruta(id),body);}
}
