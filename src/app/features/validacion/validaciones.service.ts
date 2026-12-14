import { Injectable, inject } from '@angular/core';import { HttpClient } from '@angular/common/http';import { RuntimeConfigService } from '../../core/config/runtime-config.service';
export type AmbitoValidacion='comision'|'secretaria'|'docente';
export interface ValidacionInforme {id:string;revisionId:string;versionId:string;informeId:string;expedienteId:string;comisionId:string;docenteId:string;validadaEn:string;comentario:string;nombrePdf:string;tamanio:number;firmaDeclarada:boolean;}
export interface ConsultaValidacion {validacion:ValidacionInforme|null;numeroVersion:number;nombreInforme:string;}
export interface PaginaValidaciones {informes:{expedienteId:string;informeId:string;versionId:string;numeroVersion:number;nombreInforme:string;docenteNombre:string;conformeEn:string;validadaEn:string|null;}[];pagina:number;tamanio:number;hayMas:boolean;}
@Injectable({providedIn:'root'}) export class ValidacionesService {
 private readonly http=inject(HttpClient);private readonly config=inject(RuntimeConfigService);
 private base(a:AmbitoValidacion){return `${this.config.apiBaseUrl}/api/evaluacion/${a}`;}
 private ruta(id:string,a:AmbitoValidacion){return `${this.base(a)}/expedientes/${encodeURIComponent(id)}/validacion`;}
 listar(secretaria:boolean,pagina:number){return this.http.get<PaginaValidaciones>(`${this.base(secretaria?'secretaria':'comision')}/validaciones`,{params:{pagina,tamanio:20}});}
 consultar(id:string,a:AmbitoValidacion){return this.http.get<ConsultaValidacion>(this.ruta(id,a));}
 validar(id:string,datos:{validacionId:string;revisionId:string;versionId:string;comentario:string;firmaDeclarada:boolean;confirmada:boolean},archivo:File){const form=new FormData();form.append('datos',new Blob([JSON.stringify(datos)],{type:'application/json'}));form.append('archivo',archivo,archivo.name);return this.http.post<{validacion:ValidacionInforme;nuevo:boolean}>(this.ruta(id,'comision'),form);}
 descargar(id:string,a:AmbitoValidacion){return this.http.get(`${this.ruta(id,a)}/archivo`,{responseType:'blob'});}
}
