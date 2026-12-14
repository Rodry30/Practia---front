import { Injectable, inject } from '@angular/core';import { HttpClient } from '@angular/common/http';import { RuntimeConfigService } from '../../core/config/runtime-config.service';
export type AmbitoVersiones='estudiante'|'secretaria'|'comision'|'docente';
export interface VersionInforme {id:string;numero:number;nombre:string;tamanio:number;creadaEn:string;}
export interface CargoSubsanacion {id:string;comunicacionId:string;versionObservadaId:string;version:VersionInforme;docenteId:string;docenteNombre:string;presentadaEn:string;comentario:string;}
export interface ConsultaSubsanacion {comunicacionId:string;versionObservadaId:string;numeroVersionObservada:number;estado:string;docenteId:string;docenteNombre:string;puedeEnviar:boolean;subsanacion:CargoSubsanacion|null;}
@Injectable({providedIn:'root'}) export class SubsanacionesService {
 private readonly http=inject(HttpClient);private readonly config=inject(RuntimeConfigService);
 private ruta(id:string,ambito:AmbitoVersiones='estudiante'){return `${this.config.apiBaseUrl}/api/evaluacion/${ambito}/expedientes/${encodeURIComponent(id)}`;}
 consultar(id:string){return this.http.get<ConsultaSubsanacion>(`${this.ruta(id)}/subsanacion`);}
 enviar(id:string,datos:{subsanacionId:string;comunicacionId:string;versionObservadaId:string;comentario:string;declaracion:boolean},archivo:File){const form=new FormData();form.append('datos',new Blob([JSON.stringify(datos)],{type:'application/json'}));form.append('archivo',archivo,archivo.name);return this.http.post<{subsanacion:CargoSubsanacion;nuevo:boolean}>(`${this.ruta(id)}/subsanacion`,form);}
 versiones(id:string,ambito:AmbitoVersiones){return this.http.get<{versiones:VersionInforme[]}>(`${this.ruta(id,ambito)}/versiones`);}
 descargar(id:string,version:string,ambito:AmbitoVersiones){return this.http.get(`${this.ruta(id,ambito)}/versiones/${encodeURIComponent(version)}/archivo`,{responseType:'blob'});}
}
