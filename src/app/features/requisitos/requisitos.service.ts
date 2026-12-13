import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RuntimeConfigService } from '../../core/config/runtime-config.service';
export interface Requisito {id:string;codigo:string;nombre:string;descripcion:string;orden:number;formatoDisponible:boolean;formatoNombre:string|null;}
export interface CatalogoRequisitos {escuelaId:string;escuelaNombre:string;version:string;estadoValidacion:'BORRADOR'|'VALIDADO';fuente:string;actualizadoEn:string;requisitos:Requisito[];}
@Injectable({providedIn:'root'})
export class RequisitosService {
  private readonly http=inject(HttpClient);
  private readonly config=inject(RuntimeConfigService);
  consultar(){return this.http.get<CatalogoRequisitos>(`${this.config.apiBaseUrl}/api/expedientes/requisitos`);}
  descargar(id:string){return this.http.get(`${this.config.apiBaseUrl}/api/expedientes/requisitos/${encodeURIComponent(id)}/formato`,{responseType:'blob'});}
}
