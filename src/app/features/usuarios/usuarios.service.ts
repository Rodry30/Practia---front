import { Injectable,inject } from '@angular/core';import { HttpClient } from '@angular/common/http';import { RuntimeConfigService } from '../../core/config/runtime-config.service';
export interface Usuario {id:string;email:string;nombre:string;rol:string;escuelaId:string;activo:boolean;version:number;cambiarPassword:boolean;}
export interface Escuela {id:string;nombre:string;activo:boolean;version:number;}
export interface PaginaUsuarios {usuarios:Usuario[];pagina:number;tamanio:number;hayMas:boolean;}
@Injectable({providedIn:'root'}) export class UsuariosService {
 private http=inject(HttpClient);private config=inject(RuntimeConfigService);private base(){return `${this.config.apiBaseUrl}/api/auth`;}
 escuelas(){return this.http.get<Escuela[]>(`${this.base()}/admin/escuelas`);}
 listar(busqueda:string,rol:string,pagina:number,escuelaId='',activo=''){return this.http.get<PaginaUsuarios>(`${this.base()}/admin/usuarios`,{params:{busqueda,rol,pagina,tamanio:20,...(escuelaId?{escuelaId}:{}),...(activo!==''?{activo}:{})}});}
 crear(datos:{id:string;email:string;nombre:string;rol:string;escuelaId:string;password:string;pedirCambioPassword:boolean;activo:boolean}){return this.http.post<{usuario:Usuario;nuevo:boolean}>(`${this.base()}/admin/usuarios`,datos);}
 editar(id:string,datos:{version:number;email:string;nombre:string;activo:boolean;pedirCambioPassword:boolean;nuevaPassword:string}){return this.http.put<Usuario>(`${this.base()}/admin/usuarios/${encodeURIComponent(id)}`,datos);}
 crearEscuela(datos:{id:string;nombre:string}){return this.http.post<Escuela>(`${this.base()}/admin/escuelas`,datos);}
 editarEscuela(id:string,datos:{nombre:string;activo:boolean;version:number}){return this.http.put<Escuela>(`${this.base()}/admin/escuelas/${encodeURIComponent(id)}`,datos);}
 cambiar(actual:string,nueva:string){return this.http.post<void>(`${this.base()}/password`,{actual,nueva});}
}
