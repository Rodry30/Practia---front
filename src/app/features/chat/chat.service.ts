import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RuntimeConfigService } from '../../core/config/runtime-config.service';
export interface Conversacion {expedienteId:string;docenteNombre:string;nombreInforme:string;}
export interface Mensaje {id:string;secuencia:number;contenido:string;fecha:string;propio:boolean;rolRemitente:string;}
export interface PaginaChat {conversaciones:Conversacion[];pagina:number;tamanio:number;hayMas:boolean;}
export interface HistorialChat {conversacion:Conversacion;mensajes:Mensaje[];hayMas:boolean;}
@Injectable({providedIn:'root'}) export class ChatService {
 private readonly http=inject(HttpClient);private readonly config=inject(RuntimeConfigService);
 private base(){return `${this.config.apiBaseUrl}/api/evaluacion/chat`;}
 private ruta(id:string){return `${this.base()}/expedientes/${encodeURIComponent(id)}`;}
 listar(pagina:number){return this.http.get<PaginaChat>(this.base(),{params:{pagina,tamanio:20}});}
 consultar(id:string,cursor?:{despues:number}|{antes:number}){return this.http.get<HistorialChat>(this.ruta(id),{params:cursor||{}});}
 enviar(id:string,mensajeId:string,contenido:string){return this.http.post<{mensaje:Mensaje;nuevo:boolean}>(`${this.ruta(id)}/mensajes`,{mensajeId,contenido});}
}
