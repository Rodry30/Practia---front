import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
export const routes:Routes=[
 {path:'login',loadComponent:()=>import('./features/autenticacion/login.component').then(m=>m.LoginComponent)},
 {path:'',canActivate:[authGuard],loadComponent:()=>import('./core/layout/shell.component').then(m=>m.ShellComponent),children:[
  {path:'inicio',loadComponent:()=>import('./features/inicio/inicio.component').then(m=>m.InicioComponent)},
  ...[
   ['expedientes','Expedientes','Aquí se gestionarán solicitudes, requisitos, derivaciones y validaciones.'],
   ['constancias','Constancias','Aquí se consultarán y descargarán las constancias emitidas.'],
   ['evaluaciones','Evaluación de informes','Aquí se gestionarán versiones, observaciones y conformidad.'],
   ['chat','Conversaciones','Chat privado por informe. Las observaciones formales se registrarán en Evaluación.'],
   ['revision-ia','Asistente de revisión','La IA sugerirá hallazgos sobre una versión específica. El docente conservará la decisión final.'],
   ['notificaciones','Notificaciones','Aquí se mostrarán avisos de asignaciones, mensajes, revisiones y constancias.']
  ].map(([path,title,description])=>({path,data:{title,description},loadComponent:()=>import('./shared/components/pendiente.component').then(m=>m.PendienteComponent)})),
  {path:'',pathMatch:'full',redirectTo:'inicio'}
 ]},
 {path:'**',redirectTo:'inicio'}
];
