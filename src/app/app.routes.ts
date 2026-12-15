import { inject } from '@angular/core';
import { AuthService } from './core/auth/auth.service';
import { adminGuard } from './core/guards/admin.guard';
import { chatGuard } from './core/guards/chat.guard';
import { docenteGuard } from './core/guards/docente.guard';
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { comisionGuard } from './core/guards/comision.guard';
import { secretariaGuard } from './core/guards/secretaria.guard';
import { estudianteGuard } from './core/guards/estudiante.guard';
export const routes:Routes=[
 {path:'registro',loadComponent:()=>import('./features/autenticacion/registro.component').then(m=>m.RegistroComponent)},
 {path:'login',loadComponent:()=>import('./features/autenticacion/login.component').then(m=>m.LoginComponent)},
 {path:'',canActivate:[authGuard],canActivateChild:[authGuard],loadComponent:()=>import('./core/layout/shell.component').then(m=>m.ShellComponent),children:[
  {path:'expedientes',pathMatch:'full',redirectTo:()=>({DOCENTE:'/docente/informes',ESTUDIANTE:'/mis-solicitudes',COMISION:'/comision/expedientes',SECRETARIA:'/secretaria/expedientes',ADMINISTRADOR:'/admin/operar'} as Record<string,string>)[inject(AuthService).session()?.rol||'']||'/inicio'},
  {path:'admin/operar',canActivate:[adminGuard],loadComponent:()=>import('./features/usuarios/operar.component').then(m=>m.OperarComponent)},
  {path:'admin/usuarios',canActivate:[adminGuard],loadComponent:()=>import('./features/usuarios/usuarios.component').then(m=>m.UsuariosComponent)},
  {path:'cambiar-clave',loadComponent:()=>import('./features/usuarios/cambiar-clave.component').then(m=>m.CambiarClaveComponent)},
  {path:'chat',canActivate:[chatGuard],loadComponent:()=>import('./features/chat/chat.component').then(m=>m.ChatComponent)},
  {path:'chat/:id',canActivate:[chatGuard],loadComponent:()=>import('./features/chat/chat.component').then(m=>m.ChatComponent)},
  {path:'mis-solicitudes',canActivate:[estudianteGuard],loadComponent:()=>import('./features/seguimiento/mis-solicitudes.component').then(m=>m.MisSolicitudesComponent)},
  {path:'mis-solicitudes/:id',canActivate:[estudianteGuard],loadComponent:()=>import('./features/seguimiento/mis-solicitudes.component').then(m=>m.MisSolicitudesComponent)},
  {path:'constancias',canActivate:[estudianteGuard],loadComponent:()=>import('./features/constancias/mis-constancias.component').then(m=>m.MisConstanciasComponent)},
  {path:'constancias/:id',canActivate:[estudianteGuard],loadComponent:()=>import('./features/constancias/mis-constancias.component').then(m=>m.MisConstanciasComponent)},
  {path:'secretaria/constancias',canActivate:[secretariaGuard],loadComponent:()=>import('./features/constancias/constancias-secretaria.component').then(m=>m.ConstanciasSecretariaComponent)},
  {path:'secretaria/constancias/:id',canActivate:[secretariaGuard],loadComponent:()=>import('./features/constancias/constancias-secretaria.component').then(m=>m.ConstanciasSecretariaComponent)},
  {path:'comision/validaciones',canActivate:[comisionGuard],data:{secretaria:false},loadComponent:()=>import('./features/validacion/bandeja-validaciones.component').then(m=>m.BandejaValidacionesComponent)},
  {path:'secretaria/validaciones',canActivate:[secretariaGuard],data:{secretaria:true},loadComponent:()=>import('./features/validacion/bandeja-validaciones.component').then(m=>m.BandejaValidacionesComponent)},
  {path:'secretaria/validaciones/:id',canActivate:[secretariaGuard],data:{secretaria:true},loadComponent:()=>import('./features/validacion/bandeja-validaciones.component').then(m=>m.BandejaValidacionesComponent)},
  {path:'secretaria/subsanaciones',canActivate:[secretariaGuard],data:{docente:false},loadComponent:()=>import('./features/subsanacion/bandeja-subsanaciones.component').then(m=>m.BandejaSubsanacionesComponent)},
  {path:'comision/subsanaciones',canActivate:[comisionGuard],data:{docente:true},loadComponent:()=>import('./features/subsanacion/bandeja-subsanaciones.component').then(m=>m.BandejaSubsanacionesComponent)},
  {path:'secretaria/observaciones',canActivate:[secretariaGuard],data:{secretaria:true},loadComponent:()=>import('./features/observaciones/observaciones.component').then(m=>m.ObservacionesComponent)},
  {path:'secretaria/observaciones/:id',canActivate:[secretariaGuard],data:{secretaria:true},loadComponent:()=>import('./features/observaciones/observaciones.component').then(m=>m.ObservacionesComponent)},
  {path:'mis-observaciones',canActivate:[estudianteGuard],data:{secretaria:false},loadComponent:()=>import('./features/observaciones/observaciones.component').then(m=>m.ObservacionesComponent)},
  {path:'mis-observaciones/:id',canActivate:[estudianteGuard],data:{secretaria:false},loadComponent:()=>import('./features/observaciones/observaciones.component').then(m=>m.ObservacionesComponent)},
  {path:'revision-ia',canActivate:[docenteGuard],loadComponent:()=>import('./features/revision-ia/inicio-ia.component').then(m=>m.InicioIaComponent)},
  {path:'docente/informes/:id',canActivate:[docenteGuard],loadComponent:()=>import('./features/evaluacion/revisar-informe-page.component').then(m=>m.RevisarInformePageComponent)},
  {path:'docente/informes',canActivate:[docenteGuard],loadComponent:()=>import('./features/evaluacion/informes-docente.component').then(m=>m.InformesDocenteComponent)},
  {path:'comision/expedientes',canActivate:[comisionGuard],loadComponent:()=>import('./features/comision/expedientes.component').then(m=>m.ExpedientesComisionComponent)},
  {path:'comision/expedientes/:id',canActivate:[comisionGuard],loadComponent:()=>import('./features/comision/expedientes.component').then(m=>m.ExpedientesComisionComponent)},
  {path:'secretaria/expedientes',canActivate:[secretariaGuard],loadComponent:()=>import('./features/secretaria/bandeja.component').then(m=>m.BandejaSecretariaComponent)},
  {path:'secretaria/expedientes/:id',canActivate:[secretariaGuard],loadComponent:()=>import('./features/secretaria/revision.component').then(m=>m.RevisionRequisitosComponent)},
  {path:'solicitudes/nueva',canActivate:[estudianteGuard],loadComponent:()=>import('./features/solicitudes/solicitud.component').then(m=>m.SolicitudComponent)},
  {path:'solicitudes/:id',canActivate:[estudianteGuard],loadComponent:()=>import('./features/solicitudes/solicitud.component').then(m=>m.SolicitudComponent)},
  {path:'requisitos',canActivate:[estudianteGuard],loadComponent:()=>import('./features/requisitos/requisitos.component').then(m=>m.RequisitosComponent)},
  {path:'evaluaciones',pathMatch:'full',redirectTo:()=>({DOCENTE:'/docente/informes',COMISION:'/comision/expedientes',ADMINISTRADOR:'/admin/operar'} as Record<string,string>)[inject(AuthService).session()?.rol||'']||'/inicio'},
  {path:'inicio',loadComponent:()=>import('./features/inicio/inicio.component').then(m=>m.InicioComponent)},
  ...[





   ['notificaciones','Notificaciones','Aquí se mostrarán avisos de asignaciones, mensajes, revisiones y constancias.']
  ].map(([path,title,description])=>({path,data:{title,description},loadComponent:()=>import('./shared/components/pendiente.component').then(m=>m.PendienteComponent)})),
  {path:'',pathMatch:'full',redirectTo:'inicio'}
 ]},
 {path:'**',redirectTo:'inicio'}
];
