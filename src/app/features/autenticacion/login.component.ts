import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/auth/auth.service';
@Component({selector:'app-login',imports:[FormsModule],template:`
<main class="login-shell"><section class="intro"><span class="brand">Practia<span>●</span></span><p class="eyebrow">PRÁCTICAS PREPROFESIONALES</p><h1>Un espacio para avanzar en tus prácticas.</h1><p>Presenta tu expediente, coordina la revisión de tu informe y sigue el trámite de tu constancia.</p><div class="steps"><span>01 · Presenta</span><span>02 · Revisa</span><span>03 · Obtén tu constancia</span></div></section>
<section class="login-card"><p class="eyebrow">BIENVENIDO A PRACTIA</p><h2>Inicia sesión</h2><p>Ingresa con tu cuenta para continuar.</p><form (ngSubmit)="submit()" #form="ngForm"><label for="email">Correo electrónico</label><input id="email" name="email" type="email" [(ngModel)]="email" required email autocomplete="username" placeholder="tu.correo@universidad.edu.pe"><label for="password">Contraseña</label><input id="password" name="password" type="password" [(ngModel)]="password" required autocomplete="current-password">@if(error()){<p class="error" role="alert">{{error()}}</p>}<button type="submit" [disabled]="form.invalid || loading()">{{loading()?'Ingresando…':'Ingresar a Practia'}} <span>→</span></button></form><small>Prototipo académico · Acceso según tu rol</small></section></main>`})
export class LoginComponent {
  private readonly auth=inject(AuthService);private readonly router=inject(Router);
  email='';password='';readonly error=signal('');readonly loading=signal(false);
  submit():void {
    if(this.loading())return;this.error.set('');this.loading.set(true);
    this.auth.login(this.email,this.password).pipe(finalize(()=>this.loading.set(false))).subscribe({next:()=>void this.router.navigateByUrl('/inicio'),error:(e:HttpErrorResponse)=>this.error.set(e.status===401?'Correo o contraseña incorrectos.':'No se pudo conectar con el servidor. Intenta nuevamente.')});
  }
}
