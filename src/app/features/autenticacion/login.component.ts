import { Component, inject, signal, ElementRef, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/auth/auth.service';
import { IconComponent } from '../../shared/components/icon.component';

@Component({selector:'app-login',imports:[FormsModule, RouterLink, IconComponent],template:`
<main class="login-shell">
  <section class="intro">
    <a class="brand" href="/login" aria-label="Practia, inicio"><span class="brand-mark"><app-icon name="practia" /></span>practia<span class="brand-dot">.</span></a>
    <p class="eyebrow">TU TALENTO. TU SIGUIENTE PASO.</p>
    <h1>Más cerca de<br>tu <span class="blue-text">futuro<br>profesional.</span></h1>
    <p class="intro-copy">Tus prácticas, en un solo lugar. Presenta tu expediente, conecta con tu docente y avanza hacia tu constancia.</p>
    <div class="journey" aria-label="Etapas de tus prácticas">
      <div><span class="journey-icon"><app-icon name="folder" /></span><span><strong>Presenta</strong><small>Tu expediente</small></span></div><span class="journey-line"></span>
      <div><span class="journey-icon"><app-icon name="review" /></span><span><strong>Revisa</strong><small>Tu informe</small></span></div><span class="journey-line"></span>
      <div><span class="journey-icon"><app-icon name="certificate" /></span><span><strong>Avanza</strong><small>Tu constancia</small></span></div>
    </div>
    <p class="intro-note"><app-icon name="book" /> Un espacio para cada etapa de tus prácticas.</p>
  </section>
  <div class="login-card-wrap"><span class="decor decor-cyan" aria-hidden="true"></span><span class="decor decor-pink" aria-hidden="true"></span>
    <section class="login-card" aria-labelledby="login-title">
      <span class="welcome-icon"><app-icon name="practia" /></span>
      @if(claveActualizada){<p role="status">Contraseña actualizada. Vuelve a ingresar.</p>}<p class="eyebrow">QUÉ BUENO TENERTE AQUÍ</p><h2 id="login-title">Inicia sesión</h2><p class="muted">Ingresa a tu espacio y continúa avanzando.</p>
      <form (ngSubmit)="submit(form)" #form="ngForm" novalidate [attr.aria-busy]="loading()">
        <label for="email">Correo electrónico</label>
        <div class="input-wrap" [class.invalid]="emailField.invalid && (emailField.touched || form.submitted)"><app-icon name="mail" /><input #emailInput #emailField="ngModel" id="email" name="email" type="email" [(ngModel)]="email" (ngModelChange)="error.set('')" required email autocomplete="username" placeholder="tu.correo@universidad.edu.pe" [readOnly]="loading()" [attr.aria-invalid]="emailField.invalid && (emailField.touched || form.submitted)" aria-describedby="email-help"></div>
        <p id="email-help" class="field-help" [class.error]="emailField.invalid && (emailField.touched || form.submitted)">@if(emailField.invalid && (emailField.touched || form.submitted)){ {{emailField.errors?.['required'] ? 'Ingresa tu correo electrónico.' : 'Ingresa un correo válido, como nombre@universidad.edu.pe.'}} } @else { Usa el correo registrado en Practia. }</p>
        <label for="password">Contraseña</label>
        <div class="input-wrap" [class.invalid]="passwordField.invalid && (passwordField.touched || form.submitted)"><app-icon name="lock" /><input #passwordInput #passwordField="ngModel" id="password" name="password" [type]="showPassword() ? 'text' : 'password'" [(ngModel)]="password" (ngModelChange)="error.set('')" required autocomplete="current-password" placeholder="Ingresa tu contraseña" [readOnly]="loading()" [attr.aria-invalid]="passwordField.invalid && (passwordField.touched || form.submitted)" aria-describedby="password-help"><button type="button" class="icon-button" (click)="showPassword.set(!showPassword())" [attr.aria-label]="showPassword() ? 'Ocultar contraseña' : 'Mostrar contraseña'" [attr.aria-pressed]="showPassword()"><app-icon [name]="showPassword() ? 'eyeOff' : 'eye'" /></button></div>
        <p id="password-help" class="field-help error">@if(passwordField.invalid && (passwordField.touched || form.submitted)){Ingresa tu contraseña.}</p>
        @if(error()){<div class="alert error-alert" role="alert"><app-icon name="alert" /><span>{{error()}}</span></div>}
        <button class="login-submit" type="submit" [disabled]="loading()">@if(loading()){<span class="spinner" aria-hidden="true"></span> Ingresando…} @else { Ingresar a mi espacio <app-icon name="arrow" /> }</button>
        <span class="sr-only" role="status" aria-live="polite">{{loading() ? 'Verificando tus credenciales, espera un momento.' : ''}}</span>
      </form>
      <p><a routerLink="/registro">Crear cuenta de estudiante</a></p><div class="login-security"><app-icon name="lock" /><span>Acceso seguro según tu rol</span></div>
    </section>
    <p class="login-caption">Tu próximo gran paso empieza aquí.</p>
  </div>
  <footer class="login-footer"><span>Practia · Prácticas preprofesionales</span><span>Prototipo académico <span class="footer-dot">·</span> Hecho para avanzar</span></footer>
</main>`})
export class LoginComponent {
  private readonly auth=inject(AuthService);
  private readonly router=inject(Router);
  private readonly route=inject(ActivatedRoute);
  private readonly emailInput=viewChild<ElementRef<HTMLInputElement>>('emailInput');
  private readonly passwordInput=viewChild<ElementRef<HTMLInputElement>>('passwordInput');
  readonly claveActualizada=this.route.snapshot.queryParamMap.has('claveActualizada');
  email=''; password='';
  readonly error=signal(''); readonly loading=signal(false); readonly showPassword=signal(false);
  submit(form:NgForm):void {
    if(this.loading()) return;
    this.email=this.email.trim();
    if(form.invalid || !this.email){
      form.control.markAllAsTouched();
      (form.controls['email']?.invalid || !this.email ? this.emailInput() : this.passwordInput())?.nativeElement.focus();
      return;
    }
    this.error.set(''); this.loading.set(true);
    this.auth.login(this.email,this.password).pipe(finalize(()=>this.loading.set(false))).subscribe({
      next:()=>{if(this.auth.session()?.cambiarPassword){void this.router.navigateByUrl('/cambiar-clave');return;}const target=this.route.snapshot.queryParamMap.get('returnUrl')||'';void this.router.navigateByUrl(/^\/(?:notificaciones|revision-ia|admin\/(?:usuarios|operar)|cambiar-clave|chat(?:\/[0-9a-f-]{36})?|mis-solicitudes(?:\/[0-9a-f-]{36})?|constancias(?:\/[0-9a-f-]{36})?|secretaria\/constancias(?:\/[0-9a-f-]{36})?|(?:secretaria|comision)\/validaciones(?:\/[0-9a-f-]{36})?|(?:secretaria|comision)\/subsanaciones|mis-observaciones(?:\/[0-9a-f-]{36})?|secretaria\/observaciones(?:\/[0-9a-f-]{36})?|docente\/informes(?:\/[0-9a-f-]{36})?|solicitudes\/(?:nueva|[0-9a-f-]{36})|(?:secretaria|comision)\/expedientes(?:\/[0-9a-f-]{36})?)$/.test(target)?target:this.auth.session()?.rol==='ADMINISTRADOR'?'/admin/usuarios':'/inicio');},
      error:(e:HttpErrorResponse)=>this.error.set(e.status===401 ? 'El correo o la contraseña no coinciden. Revisa tus datos e intenta de nuevo.' : e.status===429 ? 'Has realizado varios intentos. Espera un momento antes de volver a ingresar.' : e.status===403 ? 'Tu cuenta no tiene acceso. Consulta con el administrador de tu institución.' : 'No pudimos conectar con el servidor. Comprueba tu conexión e intenta nuevamente.')
    });
  }
}
