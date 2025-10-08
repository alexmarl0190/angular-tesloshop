import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@auth/services/auth.service';

@Component({
  selector: 'app-register-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register-page.component.html',
})
export class RegisterPageComponent {
  authService = inject(AuthService);
  router = inject(Router);

  fb = inject(FormBuilder);
  hasError = signal(false);
  isPosting = signal(false);

  RegisterForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    Username: ['', Validators.required]
  });

  onSubmit() {
    if (this.RegisterForm.invalid) {
      this.hasError.set(true);
      setTimeout(() => {
        this.hasError.set(false);
      }, 2000);
      return;
    }

    const {email = '', password = '', Username = ''} = this.RegisterForm.value;

    this.authService
    .Register(email!, password!, Username!)
    .subscribe((isAuthenticated) => {
      if(isAuthenticated){
        this.router.navigateByUrl('/')
        return;
      }

      this.hasError.set(true);
    });


    console.log(this.RegisterForm.value);

  }
}
