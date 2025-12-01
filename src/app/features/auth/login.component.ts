import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit {
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  message: string | null = null;
  isSuccess = false;

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      if (params['status'] === 'success') {
        this.message = '¡Conectado a Zoho Analytics con éxito!';
        this.isSuccess = true;
        setTimeout(() => this.router.navigate(['/dashboard']), 1500);
      }
    });
    this.authService.checkAuth().subscribe((isAuth) => {
      if (isAuth) {
        this.router.navigate(['/dashboard']);
      }
    });
  }

  connect() {
    this.authService.login();
  }
}
