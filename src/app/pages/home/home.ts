




import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent implements OnInit, OnDestroy {
  // Contrôle l'affichage de la partie Auth
  showAuth = false;

  activeTab: 'login' | 'signup' = 'login';
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  loginForm!: FormGroup;
  signupForm!: FormGroup;

  // Carrousel d'images
  currentImageIndex = 0;
  carouselInterval: any;
  heroImages = [
    {
      url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      alt: 'Collaboration Tech'
    },
    {
      url: 'https://images.radio-canada.ca/v1/ici-premiere/16x9/grandes-idees-intelligence-artificielle.jpg',
      alt: 'Intelligence Artificielle'
    },
    {
      url: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      alt: 'Programmation'
    },
    {
      url: 'https://wallpapercave.com/wp/wp3708504.png',
      alt: 'multimedia'
    },
    {
      url: 'https://informationage-production.s3.amazonaws.com/uploads/2022/10/AdobeStock_162520456-scaled.jpeg',
      alt: 'coding'
    },
    {
      url: 'https://www.neozone.org/blog/wp-content/uploads/2016/06/mappage-reseau-765x520.jpg',
      alt: 'Réseaux & Infrastructure'
    },
    {
      url: 'https://img.freepik.com/premium-photo/digital-technologies-informatics-programming-hands-programmer-laptop-keyboard_162585-7448.jpg',
      alt: 'Cyber Sécurité'
    },
    {
      url: 'https://www.computersciencedegreehub.com/wp-content/uploads/2023/07/shutterstock_2284126663-scaled.jpg',
      alt: 'Cloud Computing'
    }
  ];

  constructor(
    private authService: AuthService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.initializeForms();
  }

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }

    // Démarrer le carrousel automatique
    this.startCarousel();
  }

  ngOnDestroy(): void {
    // Nettoyer l'intervalle lors de la destruction du composant
    this.stopCarousel();
  }

  /**
   * Démarre le carrousel automatique
   */
  startCarousel(): void {
    this.carouselInterval = setInterval(() => {
      this.nextImage();
    }, 5000); // Change d'image toutes les 5 secondes
  }

  /**
   * Arrête le carrousel
   */
  stopCarousel(): void {
    if (this.carouselInterval) {
      clearInterval(this.carouselInterval);
    }
  }

  /**
   * Passe à l'image suivante
   */
  nextImage(): void {
    this.currentImageIndex = (this.currentImageIndex + 1) % this.heroImages.length;
  }

  /**
   * Passe à l'image précédente
   */
  previousImage(): void {
    this.currentImageIndex = (this.currentImageIndex - 1 + this.heroImages.length) % this.heroImages.length;
  }

  /**
   * Va directement à une image spécifique
   */
  goToImage(index: number): void {
    this.currentImageIndex = index;
  }

  /**
   * Alterne l'affichage du formulaire
   * L'animation est gérée par le CSS pour éviter les erreurs de modules manquants
   */
  toggleAuth(): void {
    this.showAuth = !this.showAuth;
  }

  private initializeForms(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.signupForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });  // Validateur personnalisé ajouté
  }

  // NOUVEAU : Validateur pour vérifier que les mots de passe correspondent
  private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { passwordMismatch: true };
    }
    return null;
  }

  switchTab(tab: 'login' | 'signup'): void {
    this.activeTab = tab;
    this.errorMessage = '';
    this.successMessage = '';
    this.resetForms();
  }

  handleSubmit(): void {
    this.errorMessage = '';
    this.successMessage = '';
    if (this.activeTab === 'login') {
      this.handleLogin();
    } else {
      this.handleSignup();
    }
  }

  private handleLogin(): void {
    if (this.loginForm.invalid) return;
    this.isLoading = true;
    const { email, password } = this.loginForm.value;
    this.authService.login(email, password).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err;
      }
    });
  }

  private handleSignup(): void {
    if (this.signupForm.invalid) return;
    const { email, fullName, password, confirmPassword } = this.signupForm.value;
    if (password !== confirmPassword) {
      this.errorMessage = 'Les mots de passe ne correspondent pas';
      return;
    }
    this.isLoading = true;
    this.authService.signup(email, fullName, password).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err;  // Affiche l'erreur si l'email est déjà utilisé
      }
    });
  }

  private resetForms(): void {
    this.loginForm.reset();
    this.signupForm.reset();
  }

  getLoginControl(name: string) {
    return this.loginForm.get(name);
  }

  getSignupControl(name: string) {
    return this.signupForm.get(name);
  }
}
