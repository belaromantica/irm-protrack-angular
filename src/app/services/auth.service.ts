



import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, of, throwError } from 'rxjs';

export interface Attachment {
  name: string;
  url: string;
  type: string;
}

export interface Task {
  id: string;
  title: string;
  status: 'to-learn' | 'practicing' | 'in-progress' | 'mastered';
  priority: 'low' | 'medium' | 'high';
  attachments?: Attachment[];
}

export interface Project {
  id: string;
  name: string;
  icon: string;
  tasks: Task[];
}

export interface TimeSession {
  date: string;
  seconds: number;
  formatted: string;
}

export interface UserData {
  projects: Project[];
  skillOverviewPercentage: number;
  skillsLearned: number;
  skillsInProgress: number;
  totalSeconds: number;
  totalHours: string;
  timeSessions?: TimeSession[];
  currentSessionStart?: number;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  password?: string;
  data: UserData;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUser: User | null = null;
  private isBrowser: boolean;
  private USERS_KEY = 'protrack_users';
  private CURRENT_USER_KEY = 'protrack_current_user';

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
    if (this.isBrowser) {
      const savedUser = localStorage.getItem(this.CURRENT_USER_KEY);
      if (savedUser) {
        this.currentUser = JSON.parse(savedUser);
      }
    }
  }

  private getAllUsers(): User[] {
    if (!this.isBrowser) return [];
    const users = localStorage.getItem(this.USERS_KEY);
    return users ? JSON.parse(users) : [];
  }

  private saveUsers(users: User[]): void {
    if (this.isBrowser) {
      localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    }
  }

  isAuthenticated(): boolean {
    return this.currentUser !== null;
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  saveUserData(data: UserData): void {
    if (!this.currentUser || !this.isBrowser) return;

    this.currentUser.data = data;
    localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(this.currentUser));

    const users = this.getAllUsers();
    const index = users.findIndex(u => u.email === this.currentUser?.email);
    if (index !== -1) {
      users[index].data = data;
      this.saveUsers(users);
    }
  }

  login(email: string, password: string): Observable<User> {
    const users = this.getAllUsers();
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
      // Initialiser une nouvelle session
      user.data.currentSessionStart = Date.now();
      this.currentUser = user;
      if (this.isBrowser) {
        localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
      }
      // Sauvegarder dans la liste des users
      const userIndex = users.findIndex(u => u.email === email);
      if (userIndex !== -1) {
        users[userIndex] = user;
        this.saveUsers(users);
      }
      return of(user);
    }
    return throwError(() => new Error('Email ou mot de passe incorrect'));
  }

  signup(email: string, fullName: string, password: string): Observable<User> {
    const users = this.getAllUsers();
    if (users.find(u => u.email === email)) {
      return throwError(() => new Error('Cet email est déjà utilisé'));
    }

    const newUser: User = {
      id: Date.now().toString(),
      fullName,
      email,
      password,
      data: this.getInitialUserData()
    };

    // Initialiser une nouvelle session
    newUser.data.currentSessionStart = Date.now();

    users.push(newUser);
    this.saveUsers(users);

    this.currentUser = newUser;
    if (this.isBrowser) {
      localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(newUser));
    }
    return of(newUser);
  }

  logout(): void {
    this.currentUser = null;
    if (this.isBrowser) {
      localStorage.removeItem(this.CURRENT_USER_KEY);
    }
  }

  private getInitialUserData(): UserData {
    return {
      projects: [
        { id: '1', name: 'Programmation', icon: '💻', tasks: [] },
        { id: '2', name: 'Réseaux', icon: '🌐', tasks: [] },
        { id: '3', name: 'Multimédia', icon: '🎨', tasks: [] }
      ],
      skillOverviewPercentage: 0,
      skillsLearned: 0,
      skillsInProgress: 0,
      totalSeconds: 0,
      totalHours: '0 s',
      timeSessions: []
    };
  }
}
