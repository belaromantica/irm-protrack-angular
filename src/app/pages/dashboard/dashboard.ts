import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService, User, Project, Task, Attachment, TimeSession } from '../../services/auth.service';

type TaskStatus = 'to-learn' | 'practicing' | 'in-progress' | 'mastered';

interface Column {
  title: string;
  status: TaskStatus;
}

interface PredefinedSkill {
  id: string;
  name: string;
  domain: string;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
  standalone: true,
  imports: [CommonModule]
})
export class DashboardComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  selectedProject: Project | null = null;
  projects: Project[] = [];

  // ===== TIME TRACKING =====
  private timer: any;
  currentSessionTime: string = '0 s';
  showHistoryModal: boolean = false;
  showLogoutConfirm: boolean = false;
  showHelpModal: boolean = false;
  showUserModal: boolean = false;

  getProjectLabel(name: string): string {
    switch (name) {
      case 'Programming':
        return 'Programmation';
      case 'Networks':
        return 'Réseaux';
      case 'Multimedia':
        return 'Multimédia';
      case 'Programmation':
        return 'Programmation';
      case 'Réseaux':
        return 'Réseaux';
      case 'Multimédia':
        return 'Multimédia';
      default:
        return name;
    }
  }

  columns: Column[] = [
    { title: 'À apprendre', status: 'to-learn' },
    { title: 'En pratique', status: 'practicing' },
    { title: 'En cours', status: 'in-progress' },
    { title: 'Maîtrisé', status: 'mastered' }
  ];

  predefinedSkills: PredefinedSkill[] = [
    { id: 'p1', name: 'HTML/CSS5', domain: 'Programmation' },
    { id: 'p2', name: 'JavaScript', domain: 'Programmation' },
    { id: 'p3', name: 'PHP OOP', domain: 'Programmation' },
    { id: 'p4', name: 'Python', domain: 'Programmation' },
    { id: 'p5', name: 'Angular', domain: 'Programmation' },
    { id: 'n1', name: 'TCP/IP', domain: 'Réseaux' },
    { id: 'n2', name: 'Modèle OSI', domain: 'Réseaux' },
    { id: 'n3', name: 'Routage & Commutation', domain: 'Réseaux' },
    { id: 'n4', name: 'Sécurité Réseau', domain: 'Réseaux' },
    { id: 'm1', name: 'Traitement numérique d\'images', domain: 'Multimédia' },
    { id: 'm2', name: 'Traitement numérique du son', domain: 'Multimédia' },
    { id: 'm3', name: 'Projets multimédia', domain: 'Multimédia' },
    { id: 'm4', name: 'Multimedia Databases', domain: 'Multimédia' },
    { id: 'm5', name: 'Image Databases', domain: 'Multimédia' },
    { id: 'm6', name: 'Performance evaluation', domain: 'Multimédia' }
  ];

  showSkillSelector = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();

    if (this.currentUser) {
      this.projects = this.currentUser.data.projects;
      if (this.projects.length > 0) {
        this.selectedProject = this.projects[0];
      }

      // Initialiser timeSessions si nécessaire
      if (!this.currentUser.data.timeSessions) {
        this.currentUser.data.timeSessions = [];
      }

      // Vérifier si une session est déjà en cours, sinon en démarrer une nouvelle
      if (!this.currentUser.data.currentSessionStart) {
        this.currentUser.data.currentSessionStart = Date.now();
        this.authService.saveUserData(this.currentUser.data);
      }

      // Calculer et afficher le temps immédiatement
      this.updateCurrentSessionTime();

      // Puis démarrer le timer
      this.startTimer();
    }
  }

  ngOnDestroy(): void {
    // Sauvegarder la session avant de quitter
    this.saveCurrentSession();
    this.stopTimer();
  }

  // ===== TIME LOGIC =====
  private updateCurrentSessionTime(): void {
    if (!this.currentUser || !this.currentUser.data.currentSessionStart) return;

    const elapsedSeconds = Math.floor((Date.now() - this.currentUser.data.currentSessionStart) / 1000);
    this.currentSessionTime = this.formatTime(elapsedSeconds);
  }

  private startTimer(): void {
    this.timer = setInterval(() => {
      this.updateCurrentSessionTime();
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }

  private saveCurrentSession(): void {
    if (!this.currentUser || !this.currentUser.data.currentSessionStart) return;

    const elapsedSeconds = Math.floor((Date.now() - this.currentUser.data.currentSessionStart) / 1000);

    if (elapsedSeconds > 0) {
      const session: TimeSession = {
        date: new Date().toISOString(),
        seconds: elapsedSeconds,
        formatted: this.formatTime(elapsedSeconds)
      };

      if (!this.currentUser.data.timeSessions) {
        this.currentUser.data.timeSessions = [];
      }

      this.currentUser.data.timeSessions.push(session);

      // Réinitialiser le début de session pour la prochaine connexion
      this.currentUser.data.currentSessionStart = undefined;

      this.authService.saveUserData(this.currentUser.data);
    }
  }

  private formatTime(seconds: number): string {
    if (seconds < 60) {
      return `${seconds} s`;
    }

    if (seconds < 3600) {
      const minutes = Math.floor(seconds / 60);
      const secs = seconds % 60;
      if (secs > 0) {
        return `${minutes} min ${secs} s`;
      }
      return `${minutes} min`;
    }

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (minutes > 0) {
      return `${hours} h ${minutes} min`;
    }
    return `${hours} h`;
  }

  toggleHistoryModal(): void {
    this.showHistoryModal = !this.showHistoryModal;
  }

  getHistorySessions(): TimeSession[] {
    if (!this.currentUser?.data.timeSessions) return [];
    // Retourner les sessions du plus récent au plus ancien
    return [...this.currentUser.data.timeSessions].reverse();
  }

  getTotalSessions(): number {
    return this.currentUser?.data.timeSessions?.length || 0;
  }

  getTotalTimeAllSessions(): string {
    if (!this.currentUser?.data.timeSessions) return '0 s';
    const totalSeconds = this.currentUser.data.timeSessions.reduce((sum, session) => sum + session.seconds, 0);
    return this.formatTime(totalSeconds);
  }

  getAverageTimePerSession(): string {
    const total = this.getTotalSessions();
    if (total === 0) return '0 s';

    const totalSeconds = this.currentUser!.data.timeSessions!.reduce((sum, session) => sum + session.seconds, 0);
    const avgSeconds = Math.floor(totalSeconds / total);
    return this.formatTime(avgSeconds);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // ===== NOUVELLES FONCTIONS POUR LES ICÔNES =====
  showHelp(): void {
    this.showHelpModal = true;
  }

  closeHelpModal(): void {
    this.showHelpModal = false;
  }

  showUserMenu(): void {
    this.showUserModal = true;
  }

  closeUserModal(): void {
    this.showUserModal = false;
  }

  // ===== APP LOGIC =====
  selectProject(project: Project): void {
    this.selectedProject = project;
  }

  logout(): void {
    this.showLogoutConfirm = true;
  }

  confirmLogout(): void {
    // Sauvegarder la session avant déconnexion
    this.saveCurrentSession();
    this.stopTimer();
    this.authService.logout();
    this.router.navigate(['']);
  }

  cancelLogout(): void {
    this.showLogoutConfirm = false;
  }

  getTasksByStatus(status: TaskStatus): Task[] {
    if (!this.selectedProject) return [];
    return this.selectedProject.tasks.filter(task => task.status === status);
  }

  toggleSkillSelector(): void {
    this.showSkillSelector = !this.showSkillSelector;
  }

  getAvailableSkills(): PredefinedSkill[] {
    if (!this.selectedProject) return [];

    const projectDomain = this.getProjectLabel(this.selectedProject.name);
    const domainSkills = this.predefinedSkills.filter(s => s.domain === projectDomain);
    const existingTaskTitles = this.selectedProject.tasks.map(t => t.title);

    return domainSkills.filter(s => !existingTaskTitles.includes(s.name));
  }

  addSkill(skill: PredefinedSkill): void {
    if (!this.selectedProject) return;
    const newTask: Task = {
      id: Date.now().toString(),
      title: skill.name,
      status: 'to-learn',
      priority: 'medium',
      attachments: []
    };
    this.selectedProject.tasks.push(newTask);
    this.showSkillSelector = false;
    this.saveAndRefresh();
  }

  moveTask(task: Task, direction: 'next' | 'prev'): void {
    const statusOrder: TaskStatus[] = ['to-learn', 'practicing', 'in-progress', 'mastered'];
    const currentIndex = statusOrder.indexOf(task.status);

    if (direction === 'next' && currentIndex < statusOrder.length - 1) {
      task.status = statusOrder[currentIndex + 1];
    } else if (direction === 'prev' && currentIndex > 0) {
      task.status = statusOrder[currentIndex - 1];
    }

    this.saveAndRefresh();
  }

  openFile(file: Attachment): void {
    if (file.url && file.url !== '#') {
      window.open(file.url, '_blank');
    } else {
      alert("Ce fichier est une simulation et n'a pas d'URL réelle.");
    }
  }

  onFileUpload(event: any, task: Task): void {
    const file = event.target.files[0];
    if (file) {
      const fileUrl = URL.createObjectURL(file);
      if (!task.attachments) task.attachments = [];
      task.attachments.push({
        name: file.name,
        url: fileUrl,
        type: file.type
      });
      this.saveAndRefresh();
    }
  }

  removeAttachment(task: Task, index: number): void {
    if (task.attachments) {
      task.attachments.splice(index, 1);
      this.saveAndRefresh();
    }
  }

  private saveAndRefresh(): void {
    if (this.currentUser) {
      this.updateStats();
      this.authService.saveUserData(this.currentUser.data);
    }
  }

  updateStats(): void {
    if (!this.currentUser) return;
    let totalTasks = 0;
    let masteredTasks = 0;
    let inProgressTasks = 0;

    this.currentUser.data.projects.forEach(p => {
      totalTasks += p.tasks.length;
      masteredTasks += p.tasks.filter(t => t.status === 'mastered').length;
      inProgressTasks += p.tasks.filter(
        t => t.status === 'in-progress' || t.status === 'practicing'
      ).length;
    });

    this.currentUser.data.skillsLearned = masteredTasks;
    this.currentUser.data.skillsInProgress = inProgressTasks;
    this.currentUser.data.skillOverviewPercentage =
      totalTasks > 0 ? Math.round((masteredTasks / totalTasks) * 100) : 0;
  }
}
