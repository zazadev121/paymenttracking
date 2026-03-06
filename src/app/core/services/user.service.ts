import { Injectable, signal, inject, computed } from '@angular/core';
import { StorageService } from './storage.service';
import { UserProfile } from '../models/app.models';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private storage = inject(StorageService);
  
  // Signals for state
  currentUser = signal<UserProfile | null>(this.storage.getItem<UserProfile>('user'));

  isRegistered = computed(() => !!this.currentUser());

  saveUser(name: string): void {
    const newUser: UserProfile = {
      id: crypto.randomUUID(),
      name: name.trim(),
      createdAt: new Date().toISOString()
    };
    this.currentUser.set(newUser);
    this.storage.setItem('user', newUser);
  }

  logout(): void {
    this.currentUser.set(null);
    this.storage.removeItem('user');
  }

  updateProfile(name: string): void {
    const current = this.currentUser();
    if (current) {
      const updated = { ...current, name: name.trim() };
      this.currentUser.set(updated);
      this.storage.setItem('user', updated);
    }
  }
}
