import { User } from '../types';

const USERS_KEY = 'hoshi_users_db_v1';
const CURRENT_USER_KEY = 'hoshi_current_user_v1';
const GUEST_COUNT_KEY = 'hoshi_guest_msg_count';
const GUEST_LIMIT = 3;

class AuthService {
  // --- Guest Limits ---
  
  getGuestMessageCount(): number {
    return parseInt(localStorage.getItem(GUEST_COUNT_KEY) || '0', 10);
  }

  incrementGuestMessageCount(): void {
    const current = this.getGuestMessageCount();
    localStorage.setItem(GUEST_COUNT_KEY, (current + 1).toString());
  }

  isGuestLimitReached(): boolean {
    return this.getGuestMessageCount() >= GUEST_LIMIT;
  }

  // --- User Management ---

  private getUsers(): User[] {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    } catch {
      return [];
    }
  }

  private saveUsers(users: User[]): void {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  getCurrentUser(): User | null {
    try {
      return JSON.parse(localStorage.getItem(CURRENT_USER_KEY) || 'null');
    } catch {
      return null;
    }
  }

  // --- Auth Actions ---

  async register(name: string, phone: string, password: string): Promise<User> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const users = this.getUsers();
    
    if (users.find(u => u.phone === phone)) {
      throw new Error('این شماره موبایل قبلاً ثبت شده است.');
    }

    const newUser: User = {
      id: Date.now().toString(),
      name,
      phone,
      password, // Note: purely for simulation. Never do this in production.
      createdAt: Date.now(),
      isPro: false
    };

    users.push(newUser);
    this.saveUsers(users);
    this.login(phone, password); // Auto login
    
    return newUser;
  }

  async login(phone: string, password: string): Promise<User> {
    await new Promise(resolve => setTimeout(resolve, 800));

    const users = this.getUsers();
    const user = users.find(u => u.phone === phone && u.password === password);

    if (!user) {
      throw new Error('شماره موبایل یا رمز عبور اشتباه است.');
    }

    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    return user;
  }

  logout(): void {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
}

export const authService = new AuthService();