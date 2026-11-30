import type { TRole } from './types';

export class Role {
  public roles: TRole[];

  public constructor(roles: TRole[]) {
    this.roles = roles;
  }

  public getRoleByCode(code: string): TRole | undefined {
    return this.roles.find((role) => role.code === code);
  }

  public isUser(): boolean {
    return !!this.getRoleByCode('user');
  }

  public isPsychologist(): boolean {
    return !!this.getRoleByCode('psychologist');
  }

  public isAdmin(): boolean {
    return !!this.getRoleByCode('admin');
  }

  public isContentManager(): boolean {
    return !!this.getRoleByCode('content_manager');
  }

  public isStaff(): boolean {
    return this.isPsychologist() || this.isAdmin() || this.isContentManager();
  }
}
