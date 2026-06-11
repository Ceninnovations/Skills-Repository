export enum Role {
  SuperAdmin = 'super_admin',
  Admin = 'admin',
  Editor = 'editor',
  Viewer = 'viewer',
}

export enum SkillStatus {
  Draft = 'draft',
  Published = 'published',
  Archived = 'archived',
}

export enum CategoryStatus {
  Active = 'active',
  Disabled = 'disabled',
}

export enum AppStatus {
  Active = 'active',
  Inactive = 'inactive',
}

/** Chad's Picks (right sidebar) can reference either a skill or a Titanium app. */
export enum PickType {
  Skill = 'skill',
  App = 'app',
}
