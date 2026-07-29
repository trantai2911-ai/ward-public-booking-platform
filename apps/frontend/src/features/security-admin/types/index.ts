export interface SystemUser {
  id: string;
  username: string;
  full_name: string;
  email: string;
  roles: string[];
  status: string;
}

export interface SystemRole {
  role_code: string;
  role_name: string;
  permissions: string[];
}
