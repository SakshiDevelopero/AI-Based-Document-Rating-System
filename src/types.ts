import { ReactElement } from 'react';

export interface SidebarItem {
  title: string;
  icon?: React.ElementType;
  path?: string;
  children?: SidebarItem[];
}

export interface SidebarProps {
  items: SidebarItem[];
  isOpen: boolean;
  onClose?: () => void;
}

export interface User {
  email: string;
  password: string;
  type: 'student' | 'staff' | 'admin';
}
