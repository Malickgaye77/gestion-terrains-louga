import { Routes } from '@angular/router';
import { authGuard, inviteGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { ROLE_ADMINISTRATEUR, ROLE_AGENT_COMMUNAL, ROLE_RESPONSABLE } from './core/config/api.config';

export const routes: Routes = [
  {
    path: 'connexion',
    canActivate: [inviteGuard],
    title: 'Connexion',
    loadComponent: () => import('./pages/login/login').then((m) => m.LoginComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layouts/admin-layout/admin-layout').then((m) => m.AdminLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'tableau-de-bord' },
      { path: 'tableau-de-bord', data: { titre: 'Tableau de bord' }, loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardComponent) },
      { path: 'terrains', canActivate: [roleGuard(ROLE_AGENT_COMMUNAL)], data: { titre: 'Gestion des terrains' }, loadComponent: () => import('./pages/terrains/terrains').then((m) => m.TerrainsComponent) },
      { path: 'carte', canActivate: [roleGuard(ROLE_AGENT_COMMUNAL)], data: { titre: 'Carte des terrains' }, loadComponent: () => import('./pages/carte/carte-terrains').then((m) => m.CarteTerrainsComponent) },
      { path: 'proprietaires', canActivate: [roleGuard(ROLE_AGENT_COMMUNAL)], data: { titre: 'Gestion des propriétaires' }, loadComponent: () => import('./pages/proprietaires/proprietaires').then((m) => m.ProprietairesComponent) },
      { path: 'transactions', canActivate: [roleGuard(ROLE_AGENT_COMMUNAL, ROLE_RESPONSABLE)], data: { titre: 'Gestion des transactions' }, loadComponent: () => import('./pages/transactions/transactions').then((m) => m.TransactionsComponent) },
      { path: 'utilisateurs', canActivate: [roleGuard(ROLE_ADMINISTRATEUR)], data: { titre: 'Gestion des utilisateurs' }, loadComponent: () => import('./pages/utilisateurs/utilisateurs').then((m) => m.UtilisateursComponent) },
      { path: 'roles', canActivate: [roleGuard(ROLE_ADMINISTRATEUR)], data: { titre: 'Gestion des rôles' }, loadComponent: () => import('./pages/roles/roles').then((m) => m.RolesComponent) },
      { path: 'documents', canActivate: [roleGuard(ROLE_AGENT_COMMUNAL)], data: { titre: 'Gestion des documents' }, loadComponent: () => import('./pages/documents/documents').then((m) => m.DocumentsComponent) },
      { path: 'journal', canActivate: [roleGuard(ROLE_ADMINISTRATEUR)], data: { titre: "Journal d'activité" }, loadComponent: () => import('./pages/journal/journal').then((m) => m.JournalComponent) },
    ],
  },
  { path: '**', redirectTo: 'tableau-de-bord' },
];
