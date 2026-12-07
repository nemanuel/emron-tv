import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'NAV.CHANNELS',
    loadComponent: () => import('./channels/channels.component').then((m) => m.ChannelsComponent),
  },
  {
    path: 'favorites',
    title: 'NAV.FAVORITES',
    loadComponent: () =>
      import('./favorites/favorites.component').then((m) => m.FavoritesComponent),
  },
  {
    path: 'watch/:id',
    title: 'PLAYER.WATCH',
    loadComponent: () => import('./player/player.component').then((m) => m.PlayerComponent),
  },
  {
    path: 'about',
    title: 'NAV.ABOUT',
    loadComponent: () => import('./about/about.component').then((m) => m.AboutComponent),
  },
  {
    path: 'settings',
    title: 'NAV.SETTINGS',
    loadComponent: () => import('./settings/settings.component').then((m) => m.SettingsComponent),
  },
  // Links from when the channel list lived at /channels.
  { path: 'channels', redirectTo: '' },
  { path: '**', redirectTo: '' },
];
