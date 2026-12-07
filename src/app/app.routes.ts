import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'channels' },
  {
    path: 'channels',
    title: 'Channels · Emron IPTV Player',
    loadComponent: () => import('./channels/channels.component').then((m) => m.ChannelsComponent),
  },
  {
    path: 'favorites',
    title: 'Favorites · Emron IPTV Player',
    loadComponent: () =>
      import('./favorites/favorites.component').then((m) => m.FavoritesComponent),
  },
  {
    path: 'watch/:id',
    title: 'Watch · Emron IPTV Player',
    loadComponent: () => import('./player/player.component').then((m) => m.PlayerComponent),
  },
  { path: '**', redirectTo: 'channels' },
];
