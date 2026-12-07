import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Channels · Emron TV',
    loadComponent: () => import('./channels/channels.component').then((m) => m.ChannelsComponent),
  },
  {
    path: 'favorites',
    title: 'Favorites · Emron TV',
    loadComponent: () =>
      import('./favorites/favorites.component').then((m) => m.FavoritesComponent),
  },
  {
    path: 'watch/:id',
    title: 'Watch · Emron TV',
    loadComponent: () => import('./player/player.component').then((m) => m.PlayerComponent),
  },
  // Links from when the channel list lived at /channels.
  { path: 'channels', redirectTo: '' },
  { path: '**', redirectTo: '' },
];
