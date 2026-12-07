import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

// Links from before clean URLs looked like .../#/watch/<id>; turn them into .../watch/<id>.
if (location.hash.startsWith('#/')) {
  history.replaceState(null, '', new URL(location.hash.slice(2), document.baseURI).href);
}

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));
