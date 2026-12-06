import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import { Auth, connectAuthEmulator, getAuth } from 'firebase/auth';
import {
  Database,
  connectDatabaseEmulator,
  getDatabase
} from 'firebase/database';
import {
  Firestore,
  connectFirestoreEmulator,
  getFirestore
} from 'firebase/firestore';
import {
  Functions,
  connectFunctionsEmulator,
  getFunctions
} from 'firebase/functions';
import {
  FirebaseStorage,
  connectStorageEmulator,
  getStorage
} from 'firebase/storage';
import { Analytics, getAnalytics, isSupported, setAnalyticsCollectionEnabled } from 'firebase/analytics';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class FirebaseClientService {
  private readonly platformId = inject(PLATFORM_ID);
  readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly app: FirebaseApp;
  readonly auth: Auth;
  readonly firestore: Firestore;
  readonly rtdb: Database;
  readonly storage: FirebaseStorage;
  readonly functions: Functions;
  private analyticsInstance: Analytics | null = null;
  private analyticsInitPromise: Promise<Analytics | null> | null = null;
  private emulatorsConnected = false;

  constructor() {
    this.app = getApps().length > 0 ? getApps()[0] : initializeApp(environment.firebase);
    this.auth = getAuth(this.app);
    this.firestore = getFirestore(this.app);
    this.rtdb = getDatabase(this.app);
    this.storage = getStorage(this.app);
    this.functions = getFunctions(this.app, 'us-central1');

    if (this.isBrowser && environment.useEmulators && !this.emulatorsConnected) {
      connectAuthEmulator(this.auth, 'http://127.0.0.1:9099', { disableWarnings: true });
      connectFirestoreEmulator(this.firestore, '127.0.0.1', 8080);
      connectDatabaseEmulator(this.rtdb, '127.0.0.1', 9000);
      connectStorageEmulator(this.storage, '127.0.0.1', 9199);
      connectFunctionsEmulator(this.functions, '127.0.0.1', 5001);
      this.emulatorsConnected = true;
    }

    if (this.isBrowser && environment.appCheckSiteKey) {
      try {
        initializeAppCheck(this.app, {
          provider: new ReCaptchaV3Provider(environment.appCheckSiteKey),
          isTokenAutoRefreshEnabled: true
        });
      } catch {
        // App Check already initialized or blocked in local dev
      }
    }
  }

  async getAnalyticsInstance(consentGranted: boolean): Promise<Analytics | null> {
    if (!this.isBrowser || !environment.firebase.measurementId) {
      return null;
    }

    if (this.analyticsInstance) {
      setAnalyticsCollectionEnabled(this.analyticsInstance, consentGranted);
      return consentGranted ? this.analyticsInstance : null;
    }

    if (!this.analyticsInitPromise) {
      this.analyticsInitPromise = isSupported()
        .then((supported) => {
          if (!supported) {
            return null;
          }
          const instance = getAnalytics(this.app);
          setAnalyticsCollectionEnabled(instance, consentGranted);
          this.analyticsInstance = instance;
          return instance;
        })
        .catch(() => null);
    }

    const resolved = await this.analyticsInitPromise;
    return consentGranted ? resolved : null;
  }
}
