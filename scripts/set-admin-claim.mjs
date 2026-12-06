/**
 * Provisions Chennappan's single admin account and assigns server-verified admin custom claims.
 * Run locally using a Firebase Service Account JSON (NEVER commit service account keys or passwords!).
 *
 * Usage (create/update password + set admin claim in one step):
 *   $env:GOOGLE_APPLICATION_CREDENTIALS="C:\secure\serviceAccountKey.json"
 *   $env:ADMIN_PASSWORD="<your-password>"
 *   node scripts/set-admin-claim.mjs chennaoct111020@gmail.com
 */
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const requireFromFunctions = createRequire(resolve(__dirname, '../functions/package.json'));
const { initializeApp, applicationDefault } = requireFromFunctions('firebase-admin/app');
const { getAuth } = requireFromFunctions('firebase-admin/auth');

const targetEmail = (process.argv[2] || 'chennaoct111020@gmail.com').trim().toLowerCase();
const adminPassword = process.env['ADMIN_PASSWORD'];

if (targetEmail !== 'chennaoct111020@gmail.com') {
  console.error('Refused: Only chennaoct111020@gmail.com is permitted as admin.');
  process.exit(1);
}

initializeApp({
  credential: applicationDefault(),
  projectId: 'chennappansportfolio'
});

const auth = getAuth();

async function run() {
  let user;
  try {
    user = await auth.getUserByEmail(targetEmail);
    const updates = { emailVerified: true };
    if (adminPassword) {
      updates.password = adminPassword;
    }
    user = await auth.updateUser(user.uid, updates);
    console.log(`Updated existing user ${user.email} (uid: ${user.uid}).`);
  } catch (err) {
    if (err.code === 'auth/user-not-found') {
      if (!adminPassword) {
        throw new Error(
          'User does not exist yet. Set $env:ADMIN_PASSWORD before running to create the user.'
        );
      }
      user = await auth.createUser({
        email: targetEmail,
        password: adminPassword,
        emailVerified: true,
        displayName: 'Chennappan'
      });
      console.log(`Created admin user ${user.email} (uid: ${user.uid}).`);
    } else {
      throw err;
    }
  }

  await auth.setCustomUserClaims(user.uid, {
    admin: true,
    role: 'portfolio_admin'
  });

  console.log(`Admin custom claim assigned successfully to ${user.email}.`);
  console.log('Sign out and sign back in at /admin/login to refresh your ID token.');
}

run().catch((err) => {
  console.error('Failed to configure admin account:', err.message);
  process.exit(1);
});
