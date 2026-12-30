import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, Timestamp } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import {
  DEFAULT_EXPERIENCES,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SKILLS,
} from '../packages/shared/src/data/portfolioData';

const firebaseConfig = {
  apiKey: 'AIzaSyAbBTrRj_2XxOJ4fyTslTpVgbn5whn9L5U',
  authDomain: 'ahmad-eliwi-portfolio.firebaseapp.com',
  projectId: 'ahmad-eliwi-portfolio',
  storageBucket: 'ahmad-eliwi-portfolio.firebasestorage.app',
  messagingSenderId: '859239053472',
  appId: '1:859239053472:web:d771c87019a41b449171c5',
  measurementId: 'G-WTZEZ1N2TP',
};

const app  = initializeApp(firebaseConfig);
const db   = getFirestore(app);
const auth = getAuth(app);

// ── Set SEED_EMAIL and SEED_PASS env vars before running ──────────────────
// Example: $env:SEED_EMAIL="your@email.com"; $env:SEED_PASS="pass"; pnpm seed
const ADMIN_EMAIL = process.env.SEED_EMAIL ?? '';
const ADMIN_PASS  = process.env.SEED_PASS  ?? '';

async function upsert(col: string, id: string, data: object) {
  await setDoc(doc(db, col, id), data, { merge: false });
}

async function seed() {
  if (!ADMIN_EMAIL || !ADMIN_PASS) {
    throw new Error(
      'Set SEED_EMAIL and SEED_PASS env vars before running the seed.\n' +
      'Example (PowerShell):\n' +
      '  $env:SEED_EMAIL="your@email.com"; $env:SEED_PASS="yourPass"; pnpm seed'
    );
  }

  console.log('Authenticating...');
  await signInWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASS);
  console.log('   Authenticated\n');

  console.log('Seeding Firestore with Ahmad Eliwi portfolio data...\n');

  console.log('Seeding profile...');
  await upsert('profile', 'main', DEFAULT_PROFILE);
  console.log('   Profile seeded\n');

  console.log('Seeding projects...');
  for (const { id, ...data } of DEFAULT_PROJECTS) {
    await upsert('projects', id, { ...data, createdAt: Timestamp.now() });
    console.log(`   ${data.title}`);
  }
  console.log();

  console.log('Seeding experiences...');
  for (const { id, ...data } of DEFAULT_EXPERIENCES) {
    await upsert('experiences', id, data);
    console.log(`   ${data.role} @ ${data.company}`);
  }
  console.log();

  console.log('Seeding skills...');
  for (const { id, ...data } of DEFAULT_SKILLS) {
    await upsert('skills', id, data);
  }
  console.log(`   ${DEFAULT_SKILLS.length} skills seeded\n`);

  console.log('Seed complete! All data has been written to Firestore.');
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
