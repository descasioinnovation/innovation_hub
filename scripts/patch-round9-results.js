// One-off, dry-run-by-default patch: sets Round 9's entryCount to the final,
// judge-confirmed count of valid (non-test) entries. winnerName/winnerImage/
// winnerLabel/winningSubmissionId are set separately via set-winner.js; this
// script only ever touches entryCount.
//
//   node patch-round9-results.js            -> dry run
//   node patch-round9-results.js --apply    -> writes it

const admin = require('firebase-admin');
const PROJECT_ID = 'ai-innovation-hub-submissions';
const DOC_PATH = 'artifacts/descasio-innovation-hub-perpetual/public/data/challenges/round-9';
const FINAL_ENTRY_COUNT = 4;

function getAdminApp() {
    if (admin.apps.length) return admin.app();
    return admin.initializeApp({ credential: admin.credential.applicationDefault(), projectId: PROJECT_ID });
}

async function main() {
    getAdminApp();
    const db = admin.firestore();
    const ref = db.doc(DOC_PATH);
    const snap = await ref.get();
    if (!snap.exists) throw new Error('round-9 challenge doc not found');
    const data = snap.data();

    console.log(`Current entryCount: ${data.entryCount}`);
    console.log(`New entryCount: ${FINAL_ENTRY_COUNT}`);

    if (process.argv.includes('--apply')) {
        await ref.update({ entryCount: FINAL_ENTRY_COUNT });
        console.log('\nApplied.');
    } else {
        console.log('\nDRY RUN ONLY — no write made. Pass --apply to write.');
    }
}

main().catch(err => { console.error(err); process.exit(1); });
