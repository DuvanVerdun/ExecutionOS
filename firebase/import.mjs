/**
 * Import the users and sessions of a Turso backup into Firebase. It only reads the backup.
 * It only creates what is missing: an account or a session that already exists is never changed, so it is safe to run again.
 *
 *     node import.mjs <backup-folder> <service-account-key.json> [--write]
 *
 * Without `--write` it says what it would do and writes nothing.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { startAdmin } from './admin.mjs';

const ALREADY_EXISTS = 6;
const HASH = { algorithm: 'STANDARD_SCRYPT', memoryCost: 32768, blockSize: 8, parallelization: 1, derivedKeyLength: 64 };

/** Load the `insert` statements of one table of the backup into an in-memory database, and return its rows. */
function readTable(folder, table) {
    const dump = readFileSync(join(folder, `${table}.sql`), 'utf8').replace(/^﻿/, '');
    const header = new RegExp(`insert into "${table}" \\(([^)]*)\\)`, 'i').exec(dump);
    if (!header) throw new Error(`No rows found in ${table}.sql`);
    const database = new DatabaseSync(':memory:');
    database.exec(`CREATE TABLE "${table}" (${header[1]})`);
    database.exec(dump);
    return database.prepare(`SELECT * FROM "${table}"`).all();
}

/** Turn a row of the users table into an account that keeps the password the user already has. */
function toAccount(row) {
    const match = /^scrypt:32768:8:1\$([^$]+)\$([0-9a-f]{128})$/.exec(row.password_hash);
    if (!match) throw new Error(`User ${row.id} has a password hash of an unknown kind`);
    return {
        uid: String(row.id),
        email: row.email,
        passwordSalt: Buffer.from(match[1], 'utf8'),
        passwordHash: Buffer.from(match[2], 'hex')
    };
}

/** Return the id of a session document: the submission id that the app used, so a queued retry does not add it twice. */
function sessionId(row) {
    return row.submission_id ?? `legacy-${row.id}`;
}

/** Turn a row of the sessions table into a session document. The backup keeps dates in UTC without a Z. */
function toSession(row) {
    const date = new Date(`${String(row.date).replace(' ', 'T').slice(0, 23)}Z`);
    if (Number.isNaN(date.getTime())) throw new Error(`Session ${row.id} has a date that cannot be read`);
    return {
        date: Timestamp.fromDate(date),
        mission: row.mission,
        targetTimeSeconds: Number(row.target_time_seconds),
        actualTimeSeconds: Number(row.actual_time_seconds)
    };
}

/** Create a document unless it exists. Return whether it was created. */
async function createIfMissing(reference, data) {
    try {
        await reference.create(data);
        return true;
    } catch (error) {
        if (error.code === ALREADY_EXISTS) return false;
        throw error;
    }
}

const [folder, keyPath, flag] = process.argv.slice(2);
if (!folder) throw new Error('Give the backup folder');
const write = flag === '--write';

startAdmin(keyPath);
const auth = getAuth();
const database = getFirestore();

const users = readTable(folder, 'users');
const userIds = new Set(users.map((row) => String(row.id)));
const sessions = readTable(folder, 'sessions');
const owned = sessions.filter((row) => userIds.has(String(row.user_id)));
const documentIds = new Set(owned.map((row) => `${row.user_id}/${sessionId(row)}`));
if (documentIds.size !== owned.length) throw new Error('Two sessions would share a document');
console.log(`Backup: ${users.length} users, ${sessions.length} sessions, ${sessions.length - owned.length} without a user.`);

const byId = await auth.getUsers(users.map((row) => ({ uid: String(row.id) })));
const byEmail = await auth.getUsers(users.map((row) => ({ email: row.email })));
const takenIds = new Set(byId.users.map((user) => user.uid));
const takenEmails = new Set(byEmail.users.map((user) => user.email));
for (const row of users) {
    const holder = byEmail.users.find((user) => user.email === row.email.toLowerCase());
    if (holder && holder.uid !== String(row.id)) throw new Error(`The email of user ${row.id} belongs to another account. Nothing was written.`);
}
const missing = users.filter((row) => !takenIds.has(String(row.id)) && !takenEmails.has(row.email.toLowerCase()));
console.log(`Accounts: ${missing.length} to create, ${users.length - missing.length} already there.`);
const accounts = missing.map(toAccount);
const documents = owned.map((row) => ({ path: `users/${row.user_id}/sessions/${sessionId(row)}`, data: toSession(row) }));

if (!write) {
    console.log('Dry run: nothing was written. Add --write to import.');
    process.exit(0);
}

if (accounts.length > 0) {
    const result = await auth.importUsers(accounts, { hash: HASH });
    if (result.failureCount > 0) {
        for (const failure of result.errors) console.error(`Account ${accounts[failure.index].uid}: ${failure.error.message}`);
        throw new Error('Some accounts could not be imported');
    }
}

let createdUsers = 0;
for (const row of users) {
    if (await createIfMissing(database.doc(`users/${row.id}`), { email: row.email, username: row.username })) createdUsers += 1;
}

let createdSessions = 0;
for (let start = 0; start < documents.length; start += 25) {
    const batch = documents.slice(start, start + 25);
    const results = await Promise.all(batch.map(({ path, data }) => createIfMissing(database.doc(path), data)));
    createdSessions += results.filter(Boolean).length;
}

console.log(`Created ${accounts.length} accounts, ${createdUsers} user documents and ${createdSessions} sessions.`);
