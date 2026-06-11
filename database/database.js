import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('mymanager.db');

export default db;