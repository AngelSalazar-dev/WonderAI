import sqlite3 from 'sqlite3';
import { open, Database as SQLiteDatabase } from 'sqlite';
import admin from 'firebase-admin';
import { config } from '../config.js';
import fs from 'fs';

let sqliteDb: SQLiteDatabase | null = null;
let firestoreDb: admin.firestore.Firestore | null = null;

// Initialize Firebase if service-account exists
if (fs.existsSync('./service-account.json')) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert('./service-account.json')
    });
    firestoreDb = admin.firestore();
    console.log("✅ Using Firebase Firestore for memory.");
  } catch (error) {
    console.error("❌ Error initializing Firebase:", error);
  }
} else {
  console.log("ℹ️ No service-account.json found. Using local SQLite memory.");
}

async function getSqliteDb() {
  if (!sqliteDb) {
    sqliteDb = await open({
      filename: config.DB_PATH,
      driver: sqlite3.Database
    });
    await sqliteDb.exec(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }
  return sqliteDb;
}

export async function addMessage(userId: number, role: 'user' | 'assistant' | 'system' | 'tool', content: string | null, metadata?: any) {
  if (firestoreDb) {
    await firestoreDb.collection('memories').doc(userId.toString()).collection('messages').add({
      role,
      content: content === '' ? null : content,
      metadata: metadata || null,
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    });
  } else {
    const db = await getSqliteDb();
    await db.run('INSERT INTO messages (userId, role, content) VALUES (?, ?, ?)', [userId, role, content || '']);
  }
}

export async function getMessages(userId: number, limit = 50) {
  if (firestoreDb) {
    const snapshot = await firestoreDb.collection('memories')
      .doc(userId.toString())
      .collection('messages')
      .orderBy('timestamp', 'desc')
      .limit(limit)
      .get();
    
    const messages = snapshot.docs.map(doc => {
      const data = doc.data();
      const msg: any = { role: data.role };
      
      // Strict OpenAI/Groq format
      if (data.role === 'assistant') {
        msg.content = data.content || null;
        if (data.metadata?.tool_calls) {
          msg.tool_calls = data.metadata.tool_calls;
        }
      } else if (data.role === 'tool') {
        msg.content = data.content || '';
        msg.tool_call_id = data.metadata?.tool_call_id;
      } else {
        msg.content = data.content || '';
      }
      
      return msg;
    });
    return messages.reverse();
  } else {
    const db = await getSqliteDb();
    const rows = await db.all('SELECT role, content FROM (SELECT * FROM messages WHERE userId = ? ORDER BY timestamp DESC LIMIT ?) ORDER BY timestamp ASC', [userId, limit]);
    return rows.map(r => ({ role: r.role, content: r.content }));
  }
}

export async function clearMemory(userId: number) {
  if (firestoreDb) {
    const batch = firestoreDb.batch();
    const snapshot = await firestoreDb.collection('memories').doc(userId.toString()).collection('messages').get();
    snapshot.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
  } else {
    const db = await getSqliteDb();
    await db.run('DELETE FROM messages WHERE userId = ?', [userId]);
  }
}
