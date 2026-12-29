import * as SQLite from 'expo-sqlite';

const DB_NAME = 'th03_tasks.db';
export const MAX_TASK_TITLE_LENGTH = 120;

let dbPromise = null;

function validateTitle(rawTitle) {
  const title = typeof rawTitle === 'string' ? rawTitle.trim() : '';
  if (!title) {
    throw new Error('Tên công việc không được để trống hoặc chỉ chứa khoảng trắng.');
  }
  if (title.length > MAX_TASK_TITLE_LENGTH) {
    throw new Error(
      `Tên công việc không được vượt quá ${MAX_TASK_TITLE_LENGTH} ký tự.`
    );
  }
  return title;
}

async function getDatabase() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(DB_NAME).catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
}

export async function initDatabase() {
  const db = await getDatabase();
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `);
  return db;
}

export async function loadTasks() {
  const db = await getDatabase();
  const rows = await db.getAllAsync(
    'SELECT id, title, completed, created_at FROM tasks ORDER BY completed ASC, id DESC;'
  );
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    completed: Boolean(row.completed),
    created_at: row.created_at,
  }));
}

export async function getTaskById(id) {
  const db = await getDatabase();
  const row = await db.getFirstAsync(
    'SELECT id, title, completed, created_at FROM tasks WHERE id = ?;',
    [id]
  );
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    completed: Boolean(row.completed),
    created_at: row.created_at,
  };
}

export async function insertTask(rawTitle) {
  const title = validateTitle(rawTitle);
  const createdAt = new Date().toISOString();
  const db = await getDatabase();

  const result = await db.runAsync(
    'INSERT INTO tasks (title, completed, created_at) VALUES (?, ?, ?);',
    [title, 0, createdAt]
  );

  return {
    id: result.lastInsertRowId,
    title,
    completed: false,
    created_at: createdAt,
  };
}

export async function updateTask(id, { title, completed }) {
  const db = await getDatabase();

  if (typeof title === 'string' && typeof completed === 'boolean') {
    const cleanTitle = validateTitle(title);
    await db.runAsync(
      'UPDATE tasks SET title = ?, completed = ? WHERE id = ?;',
      [cleanTitle, completed ? 1 : 0, id]
    );
    return;
  }

  if (typeof title === 'string') {
    const cleanTitle = validateTitle(title);
    await db.runAsync('UPDATE tasks SET title = ? WHERE id = ?;', [
      cleanTitle,
      id,
    ]);
    return;
  }

  if (typeof completed === 'boolean') {
    await db.runAsync('UPDATE tasks SET completed = ? WHERE id = ?;', [
      completed ? 1 : 0,
      id,
    ]);
    return;
  }

  throw new Error('Không có dữ liệu hợp lệ để cập nhật công việc.');
}

export async function deleteTask(id) {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM tasks WHERE id = ?;', [id]);
}
