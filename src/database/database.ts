import type { SQLiteDatabase } from 'expo-sqlite';

export async function initializeDatabase(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS materias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      cor TEXT NOT NULL DEFAULT '#38BDF8',
      criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tarefas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      descricao TEXT,
      materia_id INTEGER,
      prioridade TEXT NOT NULL DEFAULT 'MEDIUM',
      prazo TEXT,
      concluida INTEGER NOT NULL DEFAULT 0,
      criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS planos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      materia_id INTEGER,
      dia TEXT NOT NULL,
      horario TEXT,
      duracao INTEGER NOT NULL DEFAULT 60,
      FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS anotacoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      conteudo TEXT NOT NULL,
      materia_id INTEGER,
      atualizado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS sessoes_foco (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      minutos INTEGER NOT NULL,
      criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Insere matérias padrão de TI apenas na primeira execução (se a tabela estiver vazia)
  const result = await db.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) as total FROM materias'
  );

  if (result && result.total === 0) {
    await db.execAsync(`
      INSERT INTO materias (nome, cor) VALUES
        ('Algoritmos', '#38BDF8'),
        ('Banco de Dados', '#A78BFA'),
        ('Front-end', '#3FB950');
    `);
  }
}
