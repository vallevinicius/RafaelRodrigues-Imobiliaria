// ── Conexão MySQL (server-only) ───────────────────────────
// Usa pool de conexões com padrão singleton para evitar
// múltiplas conexões em dev (hot-reload do Next.js).

import mysql from 'mysql2/promise';

declare global {
  // eslint-disable-next-line no-var
  var _mysqlPool: mysql.Pool | undefined;
}

function createPool(): mysql.Pool {
  return mysql.createPool({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME ?? 'imoveis_db',
    waitForConnections: true,
    connectionLimit: 10,
    charset: 'utf8mb4',
  });
}

// Singleton: reutiliza o pool entre hot-reloads em desenvolvimento
const pool: mysql.Pool =
  process.env.NODE_ENV === 'development'
    ? (global._mysqlPool ??= createPool())
    : createPool();

if (process.env.NODE_ENV === 'development') {
  global._mysqlPool = pool;
}

// Helper tipado para queries
export async function query<T = mysql.RowDataPacket[]>(
  sql: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  params?: any[]
): Promise<T> {
  const [rows] = await pool.execute(sql, params);
  return rows as T;
}

// Inicializa as tabelas se não existirem (chamado nas API routes)
export async function initDb(): Promise<void> {
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS imovel_imagens (
      id         INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
      imovel_id  INT          DEFAULT NULL,
      dados      LONGBLOB     NOT NULL,
      mime_type  VARCHAR(100) NOT NULL DEFAULT 'image/jpeg',
      nome       VARCHAR(255) NOT NULL DEFAULT '',
      criado_em  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_imovel_id (imovel_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS imoveis (
      id            INT           NOT NULL AUTO_INCREMENT PRIMARY KEY,
      codigo        VARCHAR(50)   NOT NULL,
      titulo        VARCHAR(255)  NOT NULL,
      descricao     TEXT          NOT NULL,
      tipo          ENUM('apartamento','casa','cobertura','terreno','comercial') NOT NULL,
      transacao     ENUM('venda','locacao','temporada','venda_locacao') NOT NULL,
      preco         DECIMAL(14,2) NOT NULL,
      preco_negociavel TINYINT(1) NOT NULL DEFAULT 0,
      condominio    DECIMAL(12,2) DEFAULT NULL,
      iptu          DECIMAL(12,2) DEFAULT NULL,
      dormitorios   SMALLINT      NOT NULL DEFAULT 0,
      suites        SMALLINT      NOT NULL DEFAULT 0,
      banheiros     SMALLINT      NOT NULL DEFAULT 0,
      vagas         SMALLINT      NOT NULL DEFAULT 0,
      area_total    DECIMAL(10,2) NOT NULL,
      area_construida DECIMAL(10,2) DEFAULT NULL,
      bairro        VARCHAR(120)  NOT NULL,
      cidade        VARCHAR(120)  NOT NULL DEFAULT 'Saquarema',
      estado        VARCHAR(2)    NOT NULL DEFAULT 'RJ',
      images        JSON          NOT NULL,
      atributos     JSON          NOT NULL,
      destaque      TINYINT(1)    NOT NULL DEFAULT 0,
      disponivel    TINYINT(1)    NOT NULL DEFAULT 1,
      vendido       TINYINT(1)    NOT NULL DEFAULT 0,
      criado_em     TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
      atualizado_em TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);
}

export default pool;
