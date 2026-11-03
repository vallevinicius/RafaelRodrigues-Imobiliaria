// ── Conexão MySQL (server-only) ───────────────────────────
// Usa pool de conexões com padrão singleton para evitar
// múltiplas conexões em dev (hot-reload do Next.js).

import mysql from "mysql2/promise";

declare global {
  // eslint-disable-next-line no-var
  var _mysqlPool: mysql.Pool | undefined;
}

function createPool(): mysql.Pool {
  return mysql.createPool({
    host: process.env.DB_HOST ?? "",
    port: Number(process.env.DB_PORT ?? ""),
    user: process.env.DB_USER ?? "",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME ?? "",
    waitForConnections: true,
    connectionLimit: 10,
    charset: "utf8mb4",
  });
}

// Singleton: reutiliza o pool entre hot-reloads em desenvolvimento
const pool: mysql.Pool =
  process.env.NODE_ENV === "development"
    ? (global._mysqlPool ??= createPool())
    : createPool();

if (process.env.NODE_ENV === "development") {
  global._mysqlPool = pool;
}

// Helper tipado para queries
export async function query<T = mysql.RowDataPacket[]>(
  sql: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  params?: any[],
): Promise<T> {
  const [rows] = await pool.execute(sql, params);
  return rows as T;
}

async function ensureColumn(
  table: string,
  column: string,
  definition: string,
): Promise<void> {
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    `
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = DATABASE()
        AND table_name = ?
        AND column_name = ?
      LIMIT 1
    `,
    [table, column],
  );

  if (rows.length === 0) {
    await pool.execute(
      `ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`,
    );
  }
}

// Inicializa as tabelas se não existirem (chamado nas API routes)
export async function initDb(): Promise<void> {
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS referencias (
      id            INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
      cliente_nome  VARCHAR(120) NOT NULL,
      texto         TEXT         NOT NULL,
      imovel_titulo VARCHAR(255) DEFAULT NULL,
      foto_url      VARCHAR(500) DEFAULT NULL,
      nota          TINYINT      NOT NULL DEFAULT 5,
      aprovado      TINYINT(1)   NOT NULL DEFAULT 0,
      criado_em     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS contratos (
      id               INT           NOT NULL AUTO_INCREMENT PRIMARY KEY,
      imovel_titulo    VARCHAR(255)  NOT NULL,
      imovel_id        INT           DEFAULT NULL,
      cliente_nome     VARCHAR(120)  NOT NULL,
      cliente_contato  VARCHAR(200)  DEFAULT NULL,
      logo_url         VARCHAR(500)  DEFAULT NULL,
      tipo             ENUM('locacao','venda','temporada') NOT NULL,
      valor            DECIMAL(14,2) NOT NULL,
      data_inicio      DATE          NOT NULL,
      data_fim         DATE          DEFAULT NULL,
      status           ENUM('ativo','encerrado','pendente') NOT NULL DEFAULT 'ativo',
      observacoes      TEXT          DEFAULT NULL,
      criado_em        TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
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
      preco_locacao DECIMAL(14,2) DEFAULT NULL,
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
      videos        JSON          DEFAULT NULL,
      atributos     JSON          NOT NULL,
      destaque      TINYINT(1)    NOT NULL DEFAULT 0,
      disponivel    TINYINT(1)    NOT NULL DEFAULT 1,
      vendido       TINYINT(1)    NOT NULL DEFAULT 0,
      criado_em     TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
      atualizado_em TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS lancamentos (
      id         INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
      titulo     VARCHAR(150) NOT NULL,
      descricao  VARCHAR(300) DEFAULT NULL,
      video_url  VARCHAR(500) NOT NULL,
      ordem      TINYINT      NOT NULL,
      ativo      TINYINT(1)   NOT NULL DEFAULT 1,
      criado_em  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_lancamentos_ordem (ordem)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // Migração segura e compatível com versões sem IF NOT EXISTS no ALTER TABLE
  await ensureColumn("referencias", "foto_url", "VARCHAR(500) DEFAULT NULL");
  await ensureColumn("contratos", "logo_url", "VARCHAR(500) DEFAULT NULL");
  await ensureColumn("imoveis", "videos", "JSON DEFAULT NULL");
  await ensureColumn("imoveis", "preco_locacao", "DECIMAL(14,2) DEFAULT NULL");
}

export default pool;
