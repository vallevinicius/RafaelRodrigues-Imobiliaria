-- ============================================================
-- Schema do banco de dados — Rafael Rodrigues Imóveis
-- Execute este script no MySQL antes de rodar o projeto.
-- ============================================================

CREATE DATABASE IF NOT EXISTS imoveis_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE imoveis_db;

CREATE TABLE IF NOT EXISTS imovel_imagens (
  id         INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  imovel_id  INT          DEFAULT NULL,
  dados      LONGBLOB     NOT NULL,
  mime_type  VARCHAR(100) NOT NULL DEFAULT 'image/jpeg',
  nome       VARCHAR(255) NOT NULL DEFAULT '',
  criado_em  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_imovel_id (imovel_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS imoveis (
  id               INT           NOT NULL AUTO_INCREMENT PRIMARY KEY,
  codigo           VARCHAR(50)   NOT NULL,
  titulo           VARCHAR(255)  NOT NULL,
  descricao        TEXT          NOT NULL,
  tipo             ENUM('apartamento','casa','cobertura','terreno','comercial') NOT NULL,
  transacao        ENUM('venda','locacao','temporada','venda_locacao') NOT NULL,
  preco            DECIMAL(14,2) NOT NULL,
  preco_locacao    DECIMAL(14,2) DEFAULT NULL,
  preco_negociavel TINYINT(1)    NOT NULL DEFAULT 0,
  condominio       DECIMAL(12,2) DEFAULT NULL,
  iptu             DECIMAL(12,2) DEFAULT NULL,
  dormitorios      SMALLINT      NOT NULL DEFAULT 0,
  suites           SMALLINT      NOT NULL DEFAULT 0,
  banheiros        SMALLINT      NOT NULL DEFAULT 0,
  vagas            SMALLINT      NOT NULL DEFAULT 0,
  area_total       DECIMAL(10,2) NOT NULL,
  area_construida  DECIMAL(10,2) DEFAULT NULL,
  bairro           VARCHAR(120)  NOT NULL,
  cidade           VARCHAR(120)  NOT NULL DEFAULT 'Saquarema',
  estado           VARCHAR(2)    NOT NULL DEFAULT 'RJ',
  images           JSON          NOT NULL,
  videos           JSON          DEFAULT NULL,
  atributos        JSON          NOT NULL,
  destaque         TINYINT(1)    NOT NULL DEFAULT 0,
  disponivel       TINYINT(1)    NOT NULL DEFAULT 1,
  vendido          TINYINT(1)    NOT NULL DEFAULT 0,
  criado_em        TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  atualizado_em    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seção "Lançamentos" da home: até 4 vídeos, uma posição (ordem) cada.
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
