-- ============================================================
-- Schema do banco de dados — Rafael Rodrigues Imóveis
-- Execute este script no MySQL antes de rodar o projeto.
-- ============================================================

CREATE DATABASE IF NOT EXISTS imoveis_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE imoveis_db;

CREATE TABLE IF NOT EXISTS imoveis (
  id               VARCHAR(120)  NOT NULL PRIMARY KEY,
  codigo           VARCHAR(50)   NOT NULL,
  titulo           VARCHAR(255)  NOT NULL,
  descricao        TEXT          NOT NULL,
  tipo             ENUM('apartamento','casa','cobertura','terreno','comercial') NOT NULL,
  transacao        ENUM('venda','locacao') NOT NULL,
  preco            DECIMAL(14,2) NOT NULL,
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
  atributos        JSON          NOT NULL,
  destaque         TINYINT(1)    NOT NULL DEFAULT 0,
  disponivel       TINYINT(1)    NOT NULL DEFAULT 1,
  criado_em        TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  atualizado_em    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
