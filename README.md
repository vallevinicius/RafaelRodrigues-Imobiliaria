# Landing Page Rafa — Rafael Rodrigues Imóveis

Site institucional e vitrine de imóveis da **Rafael Rodrigues Imóveis** (Saquarema/RJ), com painel administrativo para cadastrar imóveis, contratos fechados e depoimentos de clientes.

## Funcionalidades

**Site público**
- Busca de imóveis por transação (venda/locação), tipo, localização, dormitórios e preço máximo
- Seções por categoria, imóveis em destaque com paginação, contratos fechados e depoimentos
- Modal de detalhes do imóvel (galeria de fotos, vídeos, atributos e contato)
- Botão flutuante de WhatsApp, seção de serviços e mapa "Onde Estamos"

**Painel admin (`/admin`)**
- Login protegido por senha
- CRUD de imóveis com upload de fotos e vídeos
- Gestão de contratos e de referências (depoimentos, com aprovação antes de publicar)

## Stack

- [Next.js 14](https://nextjs.org/) (App Router) + React 18 + TypeScript
- Tailwind CSS
- MySQL (`mysql2`)
- lucide-react (ícones)

## Pré-requisitos

- Node.js 18.17 ou superior
- MySQL 8 (ou compatível)

## Como rodar localmente

```bash
# 1. Instalar dependências
npm install

# 2. Criar o banco (cria o database imoveis_db e as tabelas)
mysql -u <usuario> -p < database/schema.sql

# 3. Configurar variáveis de ambiente
cp .env.example .env   # e preencha os valores

# 4. Subir em modo desenvolvimento
npm run dev
```

O site abre em `http://localhost:3000` (ou na porta definida em `PORT`) e o painel em `/admin`.

## Variáveis de ambiente

| Variável         | Descrição                                   |
| ---------------- | ------------------------------------------- |
| `DB_HOST`        | Host do MySQL                               |
| `DB_PORT`        | Porta do MySQL (normalmente `3306`)         |
| `DB_USER`        | Usuário do banco                            |
| `DB_PASSWORD`    | Senha do banco                              |
| `DB_NAME`        | Nome do banco (ex.: `imoveis_db`)           |
| `ADMIN_PASSWORD` | Senha de acesso ao painel administrativo    |
| `PORT`           | (opcional) Porta do servidor                |

> O arquivo `.env` está no `.gitignore`. Nunca o versione.

## Scripts

| Comando              | O que faz                          |
| -------------------- | ---------------------------------- |
| `npm run dev`        | Servidor de desenvolvimento        |
| `npm run build`      | Build de produção                  |
| `npm start`          | Sobe o build de produção           |
| `npm run lint`       | Lint (ESLint / next lint)          |
| `npm run type-check` | Checagem de tipos (`tsc --noEmit`) |

## Deploy (VPS)

```bash
git pull
npm install
npm run build
npm start        # ou use pm2: pm2 restart <nome-do-processo>
```

Garanta que a pasta `uploads/` seja persistente entre deploys, pois é onde ficam as fotos e vídeos enviados pelo painel.

## Estrutura do projeto

```
src/
├── app/
│   ├── page.tsx          # Página inicial
│   ├── admin/            # Painel administrativo
│   └── api/              # Rotas: imoveis, contratos, referencias, upload, imagens, admin/login
├── components/           # Seções do site (Hero, ImoveisSection, ImovelModal, ...)
│   └── admin/            # Componentes do painel
├── lib/                  # Banco (db.ts), auth e helpers
└── types/                # Tipos TypeScript
database/schema.sql       # Schema do MySQL
scripts/                  # Script que inicia o Next lendo PORT do .env
```

## Personalização rápida

- **WhatsApp:** altere `WHATSAPP_NUMBER` em `src/app/page.tsx` (formato DDI+DDD+número, ex.: `5522999999999`).
- **Mapa:** o endereço está no iframe de `src/components/OndeEstamos.tsx`.
- **SEO/título:** `src/app/layout.tsx`.

## Desenvolvido por

[Total Software](https://github.com/viniciusvalledev)
