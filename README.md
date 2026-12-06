# cres-client

* O procedimento abaixo considera que você esteja na pasta raiz do projeto (onde se encontra o README.md).



## Inicialização

### Pacotes

Atualize a lista de pacotes:

```bash
sudo apt update
```

### Node.js

Instale o Node.js, caso ainda não esteja instalado:

```bash
nvm install 26 && nvm use 26
```



## Dependências

Certifique-se de instalar as dependências (apenas uma das opções abaixo):

```bash
npm install
pnpm install
yarn install
bun install
```



## Execução

### Opção 1 - Servidor de desenvolvimento

Inicie o servidor de desenvolvimento em `http://localhost:3000` (apenas uma das opções abaixo):

```bash
npm run dev
pnpm dev
yarn dev
bun run dev
```

### Opção 2 - Produção

Prepare a aplicação para produção (apenas uma das opções abaixo):

```bash
npm run build
pnpm build
yarn build
bun run build
```

Visualize a versão gerada localmente (apenas uma das opções abaixo):

```bash
npm run preview
pnpm preview
yarn preview
bun run preview
```
