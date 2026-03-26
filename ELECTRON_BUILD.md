# HealthAI - Aplicativo Desktop Electron

Este documento descreve como compilar e executar o HealthAI como um aplicativo desktop usando Electron.

## Pré-requisitos

- Node.js 16+ instalado
- pnpm instalado (`npm install -g pnpm`)

## Instalação

```bash
# Instalar dependências
pnpm install
```

## Desenvolvimento

Para executar o aplicativo em modo desenvolvimento:

```bash
# Inicia o servidor de desenvolvimento e abre o Electron
pnpm electron-dev
```

Isso vai:
1. Iniciar o servidor Vite na porta 5173
2. Abrir a janela do Electron conectada ao servidor de desenvolvimento
3. Ativar DevTools automaticamente para debug

## Build para Produção

### Windows (.exe)

```bash
# Build para Windows (NSIS installer + portable)
pnpm electron-build-win
```

Os executáveis serão gerados em `dist/`:
- `HealthAI Setup 1.0.0.exe` - Instalador NSIS
- `HealthAI 1.0.0.exe` - Versão portável (sem instalação)

### macOS (.dmg)

```bash
# Build para macOS
pnpm electron-build-mac
```

Gera:
- `HealthAI-1.0.0.dmg` - Instalador DMG
- `HealthAI-1.0.0.zip` - Arquivo ZIP

### Linux (.AppImage / .deb)

```bash
# Build para Linux
pnpm electron-build-linux
```

Gera:
- `HealthAI-1.0.0.AppImage` - Executável AppImage (sem instalação)
- `healthai_1.0.0_amd64.deb` - Pacote Debian

### Build Multi-plataforma

```bash
# Build para todas as plataformas
pnpm electron-build
```

## Estrutura do Projeto

```
health_ai_system/
├── electron/
│   ├── main.js          # Processo principal do Electron
│   └── preload.js       # Script de preload (segurança)
├── client/
│   └── src/             # Código React
├── server/              # Backend (Express/tRPC)
├── dist/                # Build output
└── package.json         # Configuração do Electron
```

## Configuração do Electron

### Arquivo: `electron/main.js`

Controla:
- Criação da janela principal
- Menu da aplicação
- Comunicação IPC entre processos

### Arquivo: `package.json`

Seção `build` contém:
- `appId`: Identificador único da aplicação
- `productName`: Nome do produto
- Configurações específicas por plataforma (win, mac, linux)
- Ícones e recursos

## Personalização

### Mudar Ícone da Aplicação

1. Crie ou prepare ícones:
   - Windows: `assets/icon.ico` (256x256 ou maior)
   - macOS: `assets/icon.icns`
   - Linux: `assets/icon.png` (512x512)

2. Coloque os arquivos na pasta `assets/`

3. Recompile com `pnpm electron-build-*`

### Mudar Nome da Aplicação

Edite `package.json`:
```json
{
  "name": "health_ai_system",
  "build": {
    "productName": "HealthAI"
  }
}
```

### Adicionar Atalhos de Teclado

Edite `electron/main.js` na função `createMenu()`:
```javascript
{
  label: 'Seu Menu',
  submenu: [
    { 
      label: 'Ação', 
      accelerator: 'CmdOrCtrl+K',
      click: () => { /* ação */ }
    }
  ]
}
```

## Troubleshooting

### Erro: "Cannot find module 'electron'"

```bash
pnpm install -D electron
```

### Erro: "Port 5173 is already in use"

Mude a porta no `vite.config.ts`:
```javascript
server: {
  port: 5174
}
```

E atualize em `package.json`:
```json
"electron-dev": "concurrently \"pnpm dev\" \"wait-on http://localhost:5174 && electron .\""
```

### Aplicativo não carrega

1. Verifique se o build foi criado: `ls dist/`
2. Limpe cache: `rm -rf dist node_modules/.vite`
3. Recompile: `pnpm build`

## Distribuição

### Windows

1. Gere o instalador: `pnpm electron-build-win`
2. Encontre em: `dist/HealthAI Setup 1.0.0.exe`
3. Distribua o arquivo `.exe`

### macOS

1. Gere o DMG: `pnpm electron-build-mac`
2. Encontre em: `dist/HealthAI-1.0.0.dmg`
3. Usuários podem arrastar para Applications

### Linux

1. Gere o AppImage: `pnpm electron-build-linux`
2. Encontre em: `dist/HealthAI-1.0.0.AppImage`
3. Torne executável: `chmod +x HealthAI-1.0.0.AppImage`

## Recursos Adicionais

- [Documentação Electron](https://www.electronjs.org/docs)
- [Electron Builder](https://www.electron.build/)
- [Segurança em Electron](https://www.electronjs.org/docs/tutorial/security)

## Suporte

Para dúvidas ou problemas, consulte:
- Documentação do projeto: `README.md`
- Documentação técnica: `DOCUMENTACAO_PROJETO.md`
