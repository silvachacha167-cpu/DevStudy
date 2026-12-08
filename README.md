# StudyGirl — projeto completo

Aplicativo simples de organização dos estudos, feito com Expo + React Native + JavaScript.

## Funcionalidades
- Painel inicial com resumo de tarefas.
- Criar, editar, concluir e excluir tarefas.
- Criar matérias.
- Associar cada tarefa a uma matéria.
- Informar prazo opcional.
- Acompanhar percentual de conclusão.
- Salvamento local automático com AsyncStorage.
- Interface rosa responsiva para celular e navegador.

## Requisitos
- Node.js LTS
- VS Code

## Instalação no Windows / PowerShell

Abra o terminal dentro desta pasta do projeto e execute:

```powershell
npm install
npx expo install --fix
npx expo start
```

Para abrir no navegador:

```powershell
npx expo start --web
```

Para abrir no celular, instale o Expo Go e leia o QR Code.

## Estrutura
- `App.js`: telas, navegação interna e funcionalidades.
- `app.json`: identificação e configuração do Expo.
- `package.json`: dependências e comandos.
- `babel.config.js`: configuração do Babel.
- `assets/`: pasta reservada para imagens e ícones.

## Armazenamento
Os dados são salvos localmente pelo AsyncStorage. Não há SQLite nem configuração WebAssembly.
Ao limpar os dados do navegador ou desinstalar o app, os dados locais podem ser perdidos.

## Observação
O projeto usa navegação por abas dentro do próprio `App.js`, para manter a estrutura simples e evitar configuração adicional de rotas.
