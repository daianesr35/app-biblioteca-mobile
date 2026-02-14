# App Biblioteca Pessoal (React Native + Expo + Node.js API)

Aplicativo mobile para gerenciar uma biblioteca pessoal:
- Cadastrar, listar, editar e excluir livros (CRUD)
- Registrar empréstimo e devolução
- Leitura de ISBN/código usando a câmera (sensor)

## Tecnologias
- React Native (Expo)
- Expo Router (Tabs)
- Axios
- expo-camera
- Node.js + Express
- lowdb (persistência em `db.json`)

## Estrutura do projeto
- `backend/` -> API Node.js (porta 3333) + `db.json`
- `mobile/` -> App React Native (Expo)

---

## Requisitos
- Node.js (LTS recomendado)
- NPM
- Expo Go instalado no celular (iOS/Android)

---

## Como executar (passo a passo)

### 1) Rodar o backend (API)
Abra um terminal na pasta `backend`:

```bash
cd backend
npm install
npm run dev

A API deve subir em http://localhost:3333
Teste rápido no navegador:
http://localhost:3333/ -> deve aparecer "API Biblioteca OK"


### 2) Configurar o IP da API para rodar no celular
No arquivo mobile/src/config.js, ajuste o IP do computador na rede Wi-Fi:
export const API_URL = "http://SEU_IP:3333";

### 3) Rodar o app mobile
Abra outro terminal na pasta mobile:
cd mobile
npm install
npx expo start -c

No celular:
Abra o Expo Go
Escaneie o QR Code
Garanta que PC e celular estejam na mesma rede Wi-Fi

