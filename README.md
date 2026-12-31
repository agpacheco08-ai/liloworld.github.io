# 🌍 LILO WORLD

Jogo de mundo aberto 3D no estilo GTA / Roblox, feito com **Three.js**.

## O que tem

- ✅ Tela de seleção de personagem (8 avatares)
- ✅ Cidade procedural grande (prédios, ruas, árvores, café, outdoor)
- ✅ NPCs caminhando pela cidade
- ✅ Veículos dirigíveis (estilo esportivo)
- ✅ Sistema de trabalhos (8 empregos diferentes)
- ✅ HUD (dinheiro, estrelas, mini-mapa, celular)
- ✅ Controles desktop (WASD + mouse) e mobile (joystick)
- ✅ Multiplayer (servidor WebSocket incluso)
- ✅ Física básica de movimento e direção de carros

## Como rodar (local)

1. Baixe / clone esta pasta
2. Abra o `index.html` no **Chrome** ou **Edge** (recomendado)
   - Ou use um servidor local:
     ```bash
     npx serve .
     # ou
     python -m http.server 8080
     ```

## Multiplayer (todos no mesmo mundo)

### Opção 1 – Servidor local

```bash
cd server
npm install
npm start
```

O servidor sobe em `ws://localhost:3001`.  
Abra o jogo em várias abas/navegadores e eles se verão.

### Opção 2 – Hospedar online

1. Faça upload da pasta no **GitHub**
2. Ative **GitHub Pages** (Settings → Pages → Deploy from branch)
3. Para multiplayer real, hospede o `server/` em um serviço grátis:
   - [Railway](https://railway.app)
   - [Render](https://render.com)
   - [Fly.io](https://fly.io)
4. No arquivo `js/multiplayer.js` altere:
   ```js
   const SERVER_URL = 'wss://seu-servidor.up.railway.app';
   ```

## Controles

| Ação              | Desktop          | Mobile          |
|-------------------|------------------|-----------------|
| Mover             | WASD / Setas     | Joystick        |
| Correr            | Shift            | Botão 🏃        |
| Entrar/Sair carro | E                | Botão ✋        |
| Olhar             | Mouse (clique)   | —               |
| Celular / Trabalhos | Botão 📱      | Botão 📱        |

## Estrutura de pastas

```
lilo-world/
├── index.html
├── manifest.json
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   ├── world.js
│   ├── player.js
│   ├── characters.js
│   ├── vehicles.js
│   ├── npcs.js
│   ├── jobs.js
│   ├── multiplayer.js
│   ├── ui.js
│   └── utils.js
├── server/
│   ├── server.js
│   └── package.json
├── assets/          (coloque modelos .glb aqui no futuro)
└── README.md
```

## Próximos passos (você pode melhorar)

- Trocar personagens por modelos `.glb` realistas
- Adicionar mais carros e física com Cannon-es / Rapier
- Sistema de inventário e customização completa
- Chat de voz / texto
- Mais missões e eventos na cidade
- Sons e música

## Licença

Livre para uso e modificação. Divirta-se! 🚀
