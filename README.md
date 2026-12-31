# LILO WORLD (Etapa 2 — Upgrade Visual Semi-Realista PBR)

## Como jogar
Abra `index.html` através de um servidor local (ex.: Live Server, `python3 -m http.server`) ou GitHub Pages (requer internet para carregar o Three.js via CDN).
- **PC:** `WASD` anda/dirige, `Shift` corre, `E` entra/sai do carro, arraste o mouse para girar a câmera.
- **Celular:** joystick virtual e botões na tela; arraste a tela para girar a câmera.

## Publicar no GitHub Pages
1. Crie um repositório e envie o conteúdo desta pasta (`index.html` na raiz).
2. Vá em **Settings > Pages > Deploy from a branch > main / (root)**.

## O que foi aprimorado nesta versão
- **Materiais e Texturas PBR (`js/textures.js`):** mapas procedurais em Canvas para asfalto com agregados e faixas, calçadas de concreto rejuntado, grama natural, fachadas de alvenaria/estuque/vidro arquitetônico, madeira e tecido com `roughnessMap` e `bumpMap`, além de mapa de ambiente (`PMREMGenerator`) para reflexos metálicos e nos vidros.
- **Personagens (`js/player.js`):** anatomia articulada suave usando `LatheGeometry` orgânico para tronco, pescoço, cabeça esculpida, braços, antebraços, mãos com dedos, coxas, panturrilhas, calçados ergonômicos, cabelos volumosos, roupas com gola/costuras/dobras e acessórios curvos (boné, óculos, mochila anatômica, relógio). Continua aceitando modelos externos `.glb`/`.fbx` com esqueletos e animações (`assets/models/personagem.glb`).
- **Veículos (`js/vehicles.js`):** carrocerias esculpidas com perfil aerodinâmico (`ExtrudeGeometry` chanfrado), para-choques arredondados, para-brisas e vidros escurecidos, faróis dianteiros e lanternas traseiras emissivas, rodas com pneus perfilados e aros metálicos, além de interior reconhecível (painel, volante e bancos) visível pelos vidros.
- **Cidade e Natureza (`js/world.js`):** prédios com embasamento comercial/térreo, vitrines iluminadas, varandas com guarda-corpo, molduras de andares, platibandas e telhados inclinados; ruas com meio-fio, faixas de pedestres, postes de iluminação que acendem à noite e árvores orgânicas com troncos ramificados e copas folhosas em camadas.
- **Iluminação e Atmosfera (`js/main.js`):** tone mapping ACES Filmic, neblina atmosférica (`FogExp2`) dinâmica acompanhando o ciclo dia/noite e faróis/luzes noturnas acendendo automaticamente ao anoitecer.

## Limitações honestas (o que ainda falta)
- Como não há pacotes externos `.glb` de personagens humanos escaneados ou carros de estúdio incluídos no repositório, toda a geometria 3D orgânica e as texturas PBR são geradas em tempo real via código WebGL/Three.js (sem dependências pesadas). Você pode colocar um `personagem.glb` ou `personagem.fbx` em `assets/models/` ou carregá-lo pelo botão no criador para usar malhas externas com esqueleto.
- Ainda não possui áudio/efeitos sonoros nem multiplayer em servidor (o progresso continua salvo em `localStorage`).
