/**
 * Sistema multiplayer
 * 
 * Modo atual: simulação local de outros jogadores + suporte a WebSocket.
 * 
 * Para multiplayer real:
 * 1. Rode o servidor em /server (node server.js)
 * 2. Ou use um serviço gratuito (PartyKit, Cloudflare Durable Objects, etc.)
 * 3. Altere SERVER_URL abaixo
 */

const SERVER_URL = null; // Defina 'wss://seu-servidor.com' para multiplayer real

class Multiplayer {
  constructor(player, scene) {
    this.player = player;
    this.scene = scene;
    this.ws = null;
    this.otherPlayers = new Map(); // id -> mesh
    this.connected = false;
    this.playerId = 'local_' + Math.random().toString(36).substr(2, 9);
    this.simulatedPlayers = [];

    // Sempre cria alguns jogadores simulados para o mundo parecer vivo
    this.spawnSimulatedPlayers(6);

    // Tenta conectar ao servidor
    this.tryConnect();
  }

  tryConnect() {
    if (!SERVER_URL) {
      document.getElementById('connection-status').textContent = '🟡 Modo local';
      return;
    }
    try {
      this.ws = new WebSocket(SERVER_URL);
      
      this.ws.onopen = () => {
        this.connected = true;
        document.getElementById('connection-status').textContent = '🟢 Online (servidor)';
        document.getElementById('connection-status').style.color = '#00e676';
        
        this.ws.send(JSON.stringify({
          type: 'join',
          id: this.playerId,
          name: this.player.mesh.userData.name || 'Jogador',
          charId: this.player.mesh.userData.id || 0
        }));
        
        console.log('[MP] Conectado ao servidor');
      };

      this.ws.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          this.handleMessage(data);
        } catch (err) {}
      };

      this.ws.onclose = () => {
        this.connected = false;
        document.getElementById('connection-status').textContent = '🟡 Offline (modo local)';
        document.getElementById('connection-status').style.color = '#ffb300';
        // Reconecta depois
        setTimeout(() => this.tryConnect(), 5000);
      };

      this.ws.onerror = () => {
        // Silencioso – cai no modo local
      };
    } catch (e) {
      document.getElementById('connection-status').textContent = '🟡 Offline (modo local)';
    }
  }

  handleMessage(data) {
    switch (data.type) {
      case 'players':
        // Lista de jogadores
        break;
      case 'update':
        this.updateOtherPlayer(data);
        break;
      case 'leave':
        this.removePlayer(data.id);
        break;
      case 'chat':
        Events.emit('mission', `💬 ${data.name}: ${data.text}`);
        break;
    }
  }

  // Envia posição periodicamente
  sendUpdate() {
    if (!this.connected || !this.ws || this.ws.readyState !== 1) return;
    
    this.ws.send(JSON.stringify({
      type: 'update',
      id: this.playerId,
      x: this.player.mesh.position.x,
      y: this.player.mesh.position.y,
      z: this.player.mesh.position.z,
      rot: this.player.mesh.rotation.y,
      inVehicle: !!this.player.inVehicle
    }));
  }

  updateOtherPlayer(data) {
    let mesh = this.otherPlayers.get(data.id);
    if (!mesh) {
      const charData = CHARACTERS[data.charId % CHARACTERS.length] || CHARACTERS[0];
      mesh = createCharacterMesh(charData, 1);
      mesh.userData.name = data.name || 'Jogador';
      this.scene.add(mesh);
      this.otherPlayers.set(data.id, mesh);
    }
    // Suaviza movimento
    mesh.position.x += (data.x - mesh.position.x) * 0.2;
    mesh.position.z += (data.z - mesh.position.z) * 0.2;
    mesh.rotation.y = data.rot;
  }

  removePlayer(id) {
    const mesh = this.otherPlayers.get(id);
    if (mesh) {
      this.scene.remove(mesh);
      this.otherPlayers.delete(id);
    }
  }

  // Jogadores simulados (para o mundo nunca estar vazio)
  spawnSimulatedPlayers(count) {
    for (let i = 0; i < count; i++) {
      const charData = Utils.choice(CHARACTERS);
      const mesh = createCharacterMesh(charData, 1);
      mesh.position.set(Utils.rand(-80, 80), 0, Utils.rand(-80, 80));
      mesh.userData.target = mesh.position.clone();
      mesh.userData.speed = Utils.rand(2, 4);
      mesh.userData.name = charData.name + ' (online)';
      this.scene.add(mesh);
      this.simulatedPlayers.push(mesh);
    }
  }

  update(dt) {
    // Atualiza simulados
    const time = performance.now() / 1000;
    this.simulatedPlayers.forEach(p => {
      const t = p.userData.target;
      const dx = t.x - p.position.x;
      const dz = t.z - p.position.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < 2) {
        p.userData.target.set(
          Utils.clamp(p.position.x + Utils.rand(-50, 50), -120, 120),
          0,
          Utils.clamp(p.position.z + Utils.rand(-50, 50), -120, 120)
        );
      } else {
        p.position.x += (dx / dist) * p.userData.speed * dt;
        p.position.z += (dz / dist) * p.userData.speed * dt;
        p.rotation.y = Math.atan2(dx, dz);
        animateWalk(p, time, 1);
      }
    });

    // Envia update a cada ~100ms
    if (!this._lastSend || performance.now() - this._lastSend > 100) {
      this.sendUpdate();
      this._lastSend = performance.now();
    }

    // Atualiza contador online
    const total = 1 + this.otherPlayers.size + this.simulatedPlayers.length;
    const el = document.getElementById('online-count');
    if (el) el.textContent = total;
  }
}
