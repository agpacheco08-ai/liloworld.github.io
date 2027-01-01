// Interface e controles
class UI {
  constructor(player, jobSystem, vehicleSystem) {
    this.player = player;
    this.jobs = jobSystem;
    this.vehicles = vehicleSystem;
    this.selectedChar = 0;
    this.selectedColor = 0x111111;
    this.setupCharacterSelect();
    this.setupGameUI();
    this.setupTouch();
  }

  setupCharacterSelect() {
    const grid = document.getElementById('avatar-grid');
    if (!grid) return;

    const icons = ['👦','👧','🧑','👩','🧔','👱‍♀️','😎','🎧'];

    CHARACTERS.forEach((char, i) => {
      const div = document.createElement('div');
      div.className = 'avatar-item' + (i === 0 ? ' selected' : '');
      div.dataset.id = i;
      div.textContent = icons[i] || '👤';
      div.title = char.name;
      div.addEventListener('click', () => {
        document.querySelectorAll('.avatar-item').forEach(el => el.classList.remove('selected'));
        div.classList.add('selected');
        this.selectedChar = i;
        const data = { ...CHARACTERS[i] };
        if (this.selectedColor) data.clothes = this.selectedColor;
        Events.emit('preview-char', data);
      });
      grid.appendChild(div);
    });

    // Cores de roupa
    document.querySelectorAll('.color-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        const hex = btn.dataset.color;
        this.selectedColor = parseInt(hex.replace('#','0x'));
        const data = { ...CHARACTERS[this.selectedChar], clothes: this.selectedColor };
        Events.emit('preview-char', data);
      });
    });

    // Tabs laterais
    document.querySelectorAll('.side-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.side-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const tab = btn.dataset.tab;
        if (tab === 'personagens') {
          // ok
        } else {
          Events.emit('mission', 'Aba "' + tab + '" – em breve customização completa!');
        }
      });
    });

    // Confirmar
    const confirmBtn = document.getElementById('btn-confirm');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => {
        const name = (document.getElementById('player-name').value || 'Jogador').trim();
        const nick = (document.getElementById('player-nick').value || '').trim();
        const charData = {
          ...CHARACTERS[this.selectedChar],
          clothes: this.selectedColor || CHARACTERS[this.selectedChar].clothes,
          name,
          nick
        };
        Events.emit('start-game', charData);
      });
    }
  }

  setupGameUI() {
    Events.on('money', (val) => {
      const el = document.getElementById('money');
      if (el) el.textContent = Utils.formatMoney(val);
    });
    Events.on('stars', (val) => {
      const el = document.getElementById('stars');
      if (el) el.textContent = val;
    });
    Events.on('mission', (text) => {
      const el = document.getElementById('mission-text');
      if (el) el.textContent = text;
    });

    const addMoney = document.getElementById('btn-add-money');
    if (addMoney) {
      addMoney.addEventListener('click', () => this.player.addMoney(100));
    }

    const phoneBtn = document.getElementById('btn-phone');
    if (phoneBtn) {
      phoneBtn.addEventListener('click', () => {
        document.getElementById('phone').classList.toggle('hidden');
        this.renderJobs();
      });
    }
    const closePhone = document.getElementById('btn-close-phone');
    if (closePhone) {
      closePhone.addEventListener('click', () => {
        document.getElementById('phone').classList.add('hidden');
      });
    }

    document.querySelectorAll('.phone-tabs .ptab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.phone-tabs .ptab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        document.querySelectorAll('.ptab-content').forEach(c => c.classList.add('hidden'));
        const content = document.getElementById('tab-' + tab.dataset.tab);
        if (content) content.classList.remove('hidden');
      });
    });

    const interact = document.getElementById('btn-interact');
    if (interact) interact.addEventListener('click', () => this.tryInteract());

    const runBtn = document.getElementById('btn-run');
    if (runBtn) {
      runBtn.addEventListener('click', () => {
        this.player.isRunning = !this.player.isRunning;
      });
    }

    const punch = document.getElementById('btn-punch');
    if (punch) {
      punch.addEventListener('click', () => {
        Events.emit('mission', '👊 Soco! (combate completo em breve)');
      });
    }

    window.addEventListener('keydown', e => {
      if (e.code === 'KeyE') this.tryInteract();
      if (e.code === 'KeyF' && this.player.inVehicle) this.player.exitVehicle();
    });
  }

  tryInteract() {
    if (this.player.inVehicle) {
      this.player.exitVehicle();
      return;
    }
    const car = this.vehicles.getNearestCar(this.player.mesh.position, 5);
    if (car) {
      this.player.enterVehicle(car);
    } else {
      Events.emit('mission', 'Nenhum veículo próximo. Aproxime-se e pressione E / ✋');
    }
  }

  renderJobs() {
    const list = document.getElementById('job-list');
    if (!list) return;
    list.innerHTML = '';
    this.jobs.getAvailableJobs().forEach(job => {
      const card = document.createElement('div');
      card.className = 'job-card';
      card.innerHTML = `
        <div class="job-info">
          <h4>${job.icon} ${job.name}</h4>
          <p>${job.desc}</p>
        </div>
        <div class="job-pay">R$ ${job.pay}</div>
      `;
      card.addEventListener('click', () => {
        if (this.jobs.startJob(job.id)) {
          document.getElementById('phone').classList.add('hidden');
        }
      });
      list.appendChild(card);
    });
  }

  setupTouch() {
    const joystick = document.getElementById('joystick');
    const knob = document.getElementById('joystick-knob');
    if (!joystick || !knob) return;

    let active = false;
    let origin = { x:0, y:0 };
    const maxDist = 38;

    const start = (x, y) => {
      active = true;
      const rect = joystick.getBoundingClientRect();
      origin.x = rect.left + rect.width / 2;
      origin.y = rect.top + rect.height / 2;
    };
    const move = (x, y) => {
      if (!active) return;
      let dx = x - origin.x;
      let dy = y - origin.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist > maxDist) {
        dx = (dx/dist)*maxDist;
        dy = (dy/dist)*maxDist;
      }
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      this.player.setJoystick(dx/maxDist, dy/maxDist);
    };
    const end = () => {
      active = false;
      knob.style.transform = 'translate(-50%, -50%)';
      this.player.setJoystick(0, 0);
    };

    joystick.addEventListener('touchstart', e => { e.preventDefault(); start(e.touches[0].clientX, e.touches[0].clientY); }, {passive:false});
    joystick.addEventListener('touchmove', e => { e.preventDefault(); move(e.touches[0].clientX, e.touches[0].clientY); }, {passive:false});
    joystick.addEventListener('touchend', end);
    joystick.addEventListener('mousedown', e => start(e.clientX, e.clientY));
    window.addEventListener('mousemove', e => move(e.clientX, e.clientY));
    window.addEventListener('mouseup', end);
  }
}
