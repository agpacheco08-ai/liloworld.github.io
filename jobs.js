// Sistema de trabalhos melhorado
const JOBS = [
  {
    id: 'taxi',
    name: 'Motorista de Táxi',
    desc: 'Leve passageiros pela cidade',
    pay: 350,
    icon: '🚕',
    duration: 60
  },
  {
    id: 'delivery',
    name: 'Entregador',
    desc: 'Entregue pacotes em pontos da cidade',
    pay: 280,
    icon: '📦',
    duration: 45
  },
  {
    id: 'mechanic',
    name: 'Mecânico',
    desc: 'Conserte veículos quebrados',
    pay: 420,
    icon: '🔧',
    duration: 50
  },
  {
    id: 'courier',
    name: 'Motoboy',
    desc: 'Entregas rápidas de comida',
    pay: 220,
    icon: '🛵',
    duration: 30
  },
  {
    id: 'security',
    name: 'Segurança',
    desc: 'Patrulhe a cidade e proteja lojas',
    pay: 380,
    icon: '🛡️',
    duration: 70
  },
  {
    id: 'photographer',
    name: 'Fotógrafo',
    desc: 'Tire fotos de pontos turísticos',
    pay: 300,
    icon: '📷',
    duration: 40
  },
  {
    id: 'cleaner',
    name: 'Limpeza Urbana',
    desc: 'Limpe as ruas e parques',
    pay: 180,
    icon: '🧹',
    duration: 35
  },
  {
    id: 'pilot',
    name: 'Piloto de Drone',
    desc: 'Faça entregas aéreas',
    pay: 500,
    icon: '🚁',
    duration: 55
  }
];

class JobSystem {
  constructor(player) {
    this.player = player;
    this.currentJob = null;
    this.jobProgress = 0;
    this.jobTimer = null;
  }

  getAvailableJobs() {
    return JOBS;
  }

  startJob(jobId) {
    if (this.currentJob) {
      Events.emit('mission', 'Você já está em um trabalho! Termine primeiro.');
      return false;
    }

    const job = JOBS.find(j => j.id === jobId);
    if (!job) return false;

    this.currentJob = job;
    this.jobProgress = 0;

    Events.emit('mission', `${job.icon} Trabalho iniciado: ${job.name}. Complete em ${job.duration}s!`);
    
    // Simula progresso
    this.jobTimer = setInterval(() => {
      this.jobProgress += 2;
      if (this.jobProgress >= 100) {
        this.completeJob();
      } else {
        Events.emit('mission', `${job.icon} ${job.name}: ${this.jobProgress}% concluído`);
      }
    }, (job.duration * 1000) / 50);

    return true;
  }

  completeJob() {
    if (!this.currentJob) return;
    clearInterval(this.jobTimer);
    
    const pay = this.currentJob.pay + Math.floor(Math.random() * 80);
    this.player.addMoney(pay);
    this.player.stars += 1;
    Events.emit('stars', this.player.stars);
    
    Events.emit('mission', `✅ Trabalho concluído! +R$ ${Utils.formatMoney(pay)} | +1 ⭐`);
    
    this.currentJob = null;
    this.jobProgress = 0;
  }

  cancelJob() {
    if (this.jobTimer) clearInterval(this.jobTimer);
    this.currentJob = null;
    Events.emit('mission', 'Trabalho cancelado.');
  }
}
