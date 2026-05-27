class MantraPlayer {
    constructor() {
        this.audio = new Audio();
        this.isPlaying = false;
        this.isLooping = false;
        
        this.btnPlay = document.getElementById('btn-play');
        this.btnLoop = document.getElementById('btn-loop');
        this.progressBar = document.getElementById('player-progress');
        this.timeDisplay = document.getElementById('player-time');
        this.speedSelect = document.getElementById('playback-speed');
        this.volumeControl = document.getElementById('volume-control');
        this.playerBar = document.getElementById('player-bar');
        
        this.initEvents();
    }

    initEvents() {
        this.btnPlay.addEventListener('click', () => this.togglePlay());
        this.btnLoop.addEventListener('click', () => this.toggleLoop());
        
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('loadedmetadata', () => this.updateProgress());
        this.audio.addEventListener('ended', () => {
            if (!this.isLooping) {
                this.isPlaying = false;
                this.btnPlay.innerText = '▶️';
            }
        });

        this.progressBar.addEventListener('input', (e) => {
            const time = (e.target.value / 100) * this.audio.duration;
            this.audio.currentTime = time;
        });

        this.speedSelect.addEventListener('change', (e) => {
            this.audio.playbackRate = parseFloat(e.target.value);
        });

        this.volumeControl.addEventListener('input', (e) => {
            this.audio.volume = parseFloat(e.target.value);
        });

        // Space to play/pause
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && document.activeElement.tagName !== 'INPUT') {
                e.preventDefault();
                this.togglePlay();
            }
        });
    }

    load(mantra) {
        // Prefer local audio if available, else original URL
        const src = mantra.audio_local ? `/${mantra.audio_local}` : mantra.audio_url;
        if (!src) return;

        this.audio.src = src;
        this.playerBar.classList.remove('hidden');
        document.getElementById('player-title').innerText = mantra.title_hi || mantra.title;
        document.getElementById('player-subtitle').innerText = `${mantra.category_name} - Chapter ${mantra.chapter}, Verse ${mantra.verse}`;
        
        this.play();
    }

    play() {
        this.audio.play();
        this.isPlaying = true;
        this.btnPlay.innerText = '⏸️';
    }

    pause() {
        this.audio.pause();
        this.isPlaying = false;
        this.btnPlay.innerText = '▶️';
    }

    togglePlay() {
        if (this.isPlaying) this.pause();
        else this.play();
    }

    toggleLoop() {
        this.isLooping = !this.isLooping;
        this.audio.loop = this.isLooping;
        this.btnLoop.style.opacity = this.isLooping ? '1' : '0.5';
        this.btnLoop.style.background = this.isLooping ? 'var(--primary-color)' : 'transparent';
    }

    updateProgress() {
        if (!this.audio.duration) return;
        const percent = (this.audio.currentTime / this.audio.duration) * 100;
        this.progressBar.value = percent;
        
        const current = this.formatTime(this.audio.currentTime);
        const total = this.formatTime(this.audio.duration);
        this.timeDisplay.innerText = `${current} / ${total}`;
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
}

window.player = new MantraPlayer();
