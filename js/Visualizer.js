class AudioVisualizer {
    constructor(canvasId, audioUrl) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.audioUrl = audioUrl;
        this.sensitivity = 2.5;
        this.isPlaying = false;
        
        this.setupCanvas();
        window.addEventListener('resize', () => this.setupCanvas());
    }

    setupCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    async start() {
        if (this.isPlaying) return;

        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        this.analyser = this.audioCtx.createAnalyser();
        this.analyser.fftSize = 256; 
        
        this.audio = new Audio(this.audioUrl);
        this.audio.crossOrigin = "anonymous";
        this.audio.loop = true;
        
        this.source = this.audioCtx.createMediaElementSource(this.audio);
        this.source.connect(this.analyser);
        this.analyser.connect(this.audioCtx.destination);
        
        this.bufferLength = this.analyser.frequencyBinCount;
        this.dataArray = new Uint8Array(this.bufferLength);
        
        await this.audioCtx.resume();
        this.audio.play();
        this.isPlaying = true;
        
        this.render();
    }

    setSensitivity(value) {
        this.sensitivity = value;
    }

    render() {
        requestAnimationFrame(() => this.render());
        this.analyser.getByteFrequencyData(this.dataArray);

        // Solid background draw with a very tight decay trail to prevent screen muddying
        this.ctx.fillStyle = 'rgba(10, 10, 12, 0.25)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Render clean structural grid guidelines in the background
        this.drawSystemGrid();

        const barWidth = (this.canvas.width / this.bufferLength);
        let x = 0;

        for (let i = 0; i < this.bufferLength; i++) {
            const amplitude = this.dataArray[i];
            const barHeight = amplitude * this.sensitivity;

            // Matte hardware gray base color with subtle amber shifting based on intensity
            let r = 50 + Math.floor(amplitude * 0.7);
            let g = 52 + Math.floor(amplitude * 0.4);
            let b = 60;

            if (amplitude > 160) {
                // Shift high amplitudes into deep matte orange instead of neon pinks
                r = 230; g = 130; b = 0;
            }

            this.ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
            
            // Clean, perfectly gaped solid bars shooting from the vertical center outwards
            const centerY = this.canvas.height / 2;
            this.ctx.fillRect(x, centerY - (barHeight / 2), barWidth - 2, barHeight);

            x += barWidth;
        }
    }

    drawSystemGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
        this.ctx.lineWidth = 1;
        
        // Simple horizontal center tracking line
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.canvas.height / 2);
        this.ctx.lineTo(this.canvas.width, this.canvas.height / 2);
        this.ctx.stroke();
    }
}