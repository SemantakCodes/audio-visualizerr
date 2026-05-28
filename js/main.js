document.addEventListener('DOMContentLoaded', () => {
    const TRACK_URL = 'audio/loveMeNot.mp3';
    const visualizer = new AudioVisualizer('visualizerCanvas', TRACK_URL);

    const playBtn = document.getElementById('playBtn');
    const sensitivitySlider = document.getElementById('sensitivitySlider');
    const indicator = document.querySelector('.status-indicator');

    playBtn.addEventListener('click', () => {
        visualizer.start();
        
        // Shift UI state to strict active tracking parameters
        playBtn.innerText = "PLAYING...";
        playBtn.classList.add('active');
        indicator.classList.add('active');
    });

    sensitivitySlider.addEventListener('input', (e) => {
        visualizer.setSensitivity(parseFloat(e.target.value));
    });
});