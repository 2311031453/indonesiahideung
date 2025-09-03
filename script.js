document.addEventListener('DOMContentLoaded', function() {
    // Elements
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('file-input');
    const controlsSection = document.getElementById('controls-section');
    const previewSection = document.getElementById('preview-section');
    const originalImg = document.getElementById('original-img');
    const previewCanvas = document.getElementById('preview-canvas');
    const ctx = previewCanvas.getContext('2d');
    const colorOptions = document.querySelectorAll('.color-option');
    const grainSlider = document.getElementById('grain-slider');
    const grainValue = document.getElementById('grain-value');
    const invertBtn = document.getElementById('invert-btn');
    const convertBtn = document.getElementById('convert-btn');
    const downloadBtn = document.getElementById('download-btn');
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = themeToggle.querySelector('.theme-icon');
    
    // State variables
    let originalImage = null;
    let currentColors = 'bravePink-heroGreen';
    let grainIntensity = 0;
    let invert = false;
    
    // Color definitions
    const colorPresets = {
        'bravePink-heroGreen': { color1: [255, 62, 130], color2: [0, 210, 106] },
        'resistanceBlue-bravePink': { color1: [45, 91, 255], color2: [255, 62, 130] },
        'heroGreen-resistanceBlue': { color1: [0, 210, 106], color2: [45, 91, 255] }
    };
    
    // Theme toggle
    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        if (currentTheme === 'dark') {
            document.documentElement.removeAttribute('data-theme');
            themeIcon.src = 'assets/dark.svg';
            localStorage.setItem('theme', 'light');
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            themeIcon.src = 'assets/light.svg';
            localStorage.setItem('theme', 'dark');
        }
    });
    
    // Check for saved theme preference
    if (localStorage.getItem('theme') === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeIcon.src = 'assets/light.svg';
    }
    
    // Upload handling
    uploadArea.addEventListener('click', () => fileInput.click());
    
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        
        if (e.dataTransfer.files.length) {
            fileInput.files = e.dataTransfer.files;
            handleFileSelect(e.dataTransfer.files[0]);
        }
    });
    
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length) {
            handleFileSelect(e.target.files[0]);
        }
    });
    
    function handleFileSelect(file) {
        if (!file.type.match('image.*')) {
            alert('Please select an image file.');
            return;
        }
        
        const reader = new FileReader();
        
        reader.onload = function(e) {
            originalImage = new Image();
            originalImage.onload = function() {
                // Show the image and controls
                originalImg.src = e.target.result;
                controlsSection.style.display = 'block';
                previewSection.style.display = 'block';
                
                // Set up canvas
                previewCanvas.width = originalImage.width;
                previewCanvas.height = originalImage.height;
                
                // Apply default effect
                applyDuotoneEffect();
            };
            originalImage.src = e.target.result;
        };
        
        reader.readAsDataURL(file);
    }
    
    // Color selection
    colorOptions.forEach(option => {
        option.addEventListener('click', () => {
            colorOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            currentColors = option.dataset.colors;
            applyDuotoneEffect();
        });
    });
    
    // Grain effect
    grainSlider.addEventListener('input', () => {
        grainIntensity = parseInt(grainSlider.value);
        grainValue.textContent = `${grainIntensity}%`;
        applyDuotoneEffect();
    });
    
    // Invert colors
    invertBtn.addEventListener('click', () => {
        invert = !invert;
        invertBtn.classList.toggle('active');
        applyDuotoneEffect();
    });
    
    // Apply effect
    convertBtn.addEventListener('click', applyDuotoneEffect);
    
    // Download result
    downloadBtn.addEventListener('click', () => {
        const link = document.createElement('a');
        link.download = 'duotone-image.png';
        link.href = previewCanvas.toDataURL('image/png');
        link.click();
    });
    
    // Main effect function
    function applyDuotoneEffect() {
        if (!originalImage) return;
        
        // Draw original image to canvas
        ctx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
        ctx.drawImage(originalImage, 0, 0);
        
        // Get image data
        const imageData = ctx.getImageData(0, 0, previewCanvas.width, previewCanvas.height);
        const data = imageData.data;
        
        // Get selected colors
        const colors = colorPresets[currentColors];
        const [r1, g1, b1] = colors.color1;
        const [r2, g2, b2] = colors.color2;
        
        // Apply duotone effect
        for (let i = 0; i < data.length; i += 4) {
            // Calculate grayscale value (luminance)
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const gray = 0.3 * r + 0.59 * g + 0.11 * b;
            
            // Map grayscale to two colors
            const ratio = gray / 255;
            data[i] = Math.round(r1 * ratio + r2 * (1 - ratio));
            data[i + 1] = Math.round(g1 * ratio + g2 * (1 - ratio));
            data[i + 2] = Math.round(b1 * ratio + b2 * (1 - ratio));
            
            // Apply invert if needed
            if (invert) {
                data[i] = 255 - data[i];
                data[i + 1] = 255 - data[i + 1];
                data[i + 2] = 255 - data[i + 2];
            }
        }
        
        // Put modified image data back to canvas
        ctx.putImageData(imageData, 0, 0);
        
        // Apply grain effect if needed
        if (grainIntensity > 0) {
            applyGrainEffect(grainIntensity);
        }
    }
    
    function applyGrainEffect(intensity) {
        const imageData = ctx.getImageData(0, 0, previewCanvas.width, previewCanvas.height);
        const data = imageData.data;
        const intensityFactor = intensity / 100;
        
        for (let i = 0; i < data.length; i += 4) {
            // Generate random noise
            const noise = (Math.random() - 0.5) * 255 * intensityFactor;
            
            // Apply noise to each channel
            data[i] = clamp(data[i] + noise);
            data[i + 1] = clamp(data[i + 1] + noise);
            data[i + 2] = clamp(data[i + 2] + noise);
        }
        
        ctx.putImageData(imageData, 0, 0);
    }
    
    function clamp(value) {
        return Math.max(0, Math.min(255, value));
    }
});