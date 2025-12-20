// Text/Voice to ASL Translator - Windows Dictation Helper
let aslImages = [];
let currentImageIndex = 0;
let slideshowInterval = null;
let slideshowSpeed = 800; // milliseconds
let inputDebounceTimer = null;
let lastInputValue = '';

// Show toast notification
function showToast(message, duration = 3000) {
    // Remove existing toast if any
    const existingToast = document.getElementById('dictationToast');
    if (existingToast) {
        existingToast.remove();
    }
    
    // Create toast element
    const toast = document.createElement('div');
    toast.id = 'dictationToast';
    toast.className = 'toast show position-fixed top-0 start-50 translate-middle-x mt-3';
    toast.style.zIndex = '9999';
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `
        <div class="toast-header bg-info text-white">
            <i class="bi bi-keyboard me-2"></i>
            <strong class="me-auto">Windows Dictation</strong>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast"></button>
        </div>
        <div class="toast-body">
            ${message}
        </div>
    `;
    
    document.body.appendChild(toast);
    
    // Auto-remove after duration
    setTimeout(() => {
        if (toast.parentNode) {
            toast.remove();
        }
    }, duration);
}

// Convert text to ASL
async function convertToASL(text) {
    if (!text.trim()) {
        const statusEl = document.getElementById('recognitionStatus');
        if (statusEl) statusEl.innerHTML = '<i class="bi bi-exclamation-triangle me-2 text-warning"></i>Please enter some text';
        return;
    }

    try {
        const response = await fetch('/api/text-to-asl', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: text })
        });

        const result = await response.json();
        
        // Check for errors
        if (!result.success) {
            const statusEl = document.getElementById('recognitionStatus');
            if (statusEl) statusEl.innerHTML = `<i class="bi bi-exclamation-triangle me-2 text-warning"></i>${result.error || 'Error converting text to ASL'}`;
            return;
        }
        
        if (result.success && result.images && result.images.length > 0) {
            aslImages = result.images;
            currentImageIndex = 0;
            startSlideshow();
            
            // Update status
            const statusEl = document.getElementById('recognitionStatus');
            if (statusEl) {
                statusEl.innerHTML = `<i class="bi bi-check-circle me-2 text-success"></i>Converted to ASL (${result.images.length} signs)`;
            }
        } else {
            const statusEl = document.getElementById('recognitionStatus');
            if (statusEl) statusEl.innerHTML = '<i class="bi bi-exclamation-triangle me-2 text-warning"></i>No ASL images found for the entered text';
        }
    } catch (error) {
        console.error('Error converting to ASL:', error);
        const statusEl = document.getElementById('recognitionStatus');
        if (statusEl) statusEl.innerHTML = '<i class="bi bi-exclamation-triangle me-2 text-danger"></i>Error converting text to ASL';
    }
}

// Start slideshow
function startSlideshow() {
    if (slideshowInterval) {
        clearInterval(slideshowInterval);
    }

    document.getElementById('aslPlaceholder').style.display = 'none';
    document.getElementById('aslImage').style.display = 'block';
    
    showCurrentImage();
    
    slideshowInterval = setInterval(() => {
        currentImageIndex = (currentImageIndex + 1) % aslImages.length;
        showCurrentImage();
    }, slideshowSpeed);
}

// Show current image
function showCurrentImage() {
    if (aslImages.length === 0) return;
    
    const img = document.getElementById('aslImage');
    img.classList.add('fade-out');
    
    setTimeout(() => {
        img.src = aslImages[currentImageIndex];
        img.classList.remove('fade-out');
        img.classList.add('fade-in');
        
        setTimeout(() => {
            img.classList.remove('fade-in');
        }, 500);
    }, 250);
}

// Stop slideshow
function stopSlideshow() {
    if (slideshowInterval) {
        clearInterval(slideshowInterval);
        slideshowInterval = null;
    }
    document.getElementById('aslImage').style.display = 'none';
    document.getElementById('aslPlaceholder').style.display = 'block';
}

// Show all signs
async function showAllSigns() {
    const text = document.getElementById('textInput').value.trim();
    if (!text) {
        alert('Please enter some text first');
        return;
    }

    try {
        const response = await fetch('/api/text-to-asl', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: text })
        });

        const result = await response.json();
        
        // Check for errors
        if (!result.success) {
            alert(result.error || 'Error loading ASL signs');
            return;
        }
        
        if (result.success && result.images.length > 0) {
            const grid = document.getElementById('allSignsGrid');
            grid.innerHTML = '';
            
            result.images.forEach((imgSrc, index) => {
                const col = document.createElement('div');
                col.className = 'col-md-3 col-sm-4 col-6';
                col.innerHTML = `
                    <div class="text-center">
                        <img src="${imgSrc}" class="img-fluid rounded mb-2" alt="ASL Sign ${index + 1}">
                        <p class="small text-muted">Sign ${index + 1}</p>
                    </div>
                `;
                grid.appendChild(col);
            });

            const modal = new bootstrap.Modal(document.getElementById('showAllModal'));
            modal.show();
        } else {
            alert('No ASL images found');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error loading ASL signs');
    }
}

// Event Listeners - Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', () => {
    // Verify elements exist
    const micButton = document.getElementById('micButton');
    const convertButton = document.getElementById('convertButton');
    const textInput = document.getElementById('textInput');
    const recognitionStatus = document.getElementById('recognitionStatus');
    
    if (!micButton) {
        console.error('Mic button missing!');
        return;
    }
    if (!convertButton) {
        console.error('Convert button missing!');
        return;
    }
    if (!textInput) {
        console.error('Text input missing!');
        return;
    }
    
    // Update mic button to indicate Windows Dictation helper
    micButton.innerHTML = '<i class="bi bi-keyboard me-2"></i>Use Windows Dictation';
    micButton.classList.remove('btn-success');
    micButton.classList.add('btn-info'); // Blue color to indicate helper
    
    // Microphone button event listener - Windows Dictation Helper
    micButton.addEventListener('click', () => {
        console.log('Windows Dictation helper clicked');
        
        // Focus the text input box
        textInput.focus();
        
        // Show toast notification
        showToast('Listening Mode: Press <kbd>Win + H</kbd> to speak.', 4000);
        
        // Update status
        if (recognitionStatus) {
            recognitionStatus.innerHTML = '<i class="bi bi-info-circle me-2"></i>Press <kbd>Win + H</kbd> to start Windows Dictation';
        }
    });
    
    // Auto-detect input from Windows Dictation with debounce
    textInput.addEventListener('input', (e) => {
        const currentValue = textInput.value;
        lastInputValue = currentValue;
        
        // Clear existing debounce timer
        if (inputDebounceTimer) {
            clearTimeout(inputDebounceTimer);
        }
        
        // Update status to show dictation is active
        if (recognitionStatus && currentValue.trim()) {
            recognitionStatus.innerHTML = '<i class="bi bi-mic-fill me-2 text-success"></i>Dictation active...';
        }
        
        // Set debounce timer - if user pauses for 2 seconds, auto-convert
        inputDebounceTimer = setTimeout(() => {
            if (textInput.value.trim() && textInput.value === lastInputValue) {
                console.log('User paused for 2 seconds, auto-converting to ASL...');
                if (recognitionStatus) {
                    recognitionStatus.innerHTML = '<i class="bi bi-check-circle me-2 text-success"></i>Auto-converting to ASL...';
                }
                convertToASL(textInput.value.trim());
            }
        }, 2000); // 2 second pause detection
    });
    
    // Convert button event listener
    convertButton.addEventListener('click', () => {
        const text = textInput.value.trim();
        if (text) {
            convertToASL(text);
        } else {
            const statusEl = document.getElementById('recognitionStatus');
            if (statusEl) statusEl.innerHTML = '<i class="bi bi-exclamation-triangle me-2 text-warning"></i>Please enter some text or use Windows Dictation';
        }
    });
    
    // Clear button
    const clearButton = document.getElementById('clearButton');
    if (clearButton) {
        clearButton.addEventListener('click', () => {
            textInput.value = '';
            lastInputValue = '';
            if (inputDebounceTimer) {
                clearTimeout(inputDebounceTimer);
                inputDebounceTimer = null;
            }
            const statusEl = document.getElementById('recognitionStatus');
            if (statusEl) statusEl.innerHTML = '';
            stopSlideshow();
            aslImages = [];
            currentImageIndex = 0;
        });
    }
    
    // Speed slider
    const speedSlider = document.getElementById('speedSlider');
    const speedValue = document.getElementById('speedValue');
    if (speedSlider && speedValue) {
        speedSlider.addEventListener('input', (e) => {
            slideshowSpeed = parseInt(e.target.value);
            speedValue.textContent = slideshowSpeed + 'ms';
            if (slideshowInterval) {
                stopSlideshow();
                startSlideshow();
            }
        });
    }
    
    // Show all button
    const showAllButton = document.getElementById('showAllButton');
    if (showAllButton) {
        showAllButton.addEventListener('click', () => {
            showAllSigns();
        });
    }
    
    // Text input keypress
    if (textInput) {
        textInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                convertButton.click();
            }
        });
    }
});
