// ASL to Text/Voice Translator
let video = null;
let stream = null;
let isCameraOn = false;
let currentModel = 'asl';
let stabilizationBuffer = [];
let stableChar = null;
let wordBuffer = "";
let sentence = "";
let lastRegisteredTime = Date.now();
let registrationDelay = 800; // Reduced to 0.8 seconds for faster response
let liveTranslate = true;
let processingFrame = false;
let lastAddedChar = null; // Track last ASL character added to prevent duplicates
let gestureBuffer = []; // Buffer for gesture recognizer
let lastGestureTime = Date.now();
let gestureDelay = 800; // Reduced to 0.8 seconds for faster response
let lastAddedGesture = null; // Track last gesture added to prevent duplicates

// Initialize video element when DOM is ready
function initVideoElement() {
    video = document.getElementById('videoElement');
    if (!video) {
        console.error('Video element not found!');
        // Try again after a short delay
        setTimeout(initVideoElement, 100);
    } else {
        console.log('Video element found:', video);
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initVideoElement);
} else {
    initVideoElement();
}

// Camera functions
async function startCamera() {
    console.log('Starting camera...');
    
    // Ensure video element is initialized
    if (!video) {
        video = document.getElementById('videoElement');
        if (!video) {
            console.error('Video element not found!');
            alert('Video element not found. Please refresh the page.');
            return;
        }
    }
    
    // Check if getUserMedia is available
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        const errorMsg = 'Your browser does not support camera access. Please use a modern browser like Chrome, Firefox, or Edge.';
        console.error(errorMsg);
        alert(errorMsg);
        return;
    }

    // Check if we're in a secure context (HTTPS or localhost)
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
        const errorMsg = 'Camera access requires HTTPS or localhost. Please access the site via http://localhost:5000';
        console.error(errorMsg);
        alert(errorMsg);
        return;
    }

    try {
        console.log('Requesting camera access...');
        // Request camera with better constraints
        stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                width: { ideal: 640 },
                height: { ideal: 480 },
                facingMode: 'user'
            },
            audio: false
        });
        
        console.log('Camera access granted, setting up video...');
        video.srcObject = stream;
        isCameraOn = true;
        document.getElementById('cameraToggle').innerHTML = 
            '<i class="bi bi-camera-video-off me-2"></i>Stop Camera';
        document.getElementById('cameraToggle').classList.remove('btn-primary');
        document.getElementById('cameraToggle').classList.add('btn-danger');
        
        // Wait for video to be ready, then start processing
        video.onloadedmetadata = () => {
            console.log('Video metadata loaded, starting playback...');
            video.play().then(() => {
                console.log('Video playing, starting frame processing...');
                // Start continuous frame processing
                setTimeout(() => {
                    processFrame();
                }, 500); // Small delay to ensure video is ready
            }).catch(err => {
                console.error('Error playing video:', err);
                alert('Error starting video playback: ' + err.message);
            });
        };
        
        video.onerror = (err) => {
            console.error('Video error:', err);
        };
        
    } catch (err) {
        console.error('Error accessing camera:', err);
        let errorMessage = 'Could not access camera. ';
        
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
            errorMessage += 'Please allow camera permissions in your browser settings and refresh the page.';
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
            errorMessage += 'No camera found. Please connect a camera and try again.';
        } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
            errorMessage += 'Camera is being used by another application. Please close other apps using the camera.';
        } else if (err.name === 'OverconstrainedError' || err.name === 'ConstraintNotSatisfiedError') {
            errorMessage += 'Camera does not support the requested settings.';
        } else {
            errorMessage += `Error: ${err.message || err.name}`;
        }
        
        alert(errorMessage);
    }
}

function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }
    isCameraOn = false;
    video.srcObject = null;
    document.getElementById('cameraToggle').innerHTML = 
        '<i class="bi bi-camera-video me-2"></i>Start Camera';
    document.getElementById('cameraToggle').classList.remove('btn-danger');
    document.getElementById('cameraToggle').classList.add('btn-primary');
}

// Process video frames and send to backend
async function processFrame() {
    if (!isCameraOn) {
        console.log('Camera is off, stopping frame processing');
        return;
    }
    
    // Check if video is ready
    if (!video || video.readyState !== video.HAVE_ENOUGH_DATA) {
        if (isCameraOn) {
            setTimeout(processFrame, 100);
        }
        return;
    }
    
    // Prevent multiple simultaneous requests
    if (processingFrame) {
        if (isCameraOn) {
            setTimeout(processFrame, 100);
        }
        return;
    }
    
    processingFrame = true;
    
    try {
        // Capture frame
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        
        if (canvas.width === 0 || canvas.height === 0) {
            console.warn('Video dimensions are zero, skipping frame');
            processingFrame = false;
            if (isCameraOn) {
                setTimeout(processFrame, 200);
            }
            return;
        }
        
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        
        if (currentModel === 'asl') {
            // For ASL model, send image to backend for landmark extraction and prediction
            const response = await fetch('/api/predict-asl', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: imageData })
            });
            
            if (!response.ok) {
                console.error('API error:', response.status, response.statusText);
                processingFrame = false;
                if (isCameraOn) {
                    setTimeout(processFrame, 200);
                }
                return;
            }
            
            const result = await response.json();
            
            // Display annotated image from backend
            if (result.annotated_image) {
                displayAnnotatedFrame(result.annotated_image);
            }
            
            if (result.success && result.prediction) {
                // Use Frequency Consistency logic
                handlePrediction(result.prediction);
            } else {
                // Update overlay if no hand detected
                if (!result.success && result.error && result.error.includes('No hand')) {
                    document.getElementById('predictionOverlay').textContent = 'No hand detected';
                    // Reset lastAddedChar when no hand is detected (allows same char again)
                    lastAddedChar = null;
                }
            }
        } else {
            // Gesture recognizer
            const response = await fetch('/api/predict-gesture', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: imageData })
            });
            
            if (!response.ok) {
                console.error('API error:', response.status, response.statusText);
                processingFrame = false;
                if (isCameraOn) {
                    setTimeout(processFrame, 200);
                }
                return;
            }
            
            const result = await response.json();
            
            // Display annotated image from backend
            if (result.annotated_image) {
                displayAnnotatedFrame(result.annotated_image);
            }
            
            if (result.success && result.prediction) {
                const gestureName = result.prediction;
                document.getElementById('predictionOverlay').textContent = `${gestureName} (${(result.confidence * 100).toFixed(1)}%)`;
                
                // Handle gesture with 30-frame buffer (20+ matches threshold)
                handleGesturePrediction(gestureName, result.confidence);
            }
        }
    } catch (error) {
        console.error('Prediction error:', error);
    } finally {
        processingFrame = false;
        
        // Continue processing frames
        if (isCameraOn) {
            setTimeout(processFrame, 200); // Process every ~200ms to avoid overloading
        }
    }
}

// Display annotated frame from backend (replaces video feed with annotated image)
function displayAnnotatedFrame(imageBase64) {
    if (!video) return;
    
    let overlayCanvas = document.getElementById('videoOverlayCanvas');
    if (!overlayCanvas) {
        overlayCanvas = document.createElement('canvas');
        overlayCanvas.id = 'videoOverlayCanvas';
        overlayCanvas.style.position = 'absolute';
        overlayCanvas.style.top = '0';
        overlayCanvas.style.left = '0';
        overlayCanvas.style.width = '100%';
        overlayCanvas.style.height = '100%';
        overlayCanvas.style.pointerEvents = 'none';
        overlayCanvas.style.zIndex = '2';
        const cameraContainer = document.querySelector('.camera-container');
        if (cameraContainer) {
            cameraContainer.style.position = 'relative';
            cameraContainer.appendChild(overlayCanvas);
        }
    }
    
    const img = new Image();
    img.onload = () => {
        // Set canvas size to match video dimensions
        const videoWidth = video.videoWidth || 640;
        const videoHeight = video.videoHeight || 480;
        
        overlayCanvas.width = videoWidth;
        overlayCanvas.height = videoHeight;
        
        const ctx = overlayCanvas.getContext('2d');
        ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
        // Draw annotated image to fill canvas
        ctx.drawImage(img, 0, 0, overlayCanvas.width, overlayCanvas.height);
    };
    img.onerror = () => {
        console.error('Error loading annotated image');
    };
    img.src = 'data:image/jpeg;base64,' + imageBase64;
}

// Predict gesture using MediaPipe gesture recognizer
async function predictGesture() {
    // Capture frame from video
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    
    const imageData = canvas.toDataURL('image/jpeg');
    
    try {
        const response = await fetch('/api/predict-gesture', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: imageData })
        });
        
        const result = await response.json();
        if (result.success) {
            document.getElementById('predictionOverlay').textContent = result.prediction;
        }
    } catch (error) {
        console.error('Gesture prediction error:', error);
    }
}

// Handle prediction with Frequency Consistency logic (optimized for lower latency)
function handlePrediction(predictedChar) {
    // Skip "Unknown" or invalid predictions
    if (!predictedChar || predictedChar === 'Unknown' || predictedChar === 'unknown' || 
        predictedChar === 'No Hand' || predictedChar === null || predictedChar === undefined) {
        return; // Don't process invalid predictions
    }
    
    // Frequency Consistency: Reduced to 20-frame buffer, need 15+ matches for faster response
    stabilizationBuffer.push(predictedChar);
    if (stabilizationBuffer.length > 20) {
        stabilizationBuffer.shift();
    }
    
    // Check if character is stable (appears in 15+ of last 20 frames)
    const charCount = stabilizationBuffer.filter(c => c === predictedChar).length;
    
    if (charCount >= 15) {  // Majority vote: 15 out of 20 frames (75% threshold)
        const currentTime = Date.now();
        
        // Cooldown: Only register if enough time has passed AND it's a different character
        // OR if it's space/period (always allow)
        const isSpaceOrPeriod = predictedChar === ' ' || predictedChar === '.';
        const isDifferentChar = predictedChar !== lastAddedChar;
        const timePassed = currentTime - lastRegisteredTime > registrationDelay;
        
        // Reset cooldown if we detect "nothing" (no hand) or different character
        if (predictedChar === null || predictedChar === undefined) {
            lastAddedChar = null; // Reset when hand is not detected
        }
        
        if ((isDifferentChar || isSpaceOrPeriod) && timePassed) {
            stableChar = predictedChar;
            lastRegisteredTime = currentTime;
            lastAddedChar = predictedChar; // Track what we just added
            
            // Update overlay with prediction
            document.getElementById('predictionOverlay').textContent = stableChar;
            
            // Handle word and sentence formation
            if (stableChar === ' ') {
                if (wordBuffer.trim()) {
                    // Speak word if live translate is on
                    if (liveTranslate) {
                        speakText(wordBuffer);
                    }
                    sentence += wordBuffer + " ";
                    document.getElementById('sentenceText').value = sentence.trim();
                }
                wordBuffer = "";
                document.getElementById('currentWord').textContent = "N/A";
                lastAddedChar = null; // Reset after space to allow same char again
            } else if (stableChar === '.') {
                if (wordBuffer.trim()) {
                    // Speak word if live translate is on
                    if (liveTranslate) {
                        speakText(wordBuffer);
                    }
                    sentence += wordBuffer + ".";
                    document.getElementById('sentenceText').value = sentence.trim();
                }
                wordBuffer = "";
                document.getElementById('currentWord').textContent = "N/A";
                lastAddedChar = null; // Reset after period
            } else {
                // Add character to word buffer (already filtered "Unknown" at start of function)
                wordBuffer += stableChar;
                document.getElementById('currentWord').textContent = wordBuffer;
                console.log('Added character to word:', stableChar, 'Word buffer:', wordBuffer);
            }
            
            // Enable speak button if sentence has content
            if (sentence.trim()) {
                document.getElementById('speakButton').disabled = false;
            }
        }
    }
}

// Handle gesture prediction with optimized buffer (lower latency)
function handleGesturePrediction(gestureName, confidence) {
    // Skip "Unknown" gestures - don't add them to sentence box
    if (!gestureName || gestureName === 'Unknown' || gestureName === 'unknown') {
        return; // Don't process unknown gestures
    }
    
    // Reduced to 20-frame buffer, need 14+ matches for faster response
    gestureBuffer.push(gestureName);
    if (gestureBuffer.length > 20) {
        gestureBuffer.shift();
    }
    
    // Check if gesture is stable (appears in 14+ of last 20 frames)
    const gestureCount = gestureBuffer.filter(g => g === gestureName).length;
    
    if (gestureCount >= 14) {  // 14 out of 20 frames (70% threshold)
        const currentTime = Date.now();
        
        // Only add if enough time has passed and it's a different gesture
        const isDifferentGesture = gestureName !== lastAddedGesture;
        const timePassed = currentTime - lastGestureTime > gestureDelay;
        
        if (isDifferentGesture && timePassed) {
            // Add gesture to sentence box with space (already filtered "Unknown" at start)
            sentence += gestureName + " ";
            document.getElementById('sentenceText').value = sentence.trim();
            
            // Speak if live translate is enabled
            if (liveTranslate) {
                speakText(gestureName);
            }
            
            lastGestureTime = currentTime;
            lastAddedGesture = gestureName;
            
            // Enable speak button
            document.getElementById('speakButton').disabled = false;
            
            console.log('Added gesture to sentence:', gestureName, 'Sentence:', sentence);
        }
    }
}

// Text to Speech
function speakText(text) {
    if (!text || !text.trim()) return;
    
    if ('speechSynthesis' in window) {
        // Cancel any ongoing speech to prevent overlap
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text.trim());
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        window.speechSynthesis.speak(utterance);
    }
}

// Start processing frames (called after camera starts)

// Event Listeners
document.getElementById('cameraToggle').addEventListener('click', () => {
    if (isCameraOn) {
        stopCamera();
    } else {
        startCamera();
    }
});

document.getElementById('modelSelector').addEventListener('change', (e) => {
    currentModel = e.target.value;
    // Reset buffers when switching models
    stabilizationBuffer = [];
    gestureBuffer = [];
    wordBuffer = "";
    lastAddedChar = null;
    lastAddedGesture = null;
    document.getElementById('predictionOverlay').textContent = "N/A";
    document.getElementById('currentWord').textContent = "N/A";
});

document.getElementById('speakButton').addEventListener('click', () => {
    const sentenceText = document.getElementById('sentenceText').value;
    if (sentenceText.trim()) {
        // Speak everything in the sentence box
        speakText(sentenceText);
    } else {
        alert('No sentence to speak. Please create a sentence first.');
    }
});

document.getElementById('resetButton').addEventListener('click', () => {
    wordBuffer = "";
    sentence = "";
    stabilizationBuffer = [];
    gestureBuffer = [];
    lastAddedChar = null;
    lastAddedGesture = null;
    lastRegisteredTime = Date.now();
    lastGestureTime = Date.now();
    document.getElementById('currentWord').textContent = "N/A";
    document.getElementById('sentenceText').value = "";
    document.getElementById('predictionOverlay').textContent = "N/A";
    document.getElementById('speakButton').disabled = true;
});

document.getElementById('liveTranslateToggle').addEventListener('change', (e) => {
    liveTranslate = e.target.checked;
});

