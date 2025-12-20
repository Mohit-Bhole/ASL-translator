// More Uses Page - Object Detector and Face Landmarker
let objectStream = null;
let faceStream = null;
let isObjectCameraOn = false;
let isFaceCameraOn = false;
let currentModel = 'object';

// Model selector - Wait for DOM
document.addEventListener('DOMContentLoaded', () => {
    const modelSelector = document.getElementById('modelSelector');
    if (!modelSelector) {
        console.error('Model selector not found!');
        return;
    }
    
    modelSelector.addEventListener('change', (e) => {
        currentModel = e.target.value;
        
        if (currentModel === 'object') {
            document.getElementById('objectDetectorSection').style.display = 'block';
            document.getElementById('faceLandmarkerSection').style.display = 'none';
            if (isFaceCameraOn) {
                stopFaceCamera();
            }
        } else {
            document.getElementById('objectDetectorSection').style.display = 'none';
            document.getElementById('faceLandmarkerSection').style.display = 'block';
            if (isObjectCameraOn) {
                stopObjectCamera();
            }
        }
    });
});

// Object Detector Functions
async function startObjectCamera() {
    // Check if getUserMedia is available
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('Your browser does not support camera access. Please use a modern browser like Chrome, Firefox, or Edge.');
        return;
    }

    // Check if we're in a secure context
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
        alert('Camera access requires HTTPS or localhost. Please access the site via http://localhost:5000');
        return;
    }

    try {
        objectStream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                width: { ideal: 640 },
                height: { ideal: 480 },
                facingMode: 'user'
            },
            audio: false
        });
        const video = document.getElementById('objectVideo');
        video.srcObject = objectStream;
        video.style.display = 'block'; // Ensure video is visible
        video.play();
        isObjectCameraOn = true;
        
        document.getElementById('objectCameraToggle').innerHTML = 
            '<i class="bi bi-camera-video-off me-2"></i>Stop Camera';
        document.getElementById('objectCameraToggle').classList.remove('btn-primary');
        document.getElementById('objectCameraToggle').classList.add('btn-danger');
        
        video.onloadedmetadata = () => {
            console.log('Object video metadata loaded, starting detection...');
            console.log('Video dimensions:', video.videoWidth, video.videoHeight);
            // Initialize canvas overlay dimensions
            const overlayCanvas = document.getElementById('objectVideoOverlay');
            if (overlayCanvas) {
                overlayCanvas.width = video.videoWidth || 640;
                overlayCanvas.height = video.videoHeight || 480;
                console.log('Canvas overlay initialized:', overlayCanvas.width, 'x', overlayCanvas.height);
            }
            processObjectDetection();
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
        } else {
            errorMessage += `Error: ${err.message || err.name}`;
        }
        
        alert(errorMessage);
    }
}

function stopObjectCamera() {
    if (objectStream) {
        objectStream.getTracks().forEach(track => track.stop());
        objectStream = null;
    }
    isObjectCameraOn = false;
    const video = document.getElementById('objectVideo');
    video.srcObject = null;
    
    document.getElementById('objectCameraToggle').innerHTML = 
        '<i class="bi bi-camera-video me-2"></i>Start Camera';
    document.getElementById('objectCameraToggle').classList.remove('btn-danger');
    document.getElementById('objectCameraToggle').classList.add('btn-primary');
}

async function processObjectDetection() {
    if (!isObjectCameraOn) return;
    
    const video = document.getElementById('objectVideo');
    if (!video || video.readyState !== video.HAVE_ENOUGH_DATA) {
        if (isObjectCameraOn) {
            setTimeout(processObjectDetection, 200);
        }
        return;
    }
    
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    
    if (canvas.width === 0 || canvas.height === 0) {
        if (isObjectCameraOn) {
            setTimeout(processObjectDetection, 200);
        }
        return;
    }
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    const imageData = canvas.toDataURL('image/jpeg', 0.8);
    
    try {
        const response = await fetch('/api/detect-objects', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: imageData })
        });
        
        if (!response.ok) {
            console.error('API error:', response.status, response.statusText);
            if (isObjectCameraOn) {
                setTimeout(processObjectDetection, 500);
            }
            return;
        }
        
        const result = await response.json();
        
        // Check for errors
        if (!result.success) {
            console.error('Object detection failed:', result.error);
            alert(result.error || 'Error detecting objects');
            if (isObjectCameraOn) {
                setTimeout(processObjectDetection, 500);
            }
            return;
        }
        
        console.log('Object detection result:', result.success, result.results?.length || 0, 'objects');
        
        if (result.success) {
            displayObjectResults(result.results || []);
            // Display annotated image from backend (like MediaPipe Studio)
            if (result.annotated_image) {
                console.log('Displaying annotated image for object detection');
                displayAnnotatedFrame('objectVideo', result.annotated_image);
            } else {
                // Clear canvas if no annotated image
                const overlayCanvas = document.getElementById('objectVideoOverlay');
                if (overlayCanvas) {
                    const ctx = overlayCanvas.getContext('2d');
                    ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
                }
            }
        } else {
            console.error('Object detection failed:', result.error);
        }
    } catch (error) {
        console.error('Object detection error:', error);
    }
    
    if (isObjectCameraOn) {
        setTimeout(processObjectDetection, 500); // Process every 500ms
    }
}

function displayObjectResults(results) {
    const resultsDiv = document.getElementById('objectResults');
    
    if (results.length === 0) {
        resultsDiv.innerHTML = '<p class="text-muted">No objects detected</p>';
        return;
    }
    
    let html = '<ul class="list-unstyled">';
    results.forEach(obj => {
        html += `<li class="mb-2">
            <strong>${obj.category}</strong> 
            <span class="badge bg-primary">${(obj.score * 100).toFixed(1)}%</span>
        </li>`;
    });
    html += '</ul>';
    resultsDiv.innerHTML = html;
}

// Display annotated frame from backend (like MediaPipe Studio demos)
function displayAnnotatedFrame(videoId, imageBase64) {
    const video = document.getElementById(videoId);
    if (!video) {
        console.error('Video element not found:', videoId);
        return;
    }
    
    // Use the correct canvas ID from HTML (objectVideoOverlay or faceVideoOverlay)
    const canvasId = videoId === 'objectVideo' ? 'objectVideoOverlay' : 'faceVideoOverlay';
    let overlayCanvas = document.getElementById(canvasId);
    
    if (!overlayCanvas) {
        console.log('Creating overlay canvas:', canvasId);
        // Create canvas if it doesn't exist
        overlayCanvas = document.createElement('canvas');
        overlayCanvas.id = canvasId;
        overlayCanvas.style.position = 'absolute';
        overlayCanvas.style.top = '0';
        overlayCanvas.style.left = '0';
        overlayCanvas.style.width = '100%';
        overlayCanvas.style.height = '100%';
        overlayCanvas.style.pointerEvents = 'none';
        overlayCanvas.style.zIndex = '10';
        
        const container = video.parentElement;
        if (container) {
            container.style.position = 'relative';
            container.appendChild(overlayCanvas);
            console.log('Canvas added to container');
        } else {
            console.error('Container not found for video:', videoId);
            return;
        }
    }
    
    const img = new Image();
    img.onload = () => {
        // Get actual video dimensions
        const videoWidth = video.videoWidth || 640;
        const videoHeight = video.videoHeight || 480;
        
        // Set canvas internal dimensions to match video exactly
        overlayCanvas.width = videoWidth;
        overlayCanvas.height = videoHeight;
        
        // Get video display size for CSS
        const videoRect = video.getBoundingClientRect();
        if (videoRect.width > 0 && videoRect.height > 0) {
            overlayCanvas.style.width = videoRect.width + 'px';
            overlayCanvas.style.height = videoRect.height + 'px';
        }
        
        const ctx = overlayCanvas.getContext('2d');
        ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
        
        // Draw the annotated image scaled to match video dimensions
        ctx.drawImage(img, 0, 0, overlayCanvas.width, overlayCanvas.height);
        console.log('✓ Annotated image drawn on canvas:', canvasId);
        console.log('  Canvas size:', overlayCanvas.width, 'x', overlayCanvas.height);
        console.log('  Video size:', videoWidth, 'x', videoHeight);
        console.log('  Display size:', videoRect.width, 'x', videoRect.height);
    };
    img.onerror = (err) => {
        console.error('✗ Error loading annotated image:', err);
        console.error('  Image base64 length:', imageBase64 ? imageBase64.length : 0);
        console.error('  Image base64 preview:', imageBase64 ? imageBase64.substring(0, 50) + '...' : 'null');
    };
    
    // Ensure we have the data URL prefix - backend returns raw base64
    if (imageBase64 && !imageBase64.startsWith('data:')) {
        img.src = 'data:image/jpeg;base64,' + imageBase64;
    } else if (imageBase64) {
        img.src = imageBase64;
    } else {
        console.error('No image base64 data provided');
    }
}

// Face Landmarker Functions
async function startFaceCamera() {
    // Check if getUserMedia is available
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('Your browser does not support camera access. Please use a modern browser like Chrome, Firefox, or Edge.');
        return;
    }

    // Check if we're in a secure context
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
        alert('Camera access requires HTTPS or localhost. Please access the site via http://localhost:5000');
        return;
    }

    try {
        faceStream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                width: { ideal: 640 },
                height: { ideal: 480 },
                facingMode: 'user'
            },
            audio: false
        });
        const video = document.getElementById('faceVideo');
        video.srcObject = faceStream;
        video.style.display = 'block'; // Ensure video is visible
        video.play();
        isFaceCameraOn = true;
        
        document.getElementById('faceCameraToggle').innerHTML = 
            '<i class="bi bi-camera-video-off me-2"></i>Stop Camera';
        document.getElementById('faceCameraToggle').classList.remove('btn-primary');
        document.getElementById('faceCameraToggle').classList.add('btn-danger');
        
        video.onloadedmetadata = () => {
            console.log('Face video metadata loaded, starting detection...');
            console.log('Video dimensions:', video.videoWidth, video.videoHeight);
            // Initialize canvas overlay dimensions
            const overlayCanvas = document.getElementById('faceVideoOverlay');
            if (overlayCanvas) {
                overlayCanvas.width = video.videoWidth || 640;
                overlayCanvas.height = video.videoHeight || 480;
                console.log('Canvas overlay initialized:', overlayCanvas.width, 'x', overlayCanvas.height);
            }
            processFaceDetection();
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
        } else {
            errorMessage += `Error: ${err.message || err.name}`;
        }
        
        alert(errorMessage);
    }
}

function stopFaceCamera() {
    if (faceStream) {
        faceStream.getTracks().forEach(track => track.stop());
        faceStream = null;
    }
    isFaceCameraOn = false;
    const video = document.getElementById('faceVideo');
    video.srcObject = null;
    
    document.getElementById('faceCameraToggle').innerHTML = 
        '<i class="bi bi-camera-video me-2"></i>Start Camera';
    document.getElementById('faceCameraToggle').classList.remove('btn-danger');
    document.getElementById('faceCameraToggle').classList.add('btn-primary');
}

async function processFaceDetection() {
    if (!isFaceCameraOn) return;
    
    const video = document.getElementById('faceVideo');
    if (!video || video.readyState !== video.HAVE_ENOUGH_DATA) {
        if (isFaceCameraOn) {
            setTimeout(processFaceDetection, 200);
        }
        return;
    }
    
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    
    if (canvas.width === 0 || canvas.height === 0) {
        if (isFaceCameraOn) {
            setTimeout(processFaceDetection, 200);
        }
        return;
    }
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    const imageData = canvas.toDataURL('image/jpeg', 0.8);
    
    try {
        const response = await fetch('/api/detect-face-landmarks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: imageData })
        });
        
        if (!response.ok) {
            console.error('API error:', response.status, response.statusText);
            if (isFaceCameraOn) {
                setTimeout(processFaceDetection, 500);
            }
            return;
        }
        
        const result = await response.json();
        
        // Check for errors
        if (!result.success) {
            console.error('Face detection failed:', result.error);
            alert(result.error || 'Error detecting faces');
            if (isFaceCameraOn) {
                setTimeout(processFaceDetection, 500);
            }
            return;
        }
        
        console.log('Face detection result:', result.success, result.face_count || 0, 'faces');
        console.log('Annotated image present:', !!result.annotated_image, 'Length:', result.annotated_image ? result.annotated_image.length : 0);
        
        if (result.success) {
            // Display annotated image from backend (like MediaPipe Studio)
            if (result.annotated_image) {
                console.log('Displaying annotated image for face detection, base64 length:', result.annotated_image.length);
                displayAnnotatedFrame('faceVideo', result.annotated_image);
            } else {
                console.warn('No annotated image in response');
                // Clear canvas if no annotated image
                const overlayCanvas = document.getElementById('faceVideoOverlay');
                if (overlayCanvas) {
                    const ctx = overlayCanvas.getContext('2d');
                    ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
                }
            }
            
            // Update face results display
            if (result.face_count !== undefined) {
                const faceResults = document.getElementById('faceResults');
                if (faceResults) {
                    if (result.face_count > 0) {
                        faceResults.innerHTML = `<p class="text-success"><strong>${result.face_count} face(s) detected</strong></p>`;
                    } else {
                        faceResults.innerHTML = '<p class="text-muted">No face detected</p>';
                    }
                }
            }
        } else {
            console.error('Face detection failed:', result.error);
        }
    } catch (error) {
        console.error('Face detection error:', error);
    }
    
    if (isFaceCameraOn) {
        setTimeout(processFaceDetection, 500); // Process every 500ms
    }
}

function displayFaceResults(results) {
    const resultsDiv = document.getElementById('faceResults');
    
    if (results.face_count === 0) {
        resultsDiv.innerHTML = '<p class="text-muted">No face detected</p>';
        return;
    }
    
    let html = `<p><strong>Faces Detected:</strong> ${results.face_count}</p>`;
    html += `<p><strong>Landmarks per face:</strong> ${results.face_landmarks[0]?.length || 0}</p>`;
    resultsDiv.innerHTML = html;
}

// Event Listeners - Wait for DOM
document.addEventListener('DOMContentLoaded', () => {
    const objectCameraToggle = document.getElementById('objectCameraToggle');
    const faceCameraToggle = document.getElementById('faceCameraToggle');
    
    if (!objectCameraToggle) {
        console.error('Object camera toggle button not found!');
    } else {
        objectCameraToggle.addEventListener('click', () => {
            if (isObjectCameraOn) {
                stopObjectCamera();
            } else {
                startObjectCamera();
            }
        });
    }
    
    if (!faceCameraToggle) {
        console.error('Face camera toggle button not found!');
    } else {
        faceCameraToggle.addEventListener('click', () => {
            if (isFaceCameraOn) {
                stopFaceCamera();
            } else {
                startFaceCamera();
            }
        });
    }
});

