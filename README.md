# ASL Bridge 🌉

**Bridging communication gaps through innovative technology**

> 🌍 Public Repository: This project is shared publicly for educational, research, and further development purposes.
ASL Bridge is a comprehensive web application that enables real-time translation between American Sign Language (ASL) and spoken/written language. Built with Flask, MediaPipe, and modern web technologies, it provides an accessible platform for communication between Deaf and hearing communities.

---

## Screenshots
![Home-page](https://github.com/Mohit-Bhole/ASL-translator/blob/b0aea975aed1a438606bc22f5918846a9b8662f6/Screenshot%202025-12-07%20181025.png)
![Prediction-page](https://github.com/Mohit-Bhole/ASL-translator/blob/829b4f3efb624059d0ae4c16866bdf9c9b817e51/file_000000007e1c82119083cc7b423503c0.png)
![About-page](https://github.com/Mohit-Bhole/ASL-translator/blob/fc11a82c17c69cbfe5125e7c22e8464e17d3b395/Screenshot%202025-12-20%20191609.png)
![More-uses-page](https://github.com/Mohit-Bhole/ASL-translator/blob/fc11a82c17c69cbfe5125e7c22e8464e17d3b395/Screenshot%202025-12-07%20181347.png)
![Object-Detection](https://github.com/Mohit-Bhole/ASL-translator/blob/4254737d4868ca31206be92b6a75c38b7486793a/file_00000000e9dc8211964556106aef03cf.png)
![Face-Landmarking](https://github.com/Mohit-Bhole/ASL-translator/blob/6958e377e3441616d25f34ad975e69f81f65ca4b/Screenshot%202025-12-20%20192635.png)
![Learn-ASL-Page](https://github.com/Mohit-Bhole/ASL-translator/blob/6958e377e3441616d25f34ad975e69f81f65ca4b/Screenshot%202025-12-07%20181259.png)
![Text/Voice-To-ASL](https://github.com/Mohit-Bhole/ASL-translator/blob/6958e377e3441616d25f34ad975e69f81f65ca4b/Screenshot%202025-12-07%20181246.png)
![ASL-To-Text-Page](https://github.com/Mohit-Bhole/ASL-translator/blob/6958e377e3441616d25f34ad975e69f81f65ca4b/Screenshot%202025-12-07%20181220.png)

- I recommend seeing the website for yourself, each module is completely working, even if not shown in screenshots.
---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Installation](#-installation)
- [Usage](#-usage)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [Architecture](#-architecture)
- [Troubleshooting](#-troubleshooting)

---

## ✨ Features

### For Deaf Users (ASL → Text/Voice)
- **Real-time ASL Recognition**: Converts hand signs (A-Z, 0-9, Space, Period) to text in real-time
- **Gesture Recognition**: Recognizes 7 common gestures with custom label mapping
- **Live Translation**: Automatically speaks words when they're completed
- **Sentence Formation**: Builds complete sentences with proper spacing
- **Visual Feedback**: Displays hand landmarks and predictions on video feed

### For Hearing Users (Text/Voice → ASL)
- **Windows Dictation Support**: Use Windows Dictation (Win + H) for voice input
- **Text Input**: Manual text entry with auto-conversion
- **ASL Slideshow**: Displays ASL sign images in sequence
- **Adjustable Speed**: Control the speed of sign display
- **Show All Signs**: View all signs at once in a grid

### Additional Features
- **Learn ASL**: Interactive page to learn ASL signs for A-Z and 0-9
- **Object Detection**: Real-time object detection with bounding boxes
- **Face Landmark Detection**: Facial landmark detection with mesh visualization
- **Dark/Light Mode**: Bootstrap 5 theme switching
- **Responsive Design**: Works on desktop and mobile devices

---

## 🛠 Tech Stack

### Backend
- **Framework**: Flask 3.0+
- **Language**: Python 3.11+
- **ML Libraries**: 
  - MediaPipe (Hand tracking, Gesture recognition, Object detection, Face landmarking)
  - OpenCV (Image processing)
  - scikit-learn (Random Forest Classifier for ASL)
- **Computer Vision**: MediaPipe Tasks API

### Frontend
- **HTML5/CSS3**: Modern web standards
- **JavaScript**: Vanilla JS (no build step)
- **Framework**: Bootstrap 5.3.2
- **Icons**: Bootstrap Icons
- **Speech API**: Windows Dictation (Win + H)

### Models
- **ASL Model**: Custom Random Forest Classifier (`model.p`)
  - Supports: A-Z, 0-9, Space, Period
- **Gesture Recognizer**: MediaPipe Gesture Recognizer (`gesture_recognizer.task`)
  - 7 gestures with custom label mapping
- **Object Detector**: MediaPipe EfficientDet (`efficientdet_lite0.tflite`)
  - Auto-downloaded on first use
- **Face Landmarker**: MediaPipe Face Landmarker (`face_landmarker.task`)
  - Auto-downloaded on first use

---

## 📦 Installation

### Prerequisites
- Python 3.11 or higher
- Webcam (for ASL recognition and demos)
- Microphone (optional, for voice input)
- Modern web browser (Chrome, Edge, Firefox, Safari)

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd ASLTranslatorPractice
```

### Step 2: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 3: Verify Model Files
Ensure these files exist in the project root:
- `model.p` - ASL recognition model
- `gesture_recognizer.task` - Gesture recognition model
- `efficientdet_lite0.tflite` - Will be auto-downloaded
- `face_landmarker.task` - Will be auto-downloaded

### Step 4: Run the Application
```bash
python backend/app.py
```

The application will start on `http://localhost:5000`

**Note**: Object Detector and Face Landmarker models will be automatically downloaded on first use (may take a minute).

### Running on Another PC

The application is **fully portable**. To run on a different computer:

1. Copy the entire `ASLTranslatorPractice` folder
2. Install Python 3.11+ on the new PC
3. Install dependencies: `pip install -r requirements.txt`
4. Run: `python backend/app.py`

**Important**: 
- Ensure `model.p` and `gesture_recognizer.task` are included when copying
- Object Detector and Face Landmarker models will auto-download on first use
- Windows Dictation (Win + H) only works on Windows; Mac/Linux users can type manually

See [PORTABILITY_GUIDE.md](PORTABILITY_GUIDE.md) for detailed instructions.

---

## 🚀 Usage

### Starting the Server
```bash
python backend/app.py
```

Access the application at: `http://localhost:5000`

### ASL to Text/Voice Translator

1. Navigate to **ASL→Text** page
2. Click **"Start Camera"**
3. Grant camera permissions when prompted
4. Perform hand signs in front of your camera:
   - **A-Z**: Sign individual letters
   - **0-9**: Sign numbers
   - **Space gesture**: Separate words
   - **Period gesture**: End sentences
5. Watch as signs are converted to text in real-time
6. Enable **"Live Translate"** to automatically speak completed words
7. Click **"Speak Sentence"** to read the full sentence

**Tips for Best Results**:
- Ensure good lighting
- Keep hands clearly visible in frame
- Hold signs steady for better recognition
- Use space gesture between words

### Text/Voice to ASL Translator

1. Navigate to **Text→ASL** page
2. **Option A - Windows Dictation**:
   - Click **"Use Windows Dictation"** button
   - Press **Win + H** to start Windows Dictation
   - Speak your message
   - Text will appear automatically and convert to ASL after 2 seconds
3. **Option B - Manual Input**:
   - Type your message in the text box
   - Click **"Convert to ASL"** or press Enter
4. Adjust speed slider to control sign display speed
5. Click **"Show All Signs"** to see all signs at once

### Learn ASL

1. Navigate to **Learn ASL** page
2. Click on any letter (A-Z) or number (0-9)
3. View the ASL sign image
4. Practice the sign

### More Uses (Object Detection & Face Landmarking)

1. Navigate to **More Uses** page
2. Select model from dropdown:
   - **Object Detector**: Detects objects with bounding boxes
   - **Face Landmarker**: Detects facial landmarks with mesh
3. Click **"Start Camera"**
4. View real-time annotations on the video feed

---

## 📁 Project Structure

```
ASLTranslatorPractice/
├── backend/
│   ├── app.py              # Flask application and API routes
│   ├── models.py           # ML model classes (ASL, Gesture, Object, Face)
│   └── __pycache__/        # Python cache
│
├── static/
│   ├── css/
│   │   └── style.css       # Main stylesheet
│   ├── js/
│   │   ├── asl_to_text.js # ASL recognition frontend
│   │   ├── text_to_asl.js  # Text/Voice to ASL frontend
│   │   ├── learn_asl.js    # Learn ASL page
│   │   ├── more_uses.js    # Object/Face detection frontend
│   │   └── main.js         # Global utilities
│   ├── images/             # Static images
│   └── smiling-high-school-students-communicating-outdoor.jpg
│
├── templates/
│   ├── index.html          # Homepage
│   ├── asl_to_text.html   # ASL → Text/Voice page
│   ├── text_to_asl.html   # Text/Voice → ASL page
│   ├── learn_asl.html     # Learn ASL page
│   ├── more_uses.html     # Object/Face detection page
│   └── about.html         # About page
│
├── asl_dataset/            # ASL sign images (A-Z, 0-9)
│   ├── a/                 # Images for letter 'a'
│   ├── b/                 # Images for letter 'b'
│   └── ...                # (A-Z, 0-9 folders)
│
├── ReadmeAssets/          # Documentation images
│
├── model.p                # ASL recognition model (Random Forest)
├── gesture_recognizer.task # Gesture recognition model
├── efficientdet_lite0.tflite # Object detector (auto-downloaded)
├── face_landmarker.task   # Face landmarker (auto-downloaded)
│
├── main.py                # Original reference script
├── gesture_recognizer.ipynb # Reference notebook
├── object_detector.ipynb   # Reference notebook
├── [MediaPipe_Python_Tasks]_Face_Landmarker.ipynb # Reference notebook
│
├── requirements.txt        # Python dependencies
├── README.md              # This file
└── Logo.png              # Application logo
```

---

## 🔌 API Documentation

### Base URL
```
http://localhost:5000
```

### Endpoints

#### 1. ASL Recognition
**POST** `/api/predict-asl`

Predicts ASL sign from image.

**Request Body**:
```json
{
  "image": "data:image/jpeg;base64,..."
}
```

**Response** (Success):
```json
{
  "success": true,
  "prediction": "A",
  "annotated_image": "base64_encoded_image",
  "hand_detected": true
}
```

**Response** (No Hand):
```json
{
  "success": false,
  "error": "No hand detected",
  "annotated_image": "base64_encoded_image"
}
```

---

#### 2. Gesture Recognition
**POST** `/api/predict-gesture`

Recognizes gestures (Thumb_Up, Thumb_Down, Open_Palm, etc.).

**Request Body**:
```json
{
  "image": "data:image/jpeg;base64,..."
}
```

**Response**:
```json
{
  "success": true,
  "prediction": "Hello",
  "confidence": 0.95,
  "annotated_image": "base64_encoded_image",
  "hand_detected": true
}
```

**Custom Label Mapping**:
- `Thumb_Up` → `Ok`
- `Thumb_Down` → `Not Ok`
- `Open_Palm` → `Hello`

---

#### 3. Text to ASL Images
**POST** `/api/text-to-asl`

Converts text to ASL image paths.

**Request Body**:
```json
{
  "text": "hello world"
}
```

**Response**:
```json
{
  "success": true,
  "images": [
    "/api/asl-images/h/hand1_h_bot_seg_1_cropped.jpeg",
    "/api/asl-images/e/hand1_e_bot_seg_1_cropped.jpeg",
    ...
  ]
}
```

---

#### 4. Object Detection
**POST** `/api/detect-objects`

Detects objects in image with bounding boxes.

**Request Body**:
```json
{
  "image": "data:image/jpeg;base64,..."
}
```

**Response**:
```json
{
  "success": true,
  "results": [
    {
      "category": "person",
      "score": 0.92,
      "bounding_box": {
        "x": 100,
        "y": 150,
        "width": 200,
        "height": 300
      }
    }
  ],
  "annotated_image": "base64_encoded_image"
}
```

---

#### 5. Face Landmark Detection
**POST** `/api/detect-face-landmarks`

Detects facial landmarks and draws face mesh.

**Request Body**:
```json
{
  "image": "data:image/jpeg;base64,..."
}
```

**Response**:
```json
{
  "success": true,
  "face_count": 1,
  "face_landmarks": [
    [
      {"x": 0.5, "y": 0.3, "z": 0.1},
      ...
    ]
  ],
  "annotated_image": "base64_encoded_image"
}
```

---

#### 6. Serve ASL Images
**GET** `/api/asl-images/<char>/<filename>`

Serves ASL dataset images.

**Example**:
```
GET /api/asl-images/a/hand1_a_bot_seg_1_cropped.jpeg
```

---

#### 7. Serve Logo
**GET** `/logo`

Returns the application logo.

---

## 🏗 Architecture

### Backend Architecture

```
Flask App (app.py)
    │
    ├── Routes (HTML pages)
    │   ├── / → index.html
    │   ├── /asl-to-text → asl_to_text.html
    │   ├── /text-to-asl → text_to_asl.html
    │   ├── /learn-asl → learn_asl.html
    │   ├── /more-uses → more_uses.html
    │   └── /about → about.html
    │
    └── API Routes
        ├── /api/predict-asl
        ├── /api/predict-gesture
        ├── /api/text-to-asl
        ├── /api/detect-objects
        └── /api/detect-face-landmarks
```

### Model Architecture

```
models.py
    │
    ├── ASLModel
    │   ├── Uses: model.p (Random Forest)
    │   ├── MediaPipe Hands for landmark extraction
    │   └── Returns: prediction + annotated image
    │
    ├── GestureRecognizerModel
    │   ├── Uses: gesture_recognizer.task (MediaPipe)
    │   ├── Custom label mapping
    │   └── Returns: gesture + confidence + annotated image
    │
    ├── ObjectDetector
    │   ├── Uses: efficientdet_lite0.tflite (MediaPipe)
    │   ├── Auto-downloads on first use
    │   └── Returns: detections + annotated image
    │
    └── FaceLandmarker
        ├── Uses: face_landmarker.task (MediaPipe)
        ├── Auto-downloads on first use
        └── Returns: landmarks + annotated image
```

### Frontend Architecture

```
JavaScript Files
    │
    ├── asl_to_text.js
    │   ├── Camera access
    │   ├── Frame processing (every 100ms)
    │   ├── Stabilization logic (frequency consistency)
    │   ├── Text-to-speech
    │   └── Canvas overlay for annotations
    │
    ├── text_to_asl.js
    │   ├── Windows Dictation helper
    │   ├── Text input handling
    │   ├── Auto-convert on pause (2s debounce)
    │   └── ASL slideshow
    │
    ├── learn_asl.js
    │   └── Dynamic image loading
    │
    └── more_uses.js
        ├── Model selector
        ├── Camera handling
        ├── Object detection processing
        └── Face landmark processing
```

### Data Flow

**ASL Recognition Flow**:
```
Webcam → JavaScript (capture frame) 
  → Base64 encode 
  → POST /api/predict-asl 
  → Backend (MediaPipe + model.p) 
  → Annotated image + prediction 
  → Frontend (display on canvas)
```

**Text to ASL Flow**:
```
User input (text/voice) 
  → POST /api/text-to-asl 
  → Backend (map text to image paths) 
  → Frontend (slideshow of images)
```

---
## Built By 
**Mohit Bhole**
---

## 🔧 Troubleshooting

### Camera Not Working

**Issue**: "Could not access camera. Please ensure permissions are granted."

**Solutions**:
1. Ensure you're accessing via `http://localhost:5000` (not `127.0.0.1`)
2. Grant camera permissions in browser settings
3. Check if another application is using the camera
4. Try a different browser (Chrome/Edge recommended)

### Microphone Not Working

**Issue**: Text not appearing when using Windows Dictation.

**Solutions**:
1. Click "Use Windows Dictation" button first (focuses text box)
2. Press **Win + H** to start Windows Dictation
3. Ensure microphone permissions are granted
4. Check Windows privacy settings for microphone access

### Models Not Loading

**Issue**: "Failed to load [model]" error.

**Solutions**:
1. Ensure `model.p` and `gesture_recognizer.task` exist in project root
2. Object Detector and Face Landmarker will auto-download (check internet connection)
3. Check Flask console for detailed error messages
4. Verify all dependencies are installed: `pip install -r requirements.txt`

### Annotations Not Showing

**Issue**: Camera works but no bounding boxes/landmarks appear.

**Solutions**:
1. Check browser console (F12) for JavaScript errors
2. Verify canvas overlay elements exist in HTML
3. Check Flask console for backend errors
4. Ensure models are loaded successfully

### Import Errors

**Issue**: `ImportError` or module not found.

**Solutions**:
1. Install all dependencies: `pip install -r requirements.txt`
2. Ensure Python version is 3.11+
3. Check NumPy version compatibility: `numpy>=1.24.0,<2.0.0`
4. Reinstall MediaPipe if needed: `pip install --upgrade mediapipe`

---

## 📝 Configuration

### Gesture Label Mapping

Edit `backend/models.py` to customize gesture labels:

```python
GESTURE_LABEL_MAPPING = {
    'Thumb_Up': 'Ok',
    'Thumb_Down': 'Not Ok',
    'Open_Palm': 'Hello',
    # Add more mappings here
}
```

### ASL Recognition Settings

Adjust stabilization in `static/js/asl_to_text.js`:

```javascript
const BUFFER_SIZE = 20;        // Frame buffer size
const THRESHOLD = 15;          // Minimum matches required
const REGISTRATION_DELAY = 800; // Delay in milliseconds
```

### Model Download URLs

Models are auto-downloaded. URLs are in `backend/models.py`:
- Object Detector: `efficientdet_lite0/int8/1/efficientdet_lite0.tflite`
- Face Landmarker: `face_landmarker/float16/1/face_landmarker.task`

---

## 🎯 Key Features Explained

### Frequency Consistency (Stabilization)

To prevent flickering and improve accuracy, ASL recognition uses a "frequency consistency" approach:

1. **Buffer**: Maintains a buffer of the last 20 predictions
2. **Threshold**: Only registers a character if it appears in 15+ of 20 frames (75%)
3. **Cooldown**: 800ms delay before accepting the same character again
4. **Result**: Smooth, accurate recognition without jitter

### Backend Annotation (Option A)

All ML models perform annotation on the backend:
- Hand landmarks drawn on server
- Bounding boxes drawn on server
- Face mesh drawn on server
- Frontend receives fully annotated images
- Reduces frontend processing load

### Windows Dictation Integration

Instead of unreliable Web Speech API:
- Button focuses text input
- User presses **Win + H** (OS-level dictation)
- Text appears automatically in input box
- Auto-converts to ASL after 2-second pause
- More reliable and works offline

---

## 📚 Additional Resources

### Reference Notebooks
- `gesture_recognizer.ipynb` - Gesture recognition implementation
- `object_detector.ipynb` - Object detection implementation
- `[MediaPipe_Python_Tasks]_Face_Landmarker.ipynb` - Face landmarking implementation

### Original Script
- `main.py` - Original ASL to Speech conversion script (reference)

---

## 🐛 Known Issues

1. **Model Download**: First-time use of Object Detector/Face Landmarker requires internet connection for model download
2. **Browser Compatibility**: Some features may vary across browsers (Chrome/Edge recommended)
3. **Performance**: Object detection may be slower on lower-end devices

---

## 🔮 Future Enhancements

- [ ] Support for dynamic gestures (movement-based signs)
- [ ] Multiple sign language support
- [ ] Mobile app version
- [ ] Cloud deployment option
- [ ] User authentication and saved sessions
- [ ] Advanced gesture customization
- [ ] Real-time collaboration features

---
## 🙏 Acknowledgments

This project builds upon and is inspired by several excellent open-source tools and community contributions:

- **MediaPipe Team (Google)** – For providing robust and efficient computer vision models used for hand tracking, gesture recognition, object detection, and face landmarking.
- **Tanmay Jivnani** – For open-source work on sign language recognition, which influenced and informed part of this project’s machine learning pipeline.
  - Reference repository: https://github.com/tanmayJivnani/Sign-Language-to-Text-and-Speech.git
- **Bootstrap Team** – For the responsive and accessible UI framework.
- **ASL & Deaf Community** – For continuous inspiration to build inclusive communication technologies.

All referenced work is credited appropriately, and this project respects the licenses and terms of the original authors.
---

## 📞 Support

For issues, questions, or contributions:
1. Check the [Troubleshooting](#-troubleshooting) section
2. Review browser console (F12) and Flask console for errors
3. Open an issue on GitHub (if applicable)
---
**Made with ❤️ to bridge communication gaps**
