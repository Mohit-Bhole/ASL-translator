from flask import Flask, render_template, request, jsonify, send_from_directory
from flask_cors import CORS
import os
import sys

# Add parent directory to path to import models
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.models import ASLModel, GestureRecognizerModel, ObjectDetector, FaceLandmarker

app = Flask(__name__, 
            template_folder='../templates',
            static_folder='../static')
CORS(app)

# Initialize models (lazy loading)
asl_model = None
gesture_model = None
object_detector = None
face_landmarker = None

def get_asl_model():
    global asl_model
    if asl_model is None:
        try:
            asl_model = ASLModel()
        except Exception as e:
            raise Exception(f"Failed to load ASL model: {str(e)}")
    return asl_model

def get_gesture_model():
    global gesture_model
    if gesture_model is None:
        try:
            gesture_model = GestureRecognizerModel()
        except Exception as e:
            raise Exception(f"Failed to load gesture model: {str(e)}")
    return gesture_model

def get_object_detector():
    global object_detector
    if object_detector is None:
        try:
            object_detector = ObjectDetector()
        except Exception as e:
            raise Exception(f"Failed to load object detector: {str(e)}")
    return object_detector

def get_face_landmarker():
    global face_landmarker
    if face_landmarker is None:
        try:
            face_landmarker = FaceLandmarker()
        except Exception as e:
            raise Exception(f"Failed to load face landmarker: {str(e)}")
    return face_landmarker

# Routes
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/asl-to-text')
def asl_to_text():
    return render_template('asl_to_text.html')

@app.route('/text-to-asl')
def text_to_asl():
    return render_template('text_to_asl.html')

@app.route('/learn-asl')
def learn_asl():
    return render_template('learn_asl.html')

@app.route('/more-uses')
def more_uses():
    return render_template('more_uses.html')

@app.route('/about')
def about():
    return render_template('about.html')

# API Routes
@app.route('/api/predict-asl', methods=['POST'])
def predict_asl():
    """Predict ASL sign using model.p (A-Z, 0-9, space, period) - Returns annotated image"""
    try:
        data = request.json
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
            
        image_data = data.get('image')
        if not image_data:
            return jsonify({'success': False, 'error': 'No image data provided'}), 400
        
        # Process frame and get annotated image (like main.py)
        prediction, annotated_image_base64, hand_landmarks = get_asl_model().predict_with_annotation(image_data)
        
        if prediction is None:
            # No hand detected - return original image
            return jsonify({
                'success': False,
                'error': 'No hand detected',
                'annotated_image': annotated_image_base64
            }), 200
        
        return jsonify({
            'success': True,
            'prediction': prediction,
            'annotated_image': annotated_image_base64,
            'hand_detected': True
        })
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/predict-gesture', methods=['POST'])
def predict_gesture():
    """Predict gesture using MediaPipe gesture recognizer - Returns annotated image"""
    try:
        data = request.json
        image_data = data.get('image')
        
        if not image_data:
            return jsonify({'success': False, 'error': 'No image data provided'}), 400
        
        gesture_name, confidence, annotated_image_base64, hand_landmarks = get_gesture_model().predict_from_base64(image_data)
        
        return jsonify({
            'success': True,
            'prediction': gesture_name,
            'confidence': confidence,
            'annotated_image': annotated_image_base64,
            'hand_detected': hand_landmarks is not None
        })
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/text-to-asl', methods=['POST'])
def text_to_asl_api():
    """Convert text to ASL image paths"""
    try:
        data = request.json
        text = data.get('text', '').strip().lower()
        
        if not text:
            return jsonify({'success': False, 'error': 'No text provided'}), 400
        
        image_paths = get_asl_model().text_to_asl_images(text)
        return jsonify({
            'success': True,
            'images': image_paths
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/detect-objects', methods=['POST'])
def detect_objects():
    """Object detection using MediaPipe - Returns annotated image (Option A: Backend Annotation)"""
    try:
        data = request.json
        image_data = data.get('image')
        
        if not image_data:
            return jsonify({'success': False, 'error': 'No image data provided'}), 400
        
        # Get annotated image with bounding boxes drawn on backend (Option A)
        results, annotated_image_base64 = get_object_detector().detect_from_base64(image_data)
        return jsonify({
            'success': True,
            'results': results,
            'annotated_image': annotated_image_base64
        })
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/detect-face-landmarks', methods=['POST'])
def detect_face_landmarks():
    """Face landmark detection using MediaPipe - Returns annotated image"""
    try:
        data = request.json
        image_data = data.get('image')
        
        if not image_data:
            return jsonify({'success': False, 'error': 'No image data provided'}), 400
        
        results, annotated_image_base64 = get_face_landmarker().detect_from_base64(image_data)
        # Flatten response - return face_count at top level
        return jsonify({
            'success': True,
            'face_count': results.get('face_count', 0),
            'face_landmarks': results.get('face_landmarks', []),
            'annotated_image': annotated_image_base64
        })
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'success': False, 'error': str(e)}), 500

# Serve ASL dataset images
@app.route('/api/asl-images/<char>/<filename>')
def serve_asl_image(char, filename):
    """Serve ASL dataset images"""
    try:
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        char_dir = os.path.join(base_dir, 'asl_dataset', char)
        image_path = os.path.join(char_dir, filename)
        
        # Security check: ensure filename doesn't contain path traversal
        if '..' in filename or '..' in char:
            return jsonify({'error': 'Invalid path'}), 400
        
        if os.path.exists(image_path) and os.path.isfile(image_path):
            return send_from_directory(char_dir, filename)
        else:
            # Try to find any image in the directory if exact match fails
            if os.path.exists(char_dir) and os.path.isdir(char_dir):
                images = [f for f in os.listdir(char_dir) if f.endswith('.jpeg')]
                if images:
                    # Return first available image
                    return send_from_directory(char_dir, images[0])
            return jsonify({'error': 'Image not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Serve logo
@app.route('/logo')
def serve_logo():
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    return send_from_directory(base_dir, 'Logo.png')

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)

