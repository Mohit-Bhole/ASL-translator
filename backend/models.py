import pickle
import cv2
import mediapipe as mp
import numpy as np
import base64
import os
import urllib.request
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
from mediapipe.framework.formats import landmark_pb2
import warnings
warnings.filterwarnings("ignore", category=UserWarning)

# Custom Gesture Label Mapping (easily editable)
GESTURE_LABEL_MAPPING = {
    'Thumb_Up': 'Ok',
    'Thumb_Down': 'Not Ok',
    'Open_Palm': 'Hello',
    # Add more mappings here as needed
    # 'Closed_Fist': 'Stop',
}

class ASLModel:
    """ASL Model for A-Z, 0-9, space, period recognition"""
    
    def __init__(self):
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        model_path = os.path.join(base_dir, 'model.p')
        
        # Load model
        model_dict = pickle.load(open(model_path, 'rb'))
        self.model = model_dict['model']
        
        # Label mapping
        self.labels_dict = {
            0: 'A', 1: 'B', 2: 'C', 3: 'D', 4: 'E', 5: 'F', 6: 'G', 7: 'H', 8: 'I', 9: 'J', 
            10: 'K', 11: 'L', 12: 'M', 13: 'N', 14: 'O', 15: 'P', 16: 'Q', 17: 'R', 18: 'S', 
            19: 'T', 20: 'U', 21: 'V', 22: 'W', 23: 'X', 24: 'Y', 25: 'Z', 
            26: '0', 27: '1', 28: '2', 29: '3', 30: '4', 31: '5', 32: '6', 33: '7', 34: '8', 35: '9',
            36: ' ', 37: '.'
        }
        self.expected_features = 42
        
        # MediaPipe setup - Use False for video processing (like main.py)
        self.mp_hands = mp.solutions.hands
        self.hands = self.mp_hands.Hands(static_image_mode=False, min_detection_confidence=0.5, max_num_hands=1)
    
    def extract_landmarks_from_image(self, image_base64):
        """Extract landmarks from base64 encoded image"""
        try:
            # Decode base64 image
            if ',' in image_base64:
                image_data = base64.b64decode(image_base64.split(',')[1])
            else:
                image_data = base64.b64decode(image_base64)
            
            nparr = np.frombuffer(image_data, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            if img is None:
                raise Exception("Failed to decode image")
            
            img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
            
            # Process with MediaPipe
            results = self.hands.process(img_rgb)
            
            if results.multi_hand_landmarks and len(results.multi_hand_landmarks) > 0:
                hand_landmarks = results.multi_hand_landmarks[0]
                data_aux = []
                x_ = []
                y_ = []
                
                # Extract coordinates
                for landmark in hand_landmarks.landmark:
                    x_.append(landmark.x)
                    y_.append(landmark.y)
                
                # Normalize
                for landmark in hand_landmarks.landmark:
                    data_aux.append(landmark.x - min(x_))
                    data_aux.append(landmark.y - min(y_))
                
                # Ensure 42 features
                if len(data_aux) < self.expected_features:
                    data_aux.extend([0] * (self.expected_features - len(data_aux)))
                elif len(data_aux) > self.expected_features:
                    data_aux = data_aux[:self.expected_features]
                
                return data_aux, results, img
            else:
                return None, results, img
        except Exception as e:
            import traceback
            print(f"Error extracting landmarks: {str(e)}")
            traceback.print_exc()
            raise Exception(f"Error extracting landmarks: {str(e)}")
    
    def predict_with_annotation(self, image_base64):
        """
        Predict ASL sign and return annotated image (like main.py)
        Returns: (prediction, annotated_image_base64, hand_landmarks)
        """
        try:
            # Decode and process image
            landmarks, results, img = self.extract_landmarks_from_image(image_base64)
            
            if landmarks is None:
                # No hand detected - return original image (already in BGR format)
                _, buffer = cv2.imencode('.jpg', img)
                img_base64 = base64.b64encode(buffer).decode('utf-8')
                return None, img_base64, None
            
            # Predict
            prediction = self.predict(landmarks)
            predicted_char = prediction['character']
            
            # Draw landmarks on image (like main.py lines 207-209)
            # Note: img is BGR, but MediaPipe works with RGB, so we need to work with RGB copy
            mp_drawing = mp.solutions.drawing_utils
            mp_drawing_styles = mp.solutions.drawing_styles
            
            # Work with RGB image for MediaPipe drawing
            annotated_img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
            
            if results.multi_hand_landmarks:
                for hand_landmarks in results.multi_hand_landmarks:
                    mp_drawing.draw_landmarks(
                        annotated_img_rgb,
                        hand_landmarks,
                        self.mp_hands.HAND_CONNECTIONS,
                        mp_drawing_styles.get_default_hand_landmarks_style(),
                        mp_drawing_styles.get_default_hand_connections_style()
                    )
            
            # Convert back to BGR for OpenCV text drawing (cv2.putText expects BGR)
            annotated_img_bgr = cv2.cvtColor(annotated_img_rgb, cv2.COLOR_RGB2BGR)
            
            # Draw prediction text on image (like main.py line 212)
            # OpenCV putText uses BGR color format
            cv2.putText(
                annotated_img_bgr,
                f"Alphabet: {predicted_char}",
                (10, 30),
                cv2.FONT_HERSHEY_SIMPLEX,
                1,
                (0, 255, 255),  # Yellow in BGR format
                2
            )
            
            # Convert to base64
            _, buffer = cv2.imencode('.jpg', annotated_img_bgr)
            img_base64 = base64.b64encode(buffer).decode('utf-8')
            
            return predicted_char, img_base64, results.multi_hand_landmarks[0] if results.multi_hand_landmarks else None
            
        except Exception as e:
            import traceback
            traceback.print_exc()
            raise Exception(f"Error in prediction with annotation: {str(e)}")
    
    def predict(self, landmarks):
        """
        Predict ASL character from landmarks
        landmarks: list of 42 features (21 landmarks * 2 coordinates)
        """
        if len(landmarks) < self.expected_features:
            landmarks.extend([0] * (self.expected_features - len(landmarks)))
        elif len(landmarks) > self.expected_features:
            landmarks = landmarks[:self.expected_features]
        
        prediction = self.model.predict([np.asarray(landmarks)])
        predicted_char = self.labels_dict[int(prediction[0])]
        
        # Get prediction probabilities for confidence
        probabilities = self.model.predict_proba([np.asarray(landmarks)])[0]
        confidence = float(max(probabilities))
        
        return {
            'character': predicted_char,
            'confidence': confidence
        }
    
    def text_to_asl_images(self, text):
        """
        Convert text to list of ASL image paths
        Returns list of image URLs for each character
        """
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        image_paths = []
        
        for char in text:
            if char == ' ':
                # Skip space for now (no space directory in dataset)
                # Could use a placeholder or skip
                continue
            elif char.isalpha():
                char_dir = os.path.join(base_dir, 'asl_dataset', char.lower())
            elif char.isdigit():
                char_dir = os.path.join(base_dir, 'asl_dataset', char)
            else:
                # Skip unsupported characters
                continue
            
            if os.path.exists(char_dir):
                # Get first image from the directory
                images = [f for f in os.listdir(char_dir) if f.endswith('.jpeg')]
                if images:
                    image_paths.append(f'/api/asl-images/{char.lower() if char.isalpha() else char}/{images[0]}')
        
        return image_paths

class GestureRecognizerModel:
    """MediaPipe Gesture Recognizer for 7 gestures"""
    
    def __init__(self):
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        model_path = os.path.join(base_dir, 'gesture_recognizer.task')
        
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Gesture recognizer model not found at {model_path}")
        
        # Initialize MediaPipe Gesture Recognizer
        base_options = python.BaseOptions(model_asset_path=model_path)
        options = vision.GestureRecognizerOptions(base_options=base_options)
        self.recognizer = vision.GestureRecognizer.create_from_options(options)
    
    def predict_from_base64(self, image_base64):
        """
        Predict gesture from base64 encoded image and return annotated image
        Returns: (gesture_name, confidence, annotated_image_base64, hand_landmarks)
        """
        try:
            # Decode base64 image
            image_data = base64.b64decode(image_base64.split(',')[1] if ',' in image_base64 else image_base64)
            nparr = np.frombuffer(image_data, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            # Convert BGR to RGB
            img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
            
            # Create MediaPipe image
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=img_rgb)
            
            # Recognize gesture
            recognition_result = self.recognizer.recognize(mp_image)
            
            # Get gesture name with custom mapping
            gesture_name = 'Unknown'
            confidence = 0.0
            
            if recognition_result.gestures:
                top_gesture = recognition_result.gestures[0][0]
                original_name = top_gesture.category_name
                # Apply custom label mapping
                gesture_name = GESTURE_LABEL_MAPPING.get(original_name, original_name)
                confidence = float(top_gesture.score)
            
            # Draw landmarks and annotation on image
            annotated_img = img.copy()
            
            # Draw hand landmarks if available
            if recognition_result.hand_landmarks:
                mp_drawing = mp.solutions.drawing_utils
                mp_drawing_styles = mp.solutions.drawing_styles
                mp_hands = mp.solutions.hands
                
                for hand_landmarks in recognition_result.hand_landmarks:
                    # Convert to landmark proto for drawing
                    hand_landmarks_proto = landmark_pb2.NormalizedLandmarkList()
                    hand_landmarks_proto.landmark.extend([
                        landmark_pb2.NormalizedLandmark(x=landmark.x, y=landmark.y, z=landmark.z)
                        for landmark in hand_landmarks
                    ])
                    
                    mp_drawing.draw_landmarks(
                        annotated_img,
                        hand_landmarks_proto,
                        mp_hands.HAND_CONNECTIONS,
                        mp_drawing_styles.get_default_hand_landmarks_style(),
                        mp_drawing_styles.get_default_hand_connections_style()
                    )
            
            # Draw gesture name and confidence on image
            text = f"{gesture_name} ({confidence:.2f})"
            cv2.putText(
                annotated_img,
                text,
                (10, 30),
                cv2.FONT_HERSHEY_SIMPLEX,
                1,
                (0, 255, 0),  # Green color
                2
            )
            
            # Convert to base64
            _, buffer = cv2.imencode('.jpg', annotated_img)
            img_base64 = base64.b64encode(buffer).decode('utf-8')
            
            return gesture_name, confidence, img_base64, recognition_result.hand_landmarks[0] if recognition_result.hand_landmarks else None
            
        except Exception as e:
            import traceback
            traceback.print_exc()
            raise Exception(f"Error in gesture recognition: {str(e)}")

class ObjectDetector:
    """MediaPipe Object Detector"""
    
    def __init__(self):
        # Download model if not exists (like notebook)
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        model_path = os.path.join(base_dir, 'efficientdet_lite0.tflite')
        model_url = 'https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/int8/1/efficientdet_lite0.tflite'
        
        if not os.path.exists(model_path):
            print(f"Downloading object detector model to {model_path}...")
            urllib.request.urlretrieve(model_url, model_path)
            print("Model downloaded successfully!")
        
        # Initialize MediaPipe Object Detector with local file
        base_options = python.BaseOptions(model_asset_path=model_path)
        options = vision.ObjectDetectorOptions(base_options=base_options, score_threshold=0.5)
        self.detector = vision.ObjectDetector.create_from_options(options)
    
    def detect_from_base64(self, image_base64):
        """Detect objects from base64 encoded image and return annotated image (matching notebook)"""
        try:
            # Decode base64 image
            image_data = base64.b64decode(image_base64.split(',')[1] if ',' in image_base64 else image_base64)
            nparr = np.frombuffer(image_data, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
            
            # Create MediaPipe image (like notebook)
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=img_rgb)
            
            # Detect objects
            detection_result = self.detector.detect(mp_image)
            
            # Use visualization function from notebook
            MARGIN = 10
            ROW_SIZE = 10
            FONT_SIZE = 1
            FONT_THICKNESS = 1
            TEXT_COLOR = (255, 0, 0)  # red (RGB)
            
            # Start with RGB image copy (like notebook: image_copy = np.copy(image.numpy_view()))
            annotated_img = np.copy(img_rgb)
            results = []
            
            for detection in detection_result.detections:
                bbox = detection.bounding_box
                category = detection.categories[0].category_name
                score = float(detection.categories[0].score)
                
                # Draw bounding box (RGB format)
                start_point = (bbox.origin_x, bbox.origin_y)
                end_point = (bbox.origin_x + bbox.width, bbox.origin_y + bbox.height)
                cv2.rectangle(annotated_img, start_point, end_point, TEXT_COLOR, 3)
                
                # Draw label and score (like notebook)
                result_text = category + ' (' + str(round(score, 2)) + ')'
                text_location = (MARGIN + bbox.origin_x, MARGIN + ROW_SIZE + bbox.origin_y)
                cv2.putText(annotated_img, result_text, text_location, cv2.FONT_HERSHEY_PLAIN,
                           FONT_SIZE, TEXT_COLOR, FONT_THICKNESS)
                
                results.append({
                    'category': category,
                    'score': score,
                    'bounding_box': {
                        'x': bbox.origin_x,
                        'y': bbox.origin_y,
                        'width': bbox.width,
                        'height': bbox.height
                    }
                })
            
            # Convert RGB to BGR for OpenCV encoding, then encode
            annotated_img_bgr = cv2.cvtColor(annotated_img, cv2.COLOR_RGB2BGR)
            _, buffer = cv2.imencode('.jpg', annotated_img_bgr)
            img_base64 = base64.b64encode(buffer).decode('utf-8')
            
            return results, img_base64
        except Exception as e:
            import traceback
            traceback.print_exc()
            raise Exception(f"Error in object detection: {str(e)}")

class FaceLandmarker:
    """MediaPipe Face Landmarker"""
    
    def __init__(self):
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        # Download model if not exists (like notebook)
        model_path = os.path.join(base_dir, 'face_landmarker.task')
        model_url = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'
        
        if not os.path.exists(model_path):
            print(f"Downloading face landmarker model to {model_path}...")
            urllib.request.urlretrieve(model_url, model_path)
            print("Model downloaded successfully!")
        
        # Initialize MediaPipe Face Landmarker with local file
        base_options = python.BaseOptions(model_asset_path=model_path)
        options = vision.FaceLandmarkerOptions(
            base_options=base_options,
            output_face_blendshapes=True,
            output_facial_transformation_matrixes=True,
            num_faces=1
        )
        self.landmarker = vision.FaceLandmarker.create_from_options(options)
    
    def detect_from_base64(self, image_base64):
        """Detect face landmarks from base64 encoded image and return annotated image (matching notebook)"""
        try:
            # Decode base64 image
            image_data = base64.b64decode(image_base64.split(',')[1] if ',' in image_base64 else image_base64)
            nparr = np.frombuffer(image_data, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
            
            # Create MediaPipe image (like notebook)
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=img_rgb)
            
            # Detect face landmarks
            detection_result = self.landmarker.detect(mp_image)
            
            # Use visualization function from notebook (draw_landmarks_on_image)
            from mediapipe import solutions
            from mediapipe.framework.formats import landmark_pb2
            
            # Start with RGB image copy (like notebook: annotated_image = np.copy(rgb_image))
            annotated_img = np.copy(img_rgb)
            
            if detection_result.face_landmarks:
                face_landmarks_list = detection_result.face_landmarks
                
                # Loop through detected faces (like notebook)
                for idx in range(len(face_landmarks_list)):
                    face_landmarks = face_landmarks_list[idx]
                    
                    # Convert to landmark proto (like notebook)
                    face_landmarks_proto = landmark_pb2.NormalizedLandmarkList()
                    face_landmarks_proto.landmark.extend([
                        landmark_pb2.NormalizedLandmark(x=landmark.x, y=landmark.y, z=landmark.z)
                        for landmark in face_landmarks
                    ])
                    
                    # Draw face mesh tesselation (like notebook)
                    solutions.drawing_utils.draw_landmarks(
                        image=annotated_img,
                        landmark_list=face_landmarks_proto,
                        connections=mp.solutions.face_mesh.FACEMESH_TESSELATION,
                        landmark_drawing_spec=None,
                        connection_drawing_spec=mp.solutions.drawing_styles.get_default_face_mesh_tesselation_style()
                    )
                    
                    # Draw face contours (like notebook)
                    solutions.drawing_utils.draw_landmarks(
                        image=annotated_img,
                        landmark_list=face_landmarks_proto,
                        connections=mp.solutions.face_mesh.FACEMESH_CONTOURS,
                        landmark_drawing_spec=None,
                        connection_drawing_spec=mp.solutions.drawing_styles.get_default_face_mesh_contours_style()
                    )
                    
                    # Draw irises (like notebook)
                    solutions.drawing_utils.draw_landmarks(
                        image=annotated_img,
                        landmark_list=face_landmarks_proto,
                        connections=mp.solutions.face_mesh.FACEMESH_IRISES,
                        landmark_drawing_spec=None,
                        connection_drawing_spec=mp.solutions.drawing_styles.get_default_face_mesh_iris_connections_style()
                    )
            
            # Convert RGB to BGR for OpenCV encoding, then encode
            annotated_img_bgr = cv2.cvtColor(annotated_img, cv2.COLOR_RGB2BGR)
            _, buffer = cv2.imencode('.jpg', annotated_img_bgr)
            img_base64 = base64.b64encode(buffer).decode('utf-8')
            
            results = {
                'face_landmarks': [],
                'face_count': len(detection_result.face_landmarks) if detection_result.face_landmarks else 0
            }
            
            if detection_result.face_landmarks:
                for face_landmarks in detection_result.face_landmarks:
                    landmarks = []
                    for landmark in face_landmarks:
                        landmarks.append({
                            'x': landmark.x,
                            'y': landmark.y,
                            'z': landmark.z
                        })
                    results['face_landmarks'].append(landmarks)
            
            return results, img_base64
        except Exception as e:
            import traceback
            traceback.print_exc()
            raise Exception(f"Error in face landmark detection: {str(e)}")

