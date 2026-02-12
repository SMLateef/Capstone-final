import os
import base64
import cv2
import numpy as np
import tensorflow as tf
from flask import Flask, request, jsonify
from flask_cors import CORS
from tensorflow.keras.models import load_model

app = Flask(__name__)
CORS(app)  # This allows your React app to talk to this Python server

# If app.py and the model are in folders next to each other
# Replace the path below with your actual Mac path
MODEL_PATH = "/Users/shaikmuddassirlateef/Documents/Capstone project/handwritten-digit-recognition/tf-cnn-model.h5"# OR use the full path to be 100% safe:
# MODEL_PATH = "/Users/shaikmuddassirlateef/Documents/Capstone project/handwritten-digit-recognition/tf-cnn-model.h5"
if os.path.exists(MODEL_PATH):
    model = load_model(MODEL_PATH)
    print("✅ Success: AI Model loaded from handwritten-digit-recognition folder!")
else:
    print(f"❌ Error: Model not found at {MODEL_PATH}")
    print("Make sure you ran tf_cnn.py first to generate the .h5 file!")

def preprocess_image(base64_data):
    # Decode the base64 string from React
    encoded_data = base64_data.split(',')[1]
    nparr = np.frombuffer(base64.b64decode(encoded_data), np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_GRAYSCALE)
    
    # 1. Resize to 28x28 (MNIST standard)
    img = cv2.resize(img, (28, 28))
    
    # 2. Thresholding: Make the image pure black/white to match training data
    # This helps when scanning real paper with shadows
    _, img = cv2.threshold(img, 127, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    
    # 3. Normalize pixels (0-1) and reshape for the CNN
    img = img.astype('float32') / 255.0
    img = img.reshape(1, 28, 28, 1)
    return img

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        if not data or 'image' not in data:
            return jsonify({'error': 'No image data provided'}), 400

        # Preprocess and Predict
        processed_img = preprocess_image(data['image'])
        prediction_probs = model.predict(processed_img, verbose=0)
        
        # Get the digit with the highest probability
        digit = int(np.argmax(prediction_probs, axis=1)[0])
        confidence = float(np.max(prediction_probs))

        print(f"🎯 Predicted Digit: {digit} ({round(confidence*100, 2)}% confidence)")
        
        return jsonify({
            'digit': digit,
            'confidence': confidence
        })
    except Exception as e:
        print(f"⚠️ Error during prediction: {str(e)}")
        return jsonify({'error': str(e)}), 500

# This is just a health check route
@app.route('/predict', methods=['OPTIONS'])
def options():
    return jsonify({'status': 'ok'}), 200
if __name__ == '__main__':
    # We changed the port to 5001 to avoid the Mac AirPlay conflict
    app.run(host='0.0.0.0', port=5001, debug=True)