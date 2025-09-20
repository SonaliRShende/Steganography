from flask import Flask, request, send_file, jsonify
from flask_cors import CORS
from stegmodel import StegModel
from PIL import Image
import io

app = Flask(__name__)
CORS(app)

@app.route('/encode', methods=['POST'])
def encode():
    file = request.files.get('cover_image')
    message = request.form.get('secret_message')
    password = request.form.get('password')

    if not file or not message or not password:
        return jsonify({'error': 'Image, message, and password are required'}), 400

    try:
        img = Image.open(file).convert('RGB')
        encrypted = StegModel.aes_encrypt(message, password)
        stego_img = StegModel.embed_lsb(img, encrypted)

        buf = io.BytesIO()
        stego_img.save(buf, format='PNG')
        buf.seek(0)
        return send_file(buf, mimetype='image/png', as_attachment=True, download_name='stego_image.png')
    except Exception as e:
        print("Encoding error:", e)
        return jsonify({'error': 'Encoding failed'}), 500

@app.route('/decode', methods=['POST'])
def decode():
    print("request.files:", request.files)
    print("request.form:", request.form)

    file = request.files.get('stego_image')
    password = request.form.get('password')

    if not file or not password:
        return jsonify({'error': 'Stego image and password required'}), 400

    try:
        img = Image.open(file).convert('RGB')
        data_bytes = StegModel.extract_lsb(img)
        message = StegModel.aes_decrypt(data_bytes, password)
        return jsonify({'message': message})
    except Exception as e:
        print("Decryption error:", e)
        return jsonify({'error': 'Decryption failed or wrong password'}), 400

if __name__ == '__main__':
    app.run(debug=True)
