from PIL import Image
import numpy as np
from Crypto.Cipher import AES
from Crypto.Util.Padding import pad, unpad
import hashlib

class StegModel:

    @staticmethod
    def aes_encrypt(message, password):
        key = hashlib.sha256(password.encode()).digest()  
        cipher = AES.new(key, AES.MODE_CBC)
        ct_bytes = cipher.encrypt(pad(message.encode(), AES.block_size))
        return cipher.iv + ct_bytes

    @staticmethod
    def aes_decrypt(data, password):
        key = hashlib.sha256(password.encode()).digest()
        iv = data[:16]  
        ct = data[16:]
        cipher = AES.new(key, AES.MODE_CBC, iv)
        return unpad(cipher.decrypt(ct), AES.block_size).decode()

    @staticmethod
    def embed_lsb(img, data_bytes):
        length_bytes = len(data_bytes).to_bytes(4, 'big') 
        full_bytes = length_bytes + data_bytes

        img_array = np.array(img)
        flat = img_array.flatten()
        bits = np.unpackbits(np.frombuffer(full_bytes, dtype=np.uint8))

        if len(bits) > len(flat):
            raise ValueError("Message too large for this image")

        flat[:len(bits)] = (flat[:len(bits)] & 0xFE) | bits
        img_array = flat.reshape(img_array.shape)
        return Image.fromarray(img_array)

    @staticmethod
    def extract_lsb(img):
        img_array = np.array(img)
        flat = img_array.flatten()

        length_bits = flat[:32] & 1
        length_bytes = np.packbits(length_bits)
        length = int.from_bytes(length_bytes.tobytes(), 'big')  

        message_bits = flat[32:32 + length*8] & 1
        message_bytes = np.packbits(message_bits).tobytes()  

        return message_bytes

