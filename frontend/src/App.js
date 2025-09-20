import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [coverImage, setCoverImage] = useState(null);
  const [stegoImage, setStegoImage] = useState(null);
  const [secretMessage, setSecretMessage] = useState('');
  const [encodePassword, setEncodePassword] = useState('');
  const [decodePassword, setDecodePassword] = useState('');
  const [decodedMessage, setDecodedMessage] = useState('');
  const [decodeImage, setDecodeImage] = useState(null);

  const handleEncode = async () => {
    if (!coverImage || !secretMessage || !encodePassword) {
      alert("Please provide image, message, and password.");
      return;
    }
    const formData = new FormData();
    formData.append("cover_image", coverImage);
    formData.append("secret_message", secretMessage);
    formData.append("password", encodePassword);

    try {
      const response = await axios.post('http://127.0.0.1:5000/encode', formData, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      setStegoImage(url);
    } catch (err) {
      console.error(err);
      alert("Encoding failed");
    }
  };

  const handleDecode = async () => {
    if (!decodeImage || !decodePassword) {
      alert("Please provide stego image and password.");
      return;
    }
    const formData = new FormData();
    formData.append("stego_image", decodeImage);
    formData.append("password", decodePassword);

    try {
      const response = await axios.post('http://127.0.0.1:5000/decode', formData);
      setDecodedMessage(response.data.message || response.data.error);
    } catch (err) {
      console.error(err);
      setDecodedMessage("Error decoding image");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-cyan-300 via-red-300 to-purple-300 flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-6xl">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-10">Steganography</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          
          <div className="p-6 bg-purple-50 rounded-xl shadow hover:shadow-lg transition duration-300">
            <h2 className="text-2xl font-semibold text-purple-700 mb-4">Encode Message</h2>
            <input 
              type="file" 
              accept="image/*" 
              onChange={e => setCoverImage(e.target.files[0])} 
              className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-200 file:text-purple-700 hover:file:bg-purple-300 mb-4"
            />
            <textarea 
              placeholder="Secret message" 
              value={secretMessage} 
              onChange={e => setSecretMessage(e.target.value)} 
              className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
            <input 
              type="password" 
              placeholder="Password" 
              value={encodePassword} 
              onChange={e => setEncodePassword(e.target.value)} 
              className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
            <button 
              onClick={handleEncode} 
              className="w-full bg-purple-500 hover:bg-purple-600 text-white py-3 rounded-lg font-semibold transition duration-300"
            >
              Hide Message
            </button>
            {stegoImage && (
              <a 
                href={stegoImage} 
                download="stego_image.png" 
                className="mt-4 inline-block text-purple-700 hover:text-purple-900 font-medium"
              >
                Download Stego Image
              </a>
            )}
          </div>

          <div className="p-6 bg-cyan-50 rounded-xl shadow hover:shadow-lg transition duration-300">
            <h2 className="text-2xl font-semibold text-cyan-900 mb-4">Decode Message</h2>
            <input 
              type="file" 
              accept="image/*" 
              onChange={e => setDecodeImage(e.target.files[0])} 
              className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-cyan-200 file:text-cyan-700 hover:file:bg-cyan-300 mb-4"
            />
            <input 
              type="password" 
              placeholder="Password" 
              value={decodePassword} 
              onChange={e => setDecodePassword(e.target.value)} 
              className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
            />
            <button 
              onClick={handleDecode} 
              className="w-full bg-cyan-500 hover:bg-cyan-600 text-white py-3 rounded-lg font-semibold transition duration-300"
            >
              Extract Message
            </button>
            {decodedMessage && (
              <p className="mt-4 p-3 bg-white rounded-lg border border-gray-200 text-gray-800 font-medium shadow-sm">
                Decoded: {decodedMessage}
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;
