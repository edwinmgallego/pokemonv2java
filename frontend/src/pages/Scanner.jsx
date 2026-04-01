import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Camera, RefreshCw, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Scanner() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const navigate = useNavigate();
  
  const [stream, setStream] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Inicializar la cámara web
  const startCamera = useCallback(async () => {
    try {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      const constraints = {
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }
      };
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setErrorMsg('');
    } catch (err) {
      console.error(err);
      setErrorMsg('No pudimos acceder a tu cámara. Revisa los permisos de tu navegador.');
    }
  }, [stream]);

  useEffect(() => {
    startCamera();
    return () => {
      // Limpieza al desmontar (apagar luz de la cámara)
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const captureAndScan = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    setIsScanning(true);
    setResult(null);
    setErrorMsg('');

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    // Configurar canvas para calcar exactamente los pixeles del video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convertir el canvas a Blob (Archivo) JPEG o PNG
    canvas.toBlob(async (blob) => {
      if (!blob) {
        setErrorMsg("Error al capturar la imagen. Intenta de nuevo.");
        setIsScanning(false);
        return;
      }

      // Preparar como si el usuario hubiera subido "foto.jpg"
      const formData = new FormData();
      formData.append('file', blob, 'card_capture.jpg');

      try {
        const response = await fetch('http://localhost:8000/api/scan', {
          method: 'POST',
          body: formData
        });

        const data = await response.json();
        
        if (data.status === "success") {
          setResult(data.raw_text);
        } else {
          setErrorMsg(data.message || 'El motor de AI devolvió un error.');
        }

      } catch (err) {
        console.error(err);
        setErrorMsg('Fallo al conectar con el motor de IA en el puerto 8000.');
      } finally {
        setIsScanning(false);
      }
    }, 'image/jpeg', 0.95);
  };

  const retry = () => {
    setResult(null);
    setErrorMsg('');
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsScanning(true);
    setResult(null);
    setErrorMsg('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:8000/api/scan', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      
      if (data.status === "success") {
        setResult(data.raw_text);
      } else {
        setErrorMsg(data.message || 'El motor de AI devolvió un error.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Fallo al conectar con el motor de IA en el puerto 8000.');
    } finally {
      setIsScanning(false);
    }
  };

  const saveToInventory = async () => {
    if (!result) return;
    setIsSaving(true);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8081/api/inventory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ cardName: result })
      });

      if (response.ok) {
        navigate('/dashboard');
      } else {
        setErrorMsg('Error al guardar la carta en tu inventario.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('No se pudo conectar con el servidor Spring Boot (puerto 8081).');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="glass-card scanner-container">
      <div className="scanner-header">
        <h2 className="title-gradient">Escáner Óptico</h2>
        <button className="btn-ghost" style={{ padding: '0.5rem', width: 'auto' }} onClick={() => navigate('/dashboard')}>
          <XCircle size={24} />
        </button>
      </div>

      <div className="camera-viewport">
        {/* Marcadores Estilo Sci-Fi */}
        <div className="hud-corner top-left"></div>
        <div className="hud-corner top-right"></div>
        <div className="hud-corner bottom-left"></div>
        <div className="hud-corner bottom-right"></div>
        
        {/* Línea que baja simulando láser */}
        {isScanning && <div className="laser-line"></div>}

        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted 
          className={`live-video ${isScanning ? 'blur' : ''}`}
        />
        <canvas ref={canvasRef} style={{ display: 'none' }} />

        {/* Overlay cuando hay mensaje */}
        {(result || errorMsg) && (
          <div className="camera-overlay">
            {errorMsg ? (
              <div className="error-box">{errorMsg}</div>
            ) : (
              <div className="success-box">
                <h4>Texto Extraído:</h4>
                <p>{result}</p>
                <button 
                  className="btn btn-primary" 
                  onClick={saveToInventory} 
                  disabled={isSaving}
                  style={{ marginTop: '1rem', width: '100%', background: 'linear-gradient(45deg, #10b981, #059669)' }}
                >
                  {isSaving ? 'Guardando...' : 'Guardar en Inventario'}
                </button>
              </div>
            )}
            <button className="btn btn-secondary" onClick={retry} style={{ marginTop: '0.5rem', width: '100%' }}>
              <RefreshCw size={20} /> Re-escanear
            </button>
          </div>
        )}
      </div>

      <div className="scanner-controls">
        <p className="scanner-instruction">Alinea el texto de tu carta dentro del recuadro.</p>
        <button 
          className="btn btn-primary scanner-btn" 
          onClick={captureAndScan} 
          disabled={isScanning || result !== null}
        >
          {isScanning ? (
            <span className="pulse-text">Analizando con Tesseract...</span>
          ) : (
            <><Camera size={24} /> CAPTURAR</>
          )}
        </button>
        <div style={{ marginTop: '1rem', textAlign: 'center' }}>
          <p style={{ fontSize: '0.8rem', color: 'gray', marginBottom: '0.5rem' }}>¿Cámara bloqueada?</p>
          <input 
            type="file" 
            accept="image/*" 
            id="file-upload" 
            style={{ display: 'none' }} 
            onChange={handleFileUpload}
          />
          <label htmlFor="file-upload" className="btn btn-secondary scanner-btn" style={{ padding: '0.5rem 1rem', cursor: 'pointer', fontSize: '0.9rem', width: 'auto', display: 'inline-block' }}>
            Subir foto o imagen de galería
          </label>
        </div>
      </div>
    </div>
  );
}
