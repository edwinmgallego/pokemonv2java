from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import ocr_service

app = FastAPI(title="Vision Microservice - TCG TradeHub")

# Permitir peticiones desde nuestro Frontend (e.g., React en puerto 5173 / localhost)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "Vision Microservice is running!"}

@app.post("/api/scan")
async def scan_card(file: UploadFile = File(...)):
    """
    Endpoint para recibir una foto de la carta y devolver el texto extraído.
    """
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="El archivo debe ser una imagen.")

    # Leemos la imagen enviada por el usuario
    image_bytes = await file.read()

    # Procesamos la imagen con nuestro módulo OpenCV + Tesseract
    extracted_text = ocr_service.process_image(image_bytes)

    if not extracted_text:
        return {"status": "error", "message": "No se pudo extraer texto de la imagen."}

    # Aquí en un futuro se integraría IA o Lógica para extraer específicamente:
    # Name: <Nombre> y Set: <Nombre del Set> a partir del texto leído
    return {
        "status": "success",
        "raw_text": extracted_text
    }
