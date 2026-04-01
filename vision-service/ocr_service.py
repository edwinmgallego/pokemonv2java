import cv2
import pytesseract
import numpy as np
import re
from PIL import Image

# En Windows es necesario indicarle a pytesseract dónde está el ejecutable.
# Por defecto con el instalador de UB-Mannheim se va a esta ruta:
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

def process_image(image_bytes: bytes) -> str:
    """
    Recibe los bytes de la imagen, aplica filtros OpenCV para mejorar
    la calidad del contraste y luego extrae el texto usando Tesseract OCR.
    """
    # Convertir bytes a un array de numpy (formato de imagen de OpenCV)
    np_arr = np.frombuffer(image_bytes, np.uint8)
    image = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

    if image is None:
        return ""

    # 1. Convertir la imagen a escala de grises
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

    # 2. Redimensionar para mejorar visibilidad de letras pequeñas
    gray = cv2.resize(gray, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)

    # 3. Aplicar un difuminado (Blur) para remover ruido
    gray = cv2.GaussianBlur(gray, (5, 5), 0)

    # 4. Binarización adaptativa o Threshholding para hacer el fondo blanco y letras negras
    # Esto es crucial en cartas que brillan o tienen arte oscuro detrás del texto.
    _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

    # Convertir de vuelta de formato OpenCV (BGR/GRAY) a formato Pillow que prefiere pytesseract
    pil_img = Image.fromarray(thresh)

    # Extraer el texto completo
    config = '--psm 3' # Asume un bloque de texto completamente automatizado
    raw_text = pytesseract.image_to_string(pil_img, config=config)

    # Limpiar el texto: quitar caracteres raros, dobles saltos de línea, etc.
    cleaned_text = clean_text(raw_text)

    return cleaned_text

def clean_text(text: str) -> str:
    # Reemplazar múltiples saltos de línea con un solo espacio
    text = re.sub(r'\n+', ' ', text)
    # Quitar símbolos extraños que a veces lee el OCR
    text = re.sub(r'[^\w\s\.,!\'-]', '', text)
    return text.strip()
