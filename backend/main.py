from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import shutil
import os
from audio_processor import process_audio
from model import load_prediction_model, predict_audio

app = FastAPI(title="VoxEra API", description="Voice Detection for the New Era - Deepfake Detection API", version="1.0")

# CORS setup
origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model on startup
model = None

@app.on_event("startup")
async def startup_event():
    global model
    model = load_prediction_model()
    print("Model loaded successfully")

@app.get("/")
def read_root():
    return {"message": "VoxEra API is running"}

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.post("/analyze")
async def analyze_audio(file: UploadFile = File(...)):
    try:
        # Save temp file
        temp_filename = f"temp_{file.filename}"
        with open(temp_filename, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Process audio
        features = process_audio(temp_filename)
        
        # Predict
        result = predict_audio(model, features)
        
        # Cleanup
        os.remove(temp_filename)
        
        return result
    except Exception as e:
        return HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
