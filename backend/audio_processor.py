import librosa
import numpy as np

def process_audio(file_path, duration=3, sr=22050):
    """
    Load audio and extract comprehensive features for deepfake detection.
    Includes MFCCs, spectral features, pitch analysis, and visualization data.
    """
    try:
        print(f"Processing file: {file_path}")
        # Load audio
        y, sr = librosa.load(file_path, duration=duration, sr=sr)
        
        if len(y) == 0:
            raise ValueError("Audio file is empty")

        # 1. Extract MFCCs (Mel-frequency cepstral coefficients)
        mfccs = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=40)
        mfccs_processed = np.mean(mfccs.T, axis=0)  # Mean across time
        mfccs_std = np.std(mfccs.T, axis=0)         # Std Dev across time
        
        # 2. Extract Spectral Centroid (brightness of sound)
        # Fake voices often have unnatural spectral characteristics
        spectral_centroids = librosa.feature.spectral_centroid(y=y, sr=sr)[0]
        spectral_centroid_mean = np.mean(spectral_centroids)
        spectral_centroid_std = np.std(spectral_centroids)
        
        # 3. Extract Zero Crossing Rate (voice texture/noisiness)
        # Synthetic voices often have different zero crossing patterns
        zcr = librosa.feature.zero_crossing_rate(y)[0]
        zcr_mean = np.mean(zcr)
        zcr_std = np.std(zcr)
        
        # 4. Extract Pitch (F0) using pyin algorithm
        # TTS/deepfakes often have monotone or unnatural pitch patterns
        try:
            f0, voiced_flag, voiced_probs = librosa.pyin(
                y, 
                fmin=librosa.note_to_hz('C2'),  # ~65 Hz
                fmax=librosa.note_to_hz('C7')   # ~2093 Hz
            )
            # Remove NaN values (unvoiced segments)
            f0_clean = f0[~np.isnan(f0)]
            if len(f0_clean) > 0:
                pitch_mean = np.mean(f0_clean)
                pitch_std = np.std(f0_clean)
                pitch_range = np.max(f0_clean) - np.min(f0_clean)
            else:
                pitch_mean = 0
                pitch_std = 0
                pitch_range = 0
        except Exception as e:
            print(f"Pitch extraction failed: {e}")
            pitch_mean = 0
            pitch_std = 0
            pitch_range = 0

        # 5. Extract Spectrogram for visualization
        S = librosa.feature.melspectrogram(y=y, sr=sr, n_mels=40)
        S_dB = librosa.power_to_db(S, ref=np.max)
        
        # Normalize for visualization (0-1 range)
        if S_dB.max() != S_dB.min():
            spectrogram_data = (S_dB - S_dB.min()) / (S_dB.max() - S_dB.min())
        else:
            spectrogram_data = np.zeros_like(S_dB)
        
        # Downsample for UI
        spectrogram_small = spectrogram_data[:, ::4]
        
        print("Audio processed successfully with enhanced features")
        
        return {
            "mfccs": mfccs_processed.tolist(),
            "mfccs_std": mfccs_std.tolist(),
            "spectral_centroid_mean": float(spectral_centroid_mean),
            "spectral_centroid_std": float(spectral_centroid_std),
            "zcr_mean": float(zcr_mean),
            "zcr_std": float(zcr_std),
            "pitch_mean": float(pitch_mean),
            "pitch_std": float(pitch_std),
            "pitch_range": float(pitch_range),
            "waveform": y.tolist()[::100], 
            "spectrogram_sample": spectrogram_small.tolist()
        }
    except Exception as e:
        print(f"Error processing audio: {e}")
        # Return fallback mock data if real processing fails
        return {
            "mfccs": [0]*40,
            "mfccs_std": [0]*40,
            "spectral_centroid_mean": 0,
            "spectral_centroid_std": 0,
            "zcr_mean": 0,
            "zcr_std": 0,
            "pitch_mean": 0,
            "pitch_std": 0,
            "pitch_range": 0,
            "waveform": [0]*100,
            "spectrogram_sample": [[0]*20]*20
        }
