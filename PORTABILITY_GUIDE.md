# Portability Guide - Running ASL Bridge on Another PC

This guide explains how to transfer and run ASL Bridge on a different computer.

---

## ✅ What Will Work Automatically

The application is designed to be **portable** and will work on another PC with minimal setup:

1. **All file paths are relative** - Uses `os.path.dirname()` and `os.path.join()` for cross-platform compatibility
2. **No hardcoded paths** - Everything is relative to the project folder
3. **Auto-download models** - Object Detector and Face Landmarker models download automatically
4. **Cross-platform Python** - Works on Windows, Mac, and Linux

---

## 📋 Step-by-Step Setup on New PC

### Step 1: Copy the Entire Folder

Copy the **entire `ASLTranslatorPractice` folder** to the new PC. Make sure to include:
- ✅ All subfolders (`backend/`, `static/`, `templates/`, `asl_dataset/`)
- ✅ All model files (`model.p`, `gesture_recognizer.task`)
- ✅ All other files (`requirements.txt`, `README.md`, etc.)

**Important**: Keep the folder structure intact!

### Step 2: Install Python

Ensure Python 3.11 or higher is installed on the new PC:

**Windows**:
- Download from [python.org](https://www.python.org/downloads/)
- During installation, check "Add Python to PATH"

**Mac**:
```bash
brew install python@3.11
```

**Linux**:
```bash
sudo apt-get install python3.11 python3.11-pip
```

### Step 3: Install Dependencies

Open terminal/command prompt in the project folder and run:

```bash
pip install -r requirements.txt
```

**Note**: If you get permission errors, use:
```bash
pip install --user -r requirements.txt
```

### Step 4: Verify Model Files

Check that these files exist in the project root:
- ✅ `model.p` (ASL model - **REQUIRED**)
- ✅ `gesture_recognizer.task` (Gesture model - **REQUIRED**)
- ⚠️ `efficientdet_lite0.tflite` (Will auto-download on first use)
- ⚠️ `face_landmarker.task` (Will auto-download on first use)

### Step 5: Run the Application

```bash
python backend/app.py
```

Or on some systems:
```bash
python3 backend/app.py
```

The app will start on `http://localhost:5000`

---

## ⚠️ Platform-Specific Considerations

### Windows

✅ **Fully Supported**
- Windows Dictation (Win + H) works perfectly
- All features available

### Mac / Linux

⚠️ **Partial Support**
- **Windows Dictation won't work** (Win + H is Windows-only)
- **Workaround**: Users can still type manually in the text box
- All other features work normally (ASL recognition, Object Detection, Face Landmarking)

**Alternative for Mac/Linux**: Consider using browser's Web Speech API (though less reliable) or manual typing.

---

## 🔍 What Gets Auto-Downloaded

On first use, these models will be automatically downloaded (requires internet):

1. **Object Detector** (`efficientdet_lite0.tflite`)
   - Downloads to project root
   - ~5-10 MB
   - One-time download

2. **Face Landmarker** (`face_landmarker.task`)
   - Downloads to project root
   - ~10-15 MB
   - One-time download

**Note**: If models are already in the folder, they won't be re-downloaded.

---

## 🚨 Common Issues on New PC

### Issue 1: Port 5000 Already in Use

**Error**: `Address already in use` or `Port 5000 is already in use`

**Solution**: Change the port in `backend/app.py`:

```python
# Line 238
app.run(debug=True, host='0.0.0.0', port=5001)  # Change to 5001 or any available port
```

Then access at `http://localhost:5001`

### Issue 2: Python Not Found

**Error**: `'python' is not recognized as an internal or external command`

**Solutions**:
- Use `python3` instead of `python`
- Add Python to PATH (Windows)
- Use full path: `C:\Python311\python.exe backend/app.py`

### Issue 3: Module Not Found

**Error**: `ModuleNotFoundError: No module named 'flask'`

**Solution**: Install dependencies:
```bash
pip install -r requirements.txt
```

### Issue 4: Model Files Missing

**Error**: `FileNotFoundError: model.p`

**Solution**: Ensure you copied the entire folder including:
- `model.p`
- `gesture_recognizer.task`
- `asl_dataset/` folder

### Issue 5: Camera Not Working

**Error**: Camera permissions denied

**Solution**:
1. Grant camera permissions in browser
2. Ensure accessing via `http://localhost:5000` (not `127.0.0.1`)
3. Check browser privacy settings

### Issue 6: Models Not Downloading

**Error**: Object Detector/Face Landmarker fails to load

**Solution**:
1. Check internet connection (required for first-time download)
2. Check firewall/antivirus isn't blocking downloads
3. Manually download models:
   - Object Detector: https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/int8/1/efficientdet_lite0.tflite
   - Face Landmarker: https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task
4. Save to project root with correct filenames

---

## 📦 What to Include When Transferring

### Essential Files (Must Include)

```
ASLTranslatorPractice/
├── backend/              ✅ REQUIRED
│   ├── app.py
│   └── models.py
├── static/               ✅ REQUIRED
│   ├── css/
│   ├── js/
│   └── images/
├── templates/            ✅ REQUIRED
│   └── (all .html files)
├── asl_dataset/          ✅ REQUIRED (large folder)
│   └── (all subfolders)
├── model.p               ✅ REQUIRED
├── gesture_recognizer.task ✅ REQUIRED
├── requirements.txt      ✅ REQUIRED
└── README.md            ✅ RECOMMENDED
```

### Optional Files (Can Skip)

- `main.py` - Reference script only
- `*.ipynb` - Reference notebooks only
- `ReadmeAssets/` - Documentation images
- `Logo.png` - Logo (nice to have)
- `LICENSE` - License file

### Auto-Generated (Don't Need to Copy)

- `__pycache__/` - Python cache (auto-generated)
- `efficientdet_lite0.tflite` - Will auto-download
- `face_landmarker.task` - Will auto-download

---

## ✅ Quick Checklist for New PC

Before running on a new PC, verify:

- [ ] Python 3.11+ installed
- [ ] Entire folder copied (including `asl_dataset/`)
- [ ] `model.p` exists in project root
- [ ] `gesture_recognizer.task` exists in project root
- [ ] Dependencies installed: `pip install -r requirements.txt`
- [ ] Internet connection (for first-time model downloads)
- [ ] Camera permissions granted in browser
- [ ] Port 5000 available (or change port in code)

---

## 🧪 Testing on New PC

After setup, test these features:

1. **Homepage**: Should load at `http://localhost:5000`
2. **ASL Recognition**: Start camera, make signs - should detect
3. **Text to ASL**: Type text, click convert - should show signs
4. **Learn ASL**: Click letters - should show images
5. **Object Detection**: Start camera - should detect objects (after download)
6. **Face Landmarking**: Start camera - should detect faces (after download)

---

## 💡 Tips for Smooth Transfer

1. **Zip the folder** before transferring (preserves structure)
2. **Check file sizes** - `asl_dataset/` is large (~few GB)
3. **Test on new PC** before presentation/demo
4. **Keep backup** of original folder
5. **Document any custom changes** you made

---

## 🔄 Updating Dependencies

If you update dependencies on one PC, update `requirements.txt`:

```bash
pip freeze > requirements.txt
```

Then on the new PC:
```bash
pip install -r requirements.txt
```

---

## 📝 Summary

**Yes, the application will run the same way on another PC** if you:

1. ✅ Copy the entire folder
2. ✅ Install Python 3.11+
3. ✅ Install dependencies (`pip install -r requirements.txt`)
4. ✅ Ensure model files are present
5. ✅ Have internet for first-time model downloads

**The only difference**:
- Windows Dictation (Win + H) only works on Windows
- On Mac/Linux, users can type manually instead

Everything else works identically! 🎉

