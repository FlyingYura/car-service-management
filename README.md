# Auto Service Web Platform with AI Damage Detection

A full-stack web application for an auto repair shop. Customers can browse services, track repair orders, manage their profile, and upload a photo of vehicle damage to get an AI-powered damage type prediction with an estimated repair cost range.

## Features

### Customer-facing website
- **Home, Services, Contacts** — service information and company details
- **Order tracking** — look up repair status by tracking ID
- **User accounts** — registration and login (email/password and Google via Firebase)
- **Profile** — manage personal data and saved vehicles
- **AI damage diagnostics** — upload a car damage photo and receive:
  - predicted damage type
  - model confidence score
  - top-3 alternative predictions
  - approximate repair cost range (UAH)

### Admin panel
- View and manage repair orders
- Update order status and repair costs
- Restricted to admin users (Firebase auth)

### Bckend
- **FastAPI** service with a trained **EfficientNet-B0** classifier
- Detects 6 damage types from the [CarDD](https://cardd-ustc.github.io/) dataset:
  - crack
  - dent
  - glass shatter
  - lamp broken
  - scratch
  - tire flat

### Model training
- Jupyter notebook (`model_training/train_cardd.ipynb`) for training on **CarDD-TE**
- Uses COCO-format annotations (`instances_test2017.json`)
- Trains on damage region crops + full images
- Exports weights to the backend (`stoback/model/`)

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| Frontend | React 19, Vite, React Router, Tailwind CSS, Framer Motion |
| Auth & Database | Firebase Authentication, Cloud Firestore |
| AI API | Python, FastAPI, PyTorch, torchvision |
| ML model | EfficientNet-B0 (transfer learning + fine-tuning) |

## Project Structure

```
project/
├── stofront/              # React frontend (Vite)
│   └── src/
│       ├── pages/         # Home, Services, Tracker, Admin, DamageDetector, etc.
│       ├── firebase/      # Auth, Firestore helpers
│       └── components/
├── stoback/               # FastAPI damage classification API
│   ├── main.py
│   └── model/             # Trained weights (damage_classifier.pth)
└── model_training/        # Jupyter notebook + CarDD-TE dataset
    ├── train_cardd.ipynb
    ├── instances_test2017.json
    └── CarDD-TE/
```

## Getting Started

### Prerequisites
- Node.js 18+
- Python 3.10+
- Firebase project (for auth and orders)
- Trained model file: `stoback/model/damage_classifier.pth` (run the training notebook first)

### 1. Frontend

```bash
cd stofront
npm install
```

Copy the example env file and fill in your Firebase credentials:

```bash
cp stofront/.env.example stofront/.env
```

Edit `stofront/.env`:

```env
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_DETECTOR_API_URL=http://localhost:8000
```

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`.

### 2. AI Backend

```bash
cd stoback
pip install -r requirements.txt
uvicorn main:app --reload
```

API runs at `http://localhost:8000`.

**Endpoints:**
| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Health check + model status |
| GET | `/health` | Health check |
| POST | `/predict` | Upload image → damage type + confidence |

### 3. Train the Model (optional)

```bash
cd model_training
pip install torch torchvision matplotlib scikit-learn seaborn tqdm Pillow jupyter
jupyter notebook train_cardd.ipynb
```

After training, copy the output to the backend (the notebook can do this automatically):

```
output/damage_classifier.pth  →  stoback/model/
output/class_names.json       →  stoback/model/
```

> **Note:** The CarDD-TE dataset is large and is excluded from Git by default. Download it separately from the [CarDD website](https://cardd-ustc.github.io/) and place it in `model_training/CarDD-TE/`.

## How It Works

1. User uploads a damage photo on the **Damage Detector** page.
2. The frontend sends the image to `POST /predict` on the FastAPI backend.
3. The model classifies the image into one of 6 damage types.
4. The frontend maps the result to a Ukrainian label and shows an estimated repair price range.

## Dataset

This project uses the **CarDD** (Car Damage Detection) dataset:
- Paper / project: [cardd-ustc.github.io](https://cardd-ustc.github.io/)
- Training notebook supports COCO-format annotations and bounding-box crops

## License

This repository is for educational and portfolio purposes.  
The **CarDD dataset** has its own license — check the official CarDD website before redistribution.
