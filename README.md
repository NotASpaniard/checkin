# Event Management System

Hệ thống quản lý sự kiện tích hợp **FaceMe** (nhận diện khuôn mặt) + **Nx Witness** (ghi hình video).

## 🎯 Features

- ✅ Quản lý sự kiện (tạo, sửa, xóa)
- ✅ Đăng ký người tham gia
- ✅ Check-in tự động qua FaceMe
- ✅ Thống kê real-time
- ✅ Dashboard hiện đại
- ✅ Tích hợp video từ Nx Witness

## 🏗️ Architecture

```
FaceMe (AI) → Backend API → PostgreSQL
                 ↓
            Frontend (React)
                 ↓
         Nx Witness (Video)
```

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- PostgreSQL 13+
- FaceMe Central
- Nx Witness (optional)

### 1. Database Setup
```bash
psql -U postgres -d faceme_db -f database/migrations/001_initial_migration.sql
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your configuration
python run.py
```

### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## 📖 Documentation

- [Setup Guide](docs/SETUP.md)
- [API Documentation](http://localhost:8000/docs)
- [Architecture](docs/ARCHITECTURE.md)

## 🛠️ Tech Stack

- **Backend**: Python FastAPI, PostgreSQL, asyncpg
- **Frontend**: React, Vite, TailwindCSS
- **Integration**: FaceMe API, Nx Witness API

## 📝 License

MIT License
