# LocalPersona AI 🎭

LocalPersona AI, yerel GGUF modellerini kullanarak çalışan, modern ve estetik bir arayüze sahip, tamamen yerel bir yapay zeka sohbet uygulamasıdır. Verileriniz bilgisayarınızdan çıkmaz ve ekran kartı (GPU) desteğiyle yüksek performanslı bir deneyim sunar.

## ✨ Öne Çıkan Özellikler

- **Yerel ve Güvenli:** Tüm işlemler kendi bilgisayarınızda gerçekleşir.
- **Modern Arayüz:** Karanlık mod destekli, temiz ve kullanıcı dostu tasarım.
- **GPU Desteği:** CUDA hızlandırması ile çok hızlı yanıtlar.
- **Streaming (Akış):** Cevaplar gerçek zamanlı olarak (token token) ekrana yazılır.
- **Karakter Yönetimi:** Kendi karakterlerinizi oluşturun, özelleştirin (System Prompt, Resim, Açıklama) ve yönetin.
- **Otomatik Sohbet:** Karakter seçip doğrudan yazmaya başlayarak anında yeni sohbetler başlatın.
- **Genişletilebilir Sidebar:** İhtiyacınıza göre genişliğini ayarlayabileceğiniz estetik yan panel.

## 🚀 Hızlı Başlangıç

### Ön Gereksinimler
- Python 3.10+
- Node.js & npm
- NVIDIA Ekran Kartı (CUDA 12.4+ önerilir)

### Kurulum

1. **Depoyu Klonlayın:**
   ```bash
   git clone https://github.com/emir01b/LocalPersonaAI.git
   cd LocalPersonaAI
   ```

2. **Backend Kurulumu:**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # Windows PowerShell: .\venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   
   # GPU Desteği İçin (Windows - CUDA 12.4):
   pip install llama-cpp-python --prefer-binary --extra-index-url https://abetlen.github.io/llama-cpp-python/whl/cu124 --force-reinstall --no-cache-dir
   pip install nvidia-cuda-runtime-cu12 nvidia-cublas-cu12 nvidia-cuda-nvrtc-cu12
   ```

3. **Frontend Kurulumu:**
   ```bash
   cd ../frontend
   npm install
   ```

### Çalıştırma

1. **Sunucuyu Başlatın (Backend):**
   ```bash
   cd backend
   venv\Scripts\activate
   uvicorn app.main:app --port 8001 --host 127.0.0.1
   ```

2. **Arayüzü Başlatın (Frontend):**
   ```bash
   cd frontend
   npm run dev
   ```

Uygulama `http://localhost:5173` adresinde çalışmaya başlayacaktır.

## ⚙️ Yapılandırma

- **Model Ekleme:** Ayarlar kısmından yerel GGUF model dosyanızın tam yolunu belirterek bir model kaydedin.
- **GPU Ayarları:** Model ayarlarında `gpu_layers` değerini (genelde 32-43 arası) belirleyerek performansı artırın.

## 🛠️ Teknolojiler

- **Backend:** FastAPI, llama-cpp-python, aiosqlite
- **Frontend:** React, TailwindCSS, Vite
- **Veritabanı:** SQLite

## 📄 Lisans
Bu proje MIT lisansı ile lisanslanmıştır.
