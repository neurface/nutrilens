# NutriLens — Ücretsiz Deployment Rehberi (Netlify + Render + MongoDB Atlas)

Bu rehber, NutriLens uygulamasını **ücretsiz** olarak şu üç servise dağıtır:
- **Frontend** (React) → Netlify
- **Backend** (FastAPI) → Render.com  
- **Veritabanı** (MongoDB) → MongoDB Atlas
- **AI** → Senin kendi Gemini API key'in (Google AI Studio'dan ücretsiz)

Tahmini süre: **30-45 dakika**.

---

## 🔑 Adım 0 — Hesapları aç (her biri ücretsiz)

Aşağıdaki hesaplara GitHub ile giriş yapabilirsin (tek tıkla):
- [ ] https://github.com (kodu burada saklayacağız)
- [ ] https://app.netlify.com → "Sign up with GitHub"
- [ ] https://dashboard.render.com → "Sign up with GitHub"
- [ ] https://cloud.mongodb.com → "Sign up" (email yeterli)
- [ ] https://aistudio.google.com → "Get API key" (Google hesabı ile)

---

## 🔐 Adım 1 — Google AI Studio'dan Gemini API key al

1. https://aistudio.google.com/apikey adresine git
2. **"Create API key"** → **"Create API key in new project"** tıkla
3. Çıkan key'i kopyala (örn: `AIzaSy...`)
4. Bir not defterine yapıştır, **GEMINI_API_KEY** olarak etiketle

> **Ücretsiz limit:** Gemini 2.5 Pro için günlük 50 istek (kişisel kullanım için fazlasıyla yeterli). Daha fazla istersen kredi kartı ekleyip "pay as you go" yapabilirsin – yine de küçük kullanımlar bedava.

---

## 🍃 Adım 2 — MongoDB Atlas ücretsiz cluster kur

1. https://cloud.mongodb.com → giriş yap
2. **"Build a Database"** → **"M0 FREE"** planını seç (512 MB, sınırsız süre)
3. Provider: **AWS**, Region: **Frankfurt (eu-central-1)** (Türkiye'ye en yakın)
4. Cluster name: `nutrilens-cluster` → **"Create"**
5. **Security Quickstart** ekranında:
   - **Username:** `nutrilens` 
   - **Password:** Otomatik üret → kopyala-sakla
   - **"Create User"** bas
   - **Network Access:** "Add IP address" → **"Allow access from anywhere"** (0.0.0.0/0) → "Add Entry"
6. **"Finish and Close"**
7. Sol menüden **Database** → cluster'ın → **"Connect"** → **"Drivers"** → **Python 3.12 or later**
8. Connection string'i kopyala:
   ```
   mongodb+srv://nutrilens:<password>@nutrilens-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
9. `<password>` yerine az önce kaydettiğin şifreyi yaz. Bunu **MONGO_URL** olarak kaydet.

---

## 📦 Adım 3 — Kodu GitHub'a push et

Emergent panelinden:
1. Sağ üst → **GitHub** ikonu → **"Push to GitHub"**
2. Repo adı: `nutrilens` → public seç → **"Push"**
3. Hata almazsan repo şuradadır: `https://github.com/KULLANICI_ADIN/nutrilens`

> Eğer push ekranı bulamazsan, Emergent destek ekibine "push to github" desteği için yazabilirsin veya alternatifi: `Project Settings → Export Code` ile zip indir, GitHub'da yeni repo açıp manuel yükle.

---

## 🚀 Adım 4 — Backend'i Render'a deploy et

1. https://dashboard.render.com → **"New +"** → **"Web Service"**
2. **"Connect a repository"** → GitHub → `nutrilens` repo'sunu seç
3. Doldurman gerekenler:
   - **Name:** `nutrilens-backend`
   - **Region:** Frankfurt (EU Central)
   - **Branch:** `main`
   - **Root Directory:** `backend`
   - **Runtime:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn server:app --host 0.0.0.0 --port $PORT`
   - **Instance Type:** **Free**
4. **"Advanced"** açılır menüsünü tıkla → **Environment Variables** ekle:
   | Key | Value |
   |---|---|
   | `GEMINI_API_KEY` | (Adım 1'deki key) |
   | `MONGO_URL` | (Adım 2'deki connection string) |
   | `DB_NAME` | `nutrilens` |
   | `CORS_ORIGINS` | `*`  *(Adım 5'ten sonra Netlify URL'iyle değiştir)* |
   | `PYTHON_VERSION` | `3.11.9` |
5. **"Create Web Service"** → ilk build 3-5 dakika sürer
6. Build bitince üstte yeşil **"Live"** yazar. URL'in şuna benzer: `https://nutrilens-backend.onrender.com`
7. Aç ve sonuna `/api/` ekle → `{"message":"NutriLens AI API"}` görüyor olmalısın ✅

> **Uyku modu:** Render free tier'da 15 dk hareketsiz kalırsan backend uyur, ilk istekte 30-50 sn açılır. Bu normal. UptimeRobot.com gibi ücretsiz pingleme servisi ile her 10 dk'da bir `/api/` adresini ping atarak uyutmayabilirsin.

---

## 🎨 Adım 5 — Frontend'i Netlify'a deploy et

1. https://app.netlify.com → **"Add new site"** → **"Import an existing project"**
2. **GitHub** → `nutrilens` repo'sunu seç
3. Build ayarları:
   - **Base directory:** `frontend`
   - **Build command:** `yarn build`
   - **Publish directory:** `frontend/build`
4. **"Add environment variables"** tıkla → şunu ekle:
   | Key | Value |
   |---|---|
   | `REACT_APP_BACKEND_URL` | (Render URL'in, ÖRN: `https://nutrilens-backend.onrender.com`) |
   | `CI` | `false` |
5. **"Deploy site"** → 2-3 dakika
6. Site hazır olunca üstte URL'i göreceksin: `https://random-name-12345.netlify.app`
7. **Site name'i değiştir:** Site overview → **"Site configuration"** → **"Change site name"** → örn. `nutrilens-tr` → URL `https://nutrilens-tr.netlify.app` olur

---

## 🔒 Adım 6 — CORS'u sıkılaştır

1. Render dashboard → backend service → **Environment** sekmesi
2. `CORS_ORIGINS` değerini değiştir: `https://nutrilens-tr.netlify.app` (Netlify URL'in)
3. **"Save Changes"** → backend otomatik yeniden başlar (~1 dk)

---

## ✅ Adım 7 — Test et

Telefonundan veya bilgisayardan Netlify URL'ine git:
1. **Bir yemek fotoğrafı yükle** → "Yemeği Analiz Et" bas
2. İlk istek yavaş açılabilir (Render uyandırma süresi 30-50 sn)
3. Sonuç gelirse her şey tamam! 🎉

---

## 🧰 Sorun giderme

| Hata | Çözüm |
|---|---|
| Netlify build hatası `process.env.REACT_APP_BACKEND_URL is undefined` | Adım 5'teki env değişkenini ekleyip **"Redeploy"** bas |
| Backend `502 Bad Gateway` | Render Logs'a bak. `GEMINI_API_KEY` doğru mu? `MONGO_URL` connection string'inde `<password>` placeholder'ı kaldı mı? |
| `MongoServerError: bad auth` | MongoDB Atlas → Database Access → kullanıcının şifresini kontrol et / sıfırla |
| CORS hatası tarayıcı konsolunda | `CORS_ORIGINS` değişkenini Render'da Netlify URL'in tam olarak yaz (sondaki `/` olmadan) |
| Türk Telekom Netlify'ı engelliyor mu? | Genelde hayır, Netlify Cloudflare proxy'si kullandığı için TT geçemiyor. Custom domain bağlarsan daha da garanti. |

---

## 🌐 (Opsiyonel) Adım 8 — Custom domain bağla

Sadece $10/yıla `nutrilens.com.tr` gibi bir alan adı satın al → Netlify'a ekle:
1. Netlify → Site → **Domain management** → **"Add domain alias"**
2. Domain sağlayıcının (Namecheap/GoDaddy) DNS panelinde:
   - `A` record: `75.2.60.5` (Netlify'ın IP'si)
   - `CNAME` record `www`: `your-site.netlify.app`
3. Netlify otomatik **ücretsiz HTTPS sertifikası** verir (Let's Encrypt)

Profesyonel bir görünüm + Türk Telekom engelinden tamamen muaf.

---

## 🎉 Tebrikler!

Artık siten **sonsuza kadar ücretsiz** çalışıyor. Emergent aboneliğini iptal edebilirsin.

**Aylık masraf:**  
- Netlify: $0  
- Render free: $0 (uyku modu kabul edilirse)  
- MongoDB Atlas M0: $0  
- Gemini API: $0 (günde ~50 istek için)  
- **Toplam: $0** ✨

İhtiyacın olan tek şey her birkaç ayda bir Render free instance'ı manuel restart etmek (otomatik 90 günde bir hatırlatır).
