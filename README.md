# StajYerim

Öğrencileri yeteneklerine ve tercihlerine en uygun stajlarla, şirketleri ilanlarına en uygun adaylarla buluşturan staj platformu.

## Özellikler

- **Uyum skoru:** Her ilan–öğrenci çifti için 0–100 arası skor. Yetenek uyumu %60 (zorunlu yetenekler 3 kat ağırlıklı, not ortalaması bonusu), tercih uyumu %40 (şehir, çalışma modeli, ilgilenilen roller).
- **Öğrenci paneli:** Sana özel ilan önerileri, başvuru takibi, şirket davetlerine yanıt, profil ve yetenek yönetimi.
- **Şirket paneli:** İlan oluşturma/düzenleme/yayından kaldırma, başvuranları uyum skoruna göre inceleme, öğrenci arama ve davet gönderme.
- **AI kariyer asistanı:** Gemini tabanlı sohbet; doğal dille ilan arama ve kariyer tavsiyesi. Anahtar tanımlı değilse kural tabanlı moda geçer.
- **E-posta doğrulama:** Kayıtta 6 haneli kod; öğrenciler `.edu` uzantılı adresle kaydolur.
- **Anlık bildirimler:** Başvuru, durum değişikliği ve davetler için.
- **Arayüz:** Açık/karanlık tema, sayfa geçişleri, 3D landing sahnesi, mobil uyumlu, `prefers-reduced-motion` desteği.

## Teknolojiler

| Katman | Teknoloji |
|---|---|
| Backend | ASP.NET Core 8, Entity Framework Core, PostgreSQL, JWT, MailKit, Gemini API |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router 7, react-hook-form + zod, motion, react-three-fiber, sonner |
| Altyapı | Docker, docker-compose, Nginx (frontend imajı), Vercel |

## Proje yapısı

```
Backend/
  StajYerim.API/             Controller'lar, middleware, Program.cs, appsettings
  StajYerim.Application/     Servisler, DTO'lar, eşleştirme algoritması (MatchCalculator)
  StajYerim.Core/            Entity'ler, enum'lar, repository arayüzleri, Result<T>
  StajYerim.Infrastructure/  EF Core DbContext, migration'lar, repository'ler, e-posta ve JWT
  seed_data.sql              Demo verisi (yetenekler, şirketler, öğrenciler, ilanlar)
frontend/
  src/app/                   Router, layout, provider'lar
  src/features/              Sayfalar: landing, auth, postings, student, company, chatbot, shell
  src/components/            Ortak UI, animasyon ve 3D bileşenleri
  src/lib/                   API istemcisi, endpoint'ler, tipler, oturum ve tema
```

## Lokal kurulum

Gereksinimler: [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0), Node.js 20+, Docker (veya kurulu bir PostgreSQL).

### 1. Veritabanı

```bash
docker compose up -d
```

`localhost:5432` üzerinde `StajYerimDb` veritabanını açar (kullanıcı `postgres`, şifre `yourpassword`; yalnızca lokal geliştirme içindir).

### 2. Backend

```bash
cd Backend
dotnet tool install --global dotnet-ef   # bir kez
dotnet ef database update --project StajYerim.Infrastructure --startup-project StajYerim.API
dotnet run --project StajYerim.API --launch-profile http
```

API `http://localhost:5249` adresinde, Swagger arayüzü `http://localhost:5249/swagger` adresinde açılır.

Demo verisi için migration'dan sonra `Backend/seed_data.sql` dosyasını veritabanında çalıştırabilirsin.

**Sırlar:** Repoda hiçbir anahtar tutulmaz. Development ortamında `appsettings.Development.json` lokal bir JWT anahtarı sağlar. Gemini ve e-posta için [user-secrets](https://learn.microsoft.com/aspnet/core/security/app-secrets) kullan:

```bash
cd Backend/StajYerim.API
dotnet user-secrets set "Gemini:ApiKey" "<anahtar>"
dotnet user-secrets set "EmailSettings:Password" "<gmail-uygulama-sifresi>"
```

İkisi de isteğe bağlıdır: Gemini anahtarı yoksa asistan kural tabanlı çalışır, e-posta şifresi yoksa gönderilen mailler `sent_emails.log` dosyasına yazılır (doğrulama kodunu oradan alabilirsin).

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Uygulama `http://localhost:5173` adresinde açılır. API adresi varsayılan olarak `http://localhost:5249/api`'dir; değiştirmek için `frontend/.env` dosyasına `VITE_API_URL=...` yaz.

| Komut | Açıklama |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | Tip kontrolü + üretim derlemesi |
| `npm run lint` | ESLint |
| `npm run preview` | Derlenmiş sürümü önizleme |

## Production (Docker)

```bash
cp .env.example .env    # değerleri doldur
docker compose -f docker-compose.prod.yml up -d --build
```

`.env` içindeki değişkenler:

| Değişken | Zorunlu | Açıklama |
|---|---|---|
| `DB_PASSWORD` | Evet | PostgreSQL şifresi |
| `JWT_KEY` | Evet | En az 32 karakterlik rastgele anahtar (`openssl rand -base64 48`) |
| `GEMINI_API_KEY` | Hayır | AI asistan için Gemini anahtarı |
| `EMAIL_PASSWORD` | Hayır | Gmail uygulama şifresi |

`.env` dosyası `.gitignore`'dadır; asla commit'leme. Production alan adını `docker-compose.prod.yml` içindeki `CorsOrigins` değerine yaz.

## API özeti

| Alan | Endpoint'ler |
|---|---|
| Auth | `POST /api/auth/register/student`, `register/company`, `login`, `verify-email` |
| İlanlar | `GET /api/jobposting/all`, `recommended`, `{id}`, `my-postings` · `POST create`, `PUT update/{id}`, `PUT close/{id}` |
| Başvurular | `POST /api/application/apply`, `GET my-applications`, `PUT {id}/status` |
| Öğrenci | `GET/POST /api/student/profile`, `GET /api/student/{id}/profile`, yetenek ekleme/silme |
| Şirket | `GET /api/company/postings/{postingId}/applicants`, `POST postings/{postingId}/skills` |
| Davetler | `POST /api/invitation/send`, `GET search-students`, `student-invitations`, `company-invitations`, `PUT {id}/respond` |
| Bildirimler | `GET /api/notification`, `unread-count`, `PUT {id}/read` |
| Diğer | `GET /api/skill`, `POST /api/chatbot/advice` |

Tüm yanıtlar `{ isSuccess, message, errors, data }` biçimindedir. Ayrıntılar için Swagger'a bak.
