# سامانه رأی‌گیری الکترونیک — معماری میکروسرویس

یک نمونه‌ی کامل (frontend + backend) از یک سامانه‌ی رأی‌گیری آنلاین، ساخته‌شده با معماری میکروسرویس. برای جزئیات کامل معماری، فایل [`architecture/ARCHITECTURE.md`](./architecture/ARCHITECTURE.md) را ببینید.

## اجزای پروژه

```
voting-system/
├── docker-compose.yml         # اجرای همه‌چیز با یک دستور
├── architecture/
│   └── ARCHITECTURE.md        # مستند کامل معماری + دیاگرام
├── services/
│   ├── api-gateway/           # تک نقطه‌ی ورودی (پورت 4000)
│   ├── auth-service/          # ثبت‌نام / ورود / JWT (پورت 4001)
│   ├── candidate-service/     # مدیریت نامزدها (پورت 4002)
│   ├── voting-service/        # ثبت رأی (پورت 4003)
│   └── results-service/       # نتایج (پورت 4004)
└── frontend/                  # React + Vite + Tailwind (پورت 5173)
```

## اجرا با Docker (پیشنهادی)

پیش‌نیاز: [Docker](https://docs.docker.com/get-docker/) و Docker Compose.

```bash
cd voting-system
docker compose up --build
```

بعد از بالا آمدن:
- فرانت‌اند: http://localhost:5173
- API Gateway: http://localhost:4000
- بررسی سلامت کل سیستم: http://localhost:4000/health/full

حساب مدیر پیش‌فرض (برای افزودن/حذف نامزد): کد ملی `admin` — رمز `admin123`
(قابل تغییر با متغیرهای محیطی `ADMIN_NATIONAL_ID` و `ADMIN_PASSWORD` در `docker-compose.yml`)

## اجرا بدون Docker (توسعه محلی)

هر سرویس را در یک ترمینال جدا اجرا کنید (نیاز به Node.js 18+):

```bash
# ترمینال ۱
cd services/auth-service && npm install && npm run dev

# ترمینال ۲
cd services/candidate-service && npm install && npm run dev

# ترمینال ۳
cd services/voting-service && npm install && npm run dev

# ترمینال ۴
cd services/results-service && npm install && npm run dev

# ترمینال ۵
cd services/api-gateway && npm install && npm run dev

# ترمینال ۶
cd frontend && npm install && npm run dev
```

سپس فرانت‌اند روی http://localhost:5173 در دسترس است.

## متغیرهای محیطی مهم

| متغیر | توضیح | پیش‌فرض |
|---|---|---|
| `JWT_SECRET` | کلید امضای توکن JWT — **در تولید حتماً تغییر دهید** | `dev-secret-change-me` |
| `INTERNAL_KEY` | کلید محافظت از endpointهای داخلی بین سرویسی | `internal-dev-key` |
| `ADMIN_NATIONAL_ID` / `ADMIN_PASSWORD` | حساب مدیر اولیه | `admin` / `admin123` |
| `VITE_API_BASE_URL` | آدرس API Gateway که فرانت‌اند به آن وصل می‌شود | `http://localhost:4000/api` |

## جریان کاری کاربر

1. شهروند در `/login` ثبت‌نام یا وارد می‌شود (کد ملی + رمز عبور).
2. در `/vote` فهرست نامزدها را می‌بیند، یکی را انتخاب و «مُهر» می‌کند.
3. سیستم اجازه نمی‌دهد کاربر بیش از یک بار رأی دهد.
4. در `/results` نتایج به‌صورت زنده (هر ۵ ثانیه به‌روزرسانی می‌شود) و بدون نیاز به ورود، قابل مشاهده است.

## تست سریع با curl

```bash
# ثبت‌نام
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nationalId":"0011223344","fullName":"سارا احمدی","password":"pass123"}'

# ورود
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"nationalId":"0011223344","password":"pass123"}'

# فهرست نامزدها
curl http://localhost:4000/api/candidates

# ثبت رأی (TOKEN را از پاسخ ورود جایگزین کنید)
curl -X POST http://localhost:4000/api/votes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"candidateId":"CANDIDATE_ID"}'

# نتایج
curl http://localhost:4000/api/results
```

## این پروژه کاملاً تست شده است
تمام مسیرهای اصلی (ثبت‌نام، ورود، فهرست نامزدها، ثبت رأی، جلوگیری از رأی مکرر، محاسبه‌ی نتایج) به‌صورت end-to-end اجرا و تأیید شده‌اند. فرانت‌اند نیز با `vite build` بدون خطا build می‌شود.

⚠️ این یک پروژه‌ی آموزشی/نمایشی از معماری میکروسرویس است، نه یک سامانه‌ی آماده برای رأی‌گیری واقعی و رسمی. پیش از هرگونه استفاده‌ی واقعی، به بخش «نقاط ضعف شناخته‌شده» در `ARCHITECTURE.md` مراجعه کنید.
