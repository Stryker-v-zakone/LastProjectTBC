# VitaFlow — ჯანსაღი ცხოვრების წესის Full-Stack პლატფორმა

VitaFlow არის თანამედროვე, ადაპტიური (Mobile-First) Full-Stack ვებაპლიკაცია ჯანსაღი ცხოვრების წესის სამართავად. პლატფორმა მომხმარებელს აძლევს საშუალებას აღრიცხოს კვება, ვარჯიში, წყლის ბალანსი, ძილი და განტვირთვა, ხოლო **Google Gemini AI** მწვრთნელი (უსაფრთხოდ ინტეგრირებული Back-End-ის გავლით) ქმნის პერსონალიზებულ რჩევებს, კვებისა და ვარჯიშის გეგმებს.

პროექტი შექმნილია [თიბისის განათლების](https://www.tbceducation.ge/) ფინალური პროექტის ტექნიკური მოთხოვნების სრული დაცვით.

---

## 🎯 პროექტის მიზანი

ერთიან, გამართულ და ვიზუალურად თანმიმდევრულ ვებაპლიკაციაში გაერთიანდეს:
- ყოველდღიური ჯანსაღი ჩვევების მონიტორინგი და სრული **CRUD** მართვა;
- უსაფრთხო მომხმარებლის რეგისტრაცია/ავტორიზაცია (`bcryptjs` + `JWT`) და დაცული მარშრუტები;
- 7-დღიანი პროგრესის ვიზუალური ანალიტიკა და დღიური მიზნების კონტროლი;
- **Google Gemini AI** კონსულტანტი ქართულ ენაზე, რომელიც ითვალისწინებს მომხმარებლის რეალურ მიზნებსა და ბოლო 7 დღის ჩანაწერებს.

---

## 🛠️ გამოყენებული ტექნოლოგიები

### Front-End (`client/`)
- **React 18** + **Vite**
- **React Router DOM v7** (საჯარო და დაცული მარშრუტები)
- **Tailwind CSS v4** (Mobile-First ადაპტიური დიზაინი)
- **Axios** (ცენტრალიზებული API კლიენტი JWT interceptor-ით)
- **Lucide React** (თანამედროვე აიქონები)
- **Google Fonts:** `Noto Sans Georgian` & `Plus Jakarta Sans`

### Back-End (`server/`)
- **Node.js** + **Express.js** (RESTful API)
- **MongoDB Atlas** + **Mongoose**
- **bcryptjs** (პაროლების ჰეშირება) & **jsonwebtoken** (JWT ავტორიზაცია)
- **@google/genai** (Google Gemini API — მხოლოდ Back-End-ის გავლით)
- **Zod** (შემომავალი მონაცემების სტრიქტული ვალიდაცია)
- **Helmet**, **CORS**, **express-rate-limit**, **Morgan**

---

## 📁 ფაილური სტრუქტურა

```text
LastProjectTBC2/
├── client/                     # React + Vite Front-End
│   ├── public/
│   │   └── tbc-logo.svg        # თიბისის ლოგო (ბმული tbceducation.ge-ზე)
│   ├── src/
│   │   ├── api/                # Axios კლიენტი და სერვისები
│   │   ├── components/
│   │   │   ├── entries/        # CategoryIcon, EntryFormModal
│   │   │   ├── layout/         # Navbar, Footer, AppLayout, ProtectedRoute
│   │   │   └── ui/             # LoadingState, ErrorState, EmptyState, Modal, ProgressBar, MarkdownLite, TbcBadge
│   │   ├── context/            # AuthContext, ToastContext
│   │   ├── pages/              # Home, Login, Register, Dashboard, Entries, AiCoach, Profile, NotFound
│   │   ├── utils/              # კონსტანტები, ფორმატირება, BMI კალკულატორი
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── vercel.json             # SPA rewrite კონფიგურაცია Vercel-ისთვის
│   └── package.json
├── server/                     # Node.js + Express Back-End
│   ├── src/
│   │   ├── config/             # db.js, env.js
│   │   ├── controllers/        # auth, user, entry, ai კონტროლერები
│   │   ├── middleware/         # authMiddleware, validateMiddleware, errorMiddleware
│   │   ├── models/             # User, WellnessEntry, AiMessage
│   │   ├── routes/             # auth, user, entry, ai მარშრუტები
│   │   ├── services/           # geminiService.js
│   │   ├── utils/              # AppError, asyncHandler, token, validators
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── postman_collection.json     # Postman / Thunder Client კოლექცია
├── render.yaml                 # Render დეპლოიმენტის კონფიგურაცია
├── .gitignore
└── README.md
```

---

## ⚙️ ინსტალაციის ინსტრუქცია (ლოკალურად გაშვება)

### 1. რეპოზიტორიის კლონირება
```bash
git clone <repository-url>
cd LastProjectTBC2
```

### 2. Back-End-ის გამართვა
```bash
cd server
npm install
cp .env.example .env
# შეავსეთ .env ფაილი თქვენი მნიშვნელობებით
npm run dev
```
სერვერი გაეშვება მისამართზე: `http://localhost:5000`

### 3. Front-End-ის გამართვა
ახალ ტერმინალში:
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
აპლიკაცია გაეშვება მისამართზე: `http://localhost:5173`

> **შენიშვნა თიბისის ლოგოზე:** `client/public/tbc-logo.svg` არის სუფთა placeholder ვექტორული ლოგო, რომელიც მიბმულია `https://www.tbceducation.ge/`-ზე. ოფიციალური ლოგოს ფაილის ჩასანაცვლებლად გადმოწერეთ იგი კურსის Google Drive ბმულიდან და განათავსეთ `client/public/` საქაღალდეში (ან შეცვალეთ `src` მისამართი `client/src/components/ui/TbcBadge.jsx` ფაილში).

---

## 🔐 საჭირო `.env` ცვლადები (მნიშვნელობების გარეშე)

### Back-End (`server/.env`)
- `PORT` — სერვერის პორტი
- `NODE_ENV` — გარემო (`development` / `production`)
- `MONGODB_URI` — MongoDB Atlas-ის კავშირის სტრინგი
- `JWT_SECRET` — საიდუმლო გასაღები JWT ტოკენებისთვის
- `JWT_EXPIRES_IN` — JWT ტოკენის მოქმედების ვადა
- `CLIENT_URL` — დაშვებული Front-End მისამართი (CORS)
- `GEMINI_API_KEY` — Google Gemini API გასაღები (**მხოლოდ სერვერზე!**)
- `GEMINI_MODEL` — Gemini მოდელის დასახელება (მაგ. `gemini-2.5-flash`)

### Front-End (`client/.env`)
- `VITE_API_URL` — Back-End API-ის საბაზისო URL (მაგ. `/api` ან სრული Render URL + `/api`)

> **უსაფრთხოება:** `.env` ფაილები დამატებულია `.gitignore`-ში და არასოდეს არ უნდა აიტვირთოს GitHub-ზე.

---

## 🗄️ მონაცემთა ბაზის სქემა (MongoDB / Mongoose)

### 1. `User`
- `name`: `String` (required)
- `email`: `String` (required, unique, lowercase)
- `password`: `String` (required, bcrypt-ით ჰეშირებული, `select: false`)
- `avatarColor`: `String`
- `profile`: `{ age, heightCm, weightKg, activityLevel, primaryGoal }`
- `goals`: `{ calories, waterMl, workoutMinutes, sleepHours }`
- `createdAt`, `updatedAt`

### 2. `WellnessEntry` (მთავარი CRUD ობიექტი)
- `user`: `ObjectId` (ref: `User`, indexed)
- `title`: `String` (required, 2–100 სიმბოლო)
- `category`: `Enum` (`meal` | `workout` | `water` | `sleep` | `mindfulness`)
- `date`: `Date` (required, indexed)
- `calories`: `Number` (default: 0)
- `waterMl`: `Number` (default: 0)
- `durationMinutes`: `Number` (default: 0)
- `sleepHours`: `Number` (default: 0)
- `intensity`: `Enum` (`low` | `medium` | `high` | `null`)
- `mood`: `Enum` (`energized` | `good` | `neutral` | `tired` | `stressed`)
- `completed`: `Boolean` (default: true)
- `notes`: `String` (max: 1000)
- `createdAt`, `updatedAt`

### 3. `AiMessage`
- `user`: `ObjectId` (ref: `User`, indexed)
- `role`: `Enum` (`user` | `assistant`)
- `type`: `Enum` (`chat` | `meal-plan` | `workout-plan` | `weekly-analysis`)
- `content`: `String` (required)
- `createdAt`, `updatedAt`

---

## 📡 ძირითადი API Endpoints

| მეთოდი | მარშრუტი | წვდომა | აღწერა |
| --- | --- | --- | --- |
| `GET` | `/api/health` | საჯარო | სერვერის სტატუსის შემოწმება |
| `POST` | `/api/auth/register` | საჯარო | მომხმარებლის რეგისტრაცია |
| `POST` | `/api/auth/login` | საჯარო | ავტორიზაცია და JWT ტოკენის მიღება |
| `GET` | `/api/auth/me` | დაცული (JWT) | მიმდინარე მომხმარებლის მონაცემები |
| `PUT` | `/api/users/profile` | დაცული (JWT) | პროფილისა და დღიური მიზნების განახლება |
| `GET` | `/api/entries/stats` | დაცული (JWT) | დღევანდელი KPI და 7-დღიანი სტატისტიკა |
| `GET` | `/api/entries` | დაცული (JWT) | ჩანაწერების სია (ფილტრი, ძებნა, სორტირება) |
| `GET` | `/api/entries/:id` | დაცული (JWT) | ერთი ჩანაწერის ნახვა |
| `POST` | `/api/entries` | დაცული (JWT) | ახალი ჩანაწერის შექმნა (Create) |
| `PUT` | `/api/entries/:id` | დაცული (JWT) | ჩანაწერის განახლება (Update) |
| `DELETE` | `/api/entries/:id` | დაცული (JWT) | ჩანაწერის წაშლა (Delete) |
| `GET` | `/api/ai/history` | დაცული (JWT) | AI საუბრის ისტორიის მიღება |
| `POST` | `/api/ai/chat` | დაცული (JWT) | შეკითხვის გაგზავნა Gemini AI-სთან |
| `POST` | `/api/ai/generate` | დაცული (JWT) | გეგმის გენერირება (`meal-plan`, `workout-plan`, `weekly-analysis`) |
| `DELETE` | `/api/ai/history` | დაცული (JWT) | AI საუბრის ისტორიის გასუფთავება |

---

## 🧪 API-ის ტესტირება (Postman / Thunder Client)

პროექტში შედის გამზადებული `postman_collection.json` ფაილი:
1. დააიმპორტეთ `postman_collection.json` Postman-ში ან VS Code-ის Thunder Client-ში.
2. გაუშვით `Auth -> Register` ან `Auth -> Login`.
3. მიღებული `token` შეინახეთ კოლექციის ცვლადში (`{{token}}`).
4. შეამოწმეთ ყველა CRUD და AI მარშრუტი.

---

## 🚀 დეპლოიმენტი (Production)

### 1. MongoDB Atlas
1. შექმენით უფასო Cluster [MongoDB Atlas](https://www.mongodb.com/atlas)-ზე.
2. დაამატეთ Database User და Network Access (`0.0.0.0/0` Render-ისთვის).
3. დააკოპირეთ Connection String (`MONGODB_URI`).

### 2. Back-End — Render
1. ატვირთეთ პროექტი GitHub-ზე.
2. Render-ში შექმენით ახალი **Web Service** (ან გამოიყენეთ `render.yaml` Blueprint).
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. დაამატეთ ყველა Environment Variable (`MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `NODE_ENV=production`).

### 3. Front-End — Vercel
1. Vercel-ში დააიმპორტეთ იგივე GitHub რეპოზიტორია.
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
2. დაამატეთ Environment Variable: `VITE_API_URL=https://<your-render-service>.onrender.com/api`.
3. `client/vercel.json` უზრუნველყოფს React Router-ის გამართულ მუშაობას გვერდის განახლებისას.
4. დეპლოის შემდეგ Render-ში განაახლეთ `CLIENT_URL` თქვენი Vercel დომენით.
