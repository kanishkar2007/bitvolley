# SpikePro - Volleyball Attendance & Squad Management App (Web & APK)

A modern, mobile-first Web and Android APK-ready Volleyball Attendance Management Application powered by **React**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

---

## 🏐 Key Features

### 1. Admin / Head Coach Portal
- **Player Accounts & Credential Generation**:
  - Register players with Jersey #, Volleyball Position (*Setter, Outside Hitter, Opposite Hitter, Middle Blocker, Libero, Defensive Specialist*), contact info, height.
  - Create and manage player passwords directly.
  - One-click **Copy Credentials** or **WhatsApp Share** to give login info to players.
- **Session & Live OTP Launcher**:
  - Launch drills or match practices with custom durations.
  - Generates a dynamic, high-visibility **6-digit OTP** for sideline display.
  - Real-time countdown timer & active player check-in progress bar.
- **Attendance Percentage Matrix**:
  - Calculates dynamic attendance percentage `(Attended / Total Drills) * 100`.
  - Color-coded badges: *Tournament Ready (>=75%)* vs *Alert (<75%)*.
  - Click-to-override manual toggle for players with device issues.
  - Export attendance reports directly to CSV.

### 2. Player Mobile Portal (APK Ready)
- **Login**: Fast login using the username and password issued by Coach.
- **OTP Attendance Punch-in**: Enter the 6-digit session OTP with instant verification and celebratory confetti.
- **Player Dashboard**:
  - Circular Attendance Percentage Ring Gauge.
  - Active Drill Streak counter (🔥).
  - Volleyball Court Rotation Diagram showing player's position on court.
  - Full history of attended, missed, and excused sessions.
- **Player Profile**: Jersey badge, physical stats, credentials reference.

### 3. Supabase Database & Instant Demo Mode
- Complete SQL script in `supabase/schema.sql` ready to run in Supabase SQL Editor.
- Built-in **Mock Fallback / Local Storage Mode**: test the entire app instantly without having to enter database keys first.
- In-app **Supabase Settings Modal** to switch to live cloud sync anytime.

---

## 🚀 Getting Started (Web)

### 1. Start Development Server
```bash
cd volleyball-attendance-app
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.

### 2. Test Accounts (Pre-configured)
- **Coach / Admin**:
  - Username: `admin`
  - Password: `admin123`
- **Players**:
  - `rahul7` / `spike789` (Outside Hitter, #7)
  - `kiran4` / `setter44` (Setter, #4)
  - `arun10` / `block10` (Middle Blocker, #10)
  - `sanjay12` / `libero12` (Libero, #12)
  - `naveen9` / `oppo999` (Opposite Hitter, #9)

---

## 🗄️ Setting Up Supabase Database

1. Create a free project at [supabase.com](https://supabase.com).
2. Go to the **SQL Editor** tab in your Supabase dashboard.
3. Open `supabase/schema.sql` from this project, copy its contents, paste it into the Supabase SQL editor, and click **Run**.
4. In your Supabase project, go to **Settings > API** to find:
   - **Project URL**
   - **anon / public key**
5. Enter them either in the in-app **Supabase Settings Modal** (top right database pill) or in `.env`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

---

## 📱 Building the Android APK

This project is already pre-configured with **Capacitor Android**!

### Step 1: Sync Web Assets
```bash
npm run cap:sync
```

### Step 2: Open in Android Studio
```bash
npm run cap:open
```
*Or open the `volleyball-attendance-app/android` folder directly in Android Studio.*

### Step 3: Generate APK
1. In Android Studio, select **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
2. Once the build completes, click **locate** in the popup to get your `app-debug.apk`.
3. Transfer this `.apk` to any Android phone to install and run the app natively!

---

## 📂 Project Structure

```
volleyball-attendance-app/
├── android/                   # Native Android Studio project (Capacitor)
├── capacitor.config.ts        # Capacitor APK configuration
├── supabase/
│   └── schema.sql             # Full Supabase PostgreSQL schema with RLS
├── public/
│   └── manifest.json          # PWA Android Manifest
├── src/
│   ├── components/
│   │   ├── AttendanceRing.tsx         # Circular percentage gauge
│   │   ├── MobileBottomNav.tsx        # Native mobile navigation bar
│   │   ├── Navbar.tsx                 # Header navigation & account switcher
│   │   ├── SupabaseConfigModal.tsx    # Supabase settings & SQL copy modal
│   │   └── VolleyballCourtVisual.tsx  # Volleyball court position diagram
│   ├── context/
│   │   ├── AppContext.tsx             # Team, session & attendance state
│   │   └── AuthContext.tsx            # Admin & player auth state
│   ├── lib/
│   │   ├── mockData.ts                # Initial volleyball squad & sessions
│   │   └── supabase.ts                # Supabase client & local storage fallback
│   ├── pages/
│   │   ├── Login.tsx                  # Login with quick test fills
│   │   ├── admin/
│   │   │   ├── AdminDashboard.tsx     # Coach overview & eligibility alerts
│   │   │   ├── AttendanceReports.tsx  # Matrix table with toggle & CSV export
│   │   │   ├── PlayerManagement.tsx   # Add players & issue passwords
│   │   │   └── SessionManager.tsx     # Launch drill sessions & live OTP
│   │   └── player/
│   │       ├── MarkAttendanceModal.tsx# OTP input & confetti confirmation
│   │       ├── PlayerDashboard.tsx    # Player percentage ring & streak
│   │       └── PlayerProfile.tsx      # Player jersey & credentials card
│   ├── types/
│   │   └── index.ts                   # TypeScript interfaces
│   ├── App.tsx
│   ├── index.css                      # Tailwind base & athletic sports theme
│   └── main.tsx
```
