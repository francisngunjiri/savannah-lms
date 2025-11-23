# Savannah LMS - Quick Reference Guide

## Quick Start for Developers

### 1. Install Dependencies
```bash
composer install
npm install
```

### 2. Setup Environment
```bash
cp .env.example .env
php artisan key:generate

# Add to .env:
GEMINI_API_KEY=your_key_here
SYNC_OFFLINE_ENABLED=true
```

### 3. Run Migrations
```bash
php artisan migrate
php artisan db:seed --class=GuardianStudentSeeder
php artisan optimize:clear
```

### 4. Create Test User & Token
```bash
php artisan tinker
> User::create(['name' => 'Test', 'email' => 'test@test.com', 'password' => bcrypt('password')])
> $user = User::where('email', 'test@test.com')->first()
> $token = $user->createToken('test-token')->plainTextToken
> exit
```

### 5. Test API
```bash
curl -H "Authorization: Bearer {token}" \
  http://localhost:8000/api/v1/user
```

---

## File Structure Reference

```
savannah-lms/
├── app/
│   ├── Models/
│   │   ├── User.php (✅ Sanctum + Fortify)
│   │   ├── Guardian.php (✅ Notifiable)
│   │   ├── Student.php (✅ Updated)
│   │   ├── School.php (✅ NEW)
│   │   ├── ClassModel.php (✅ NEW)
│   │   ├── Assessment.php (✅ NEW - ACAD-001)
│   │   ├── GradingStrategy.php (✅ NEW)
│   │   ├── AttendanceRecord.php (✅ NEW)
│   │   ├── Quiz.php (✅ NEW)
│   │   ├── PaymentTransaction.php (✅ NEW - FIN-001)
│   │   ├── SyncQueue.php (✅ NEW - CORE-002)
│   │   └── ApiLog.php (✅ NEW - NFR)
│   │
│   ├── Http/Controllers/
│   │   ├── AssessmentController.php (✅ NEW)
│   │   ├── ClassController.php (✅ NEW)
│   │   ├── AiController.php (✅ NEW - AI-001)
│   │   ├── QuizController.php (✅ NEW)
│   │   ├── SchoolAdminController.php (✅ NEW)
│   │   ├── BursarController.php (✅ FIN-001)
│   │   ├── FinanceController.php (✅ FIN-001)
│   │   └── AttendanceController.php (✅ Comms)
│   │
│   └── Notifications/
│       ├── SyncNotification.php (✅ NEW)
│       ├── QuizGeneratedNotification.php (✅ NEW)
│       ├── FeeReminderNotification.php (✅)
│       ├── PaymentReceiptNotification.php (✅)
│       └── AbsenteeismNotification.php (✅)
│
├── database/
│   ├── migrations/
│   │   ├── 0001_01_01_000000_create_users_table
│   │   ├── 2025_11_22_130624_create_personal_access_tokens_table
│   │   ├── 2025_11_22_105342_create_guardians_table
│   │   ├── 2025_11_22_105343_create_students_table (✅ UPDATED)
│   │   ├── 2025_11_22_140000_create_classes_table (✅ NEW)
│   │   ├── 2025_11_22_140001_create_grading_strategies_table (✅ NEW)
│   │   ├── 2025_11_22_140002_create_assessments_table (✅ NEW)
│   │   ├── 2025_11_22_140003_create_attendance_records_table (✅ NEW)
│   │   ├── 2025_11_22_140004_create_quizzes_table (✅ NEW)
│   │   ├── 2025_11_22_140005_create_payment_transactions_table (✅ NEW)
│   │   ├── 2025_11_22_140006_create_schools_table (✅ NEW)
│   │   ├── 2025_11_22_140007_create_api_logs_table (✅ NEW)
│   │   └── 2025_11_22_140008_create_sync_queue_table (✅ NEW)
│   └── seeders/
│       └── GuardianStudentSeeder.php (✅)
│
├── config/
│   ├── grading.php (✅ NEW)
│   ├── sync.php (✅ NEW)
│   ├── ai.php (✅ NEW)
│   └── ... (existing configs)
│
├── routes/
│   ├── api.php (✅ UPDATED - 30+ endpoints)
│   └── web.php
│
└── IMPLEMENTATION_STATUS.md (✅ NEW - Full documentation)
```

---

## Core Features Implementation

### ACAD-001: Polymorphic Gradebook
**Supports 3 grading systems in one database:**
```
// CBC - Rubric
Assessment with grading_strategy_id = 1
└─ Grades: "Exceeding", "Meeting", "Approaching", "Below"

// IGCSE - Percentage
Assessment with grading_strategy_id = 2
└─ Grades: 0-100%, converts to A*-U

// University
Assessment with grading_strategy_id = 3
└─ Grades: A-F with 4.0 GPA scale
```

**API Example:**
```bash
POST /api/v1/assessments
{
  "class_id": 1,
  "grading_strategy_id": 1,  # CBC Rubric
  "subject": "Math",
  "title": "Chapter 1 Quiz",
  "grades": ["Meeting", "Exceeding", "Below"]
}
```

---

### CORE-002: Offline Sync
**Flow:**
1. Mobile app downloads 7 days of content to SQLite
2. Teacher grades offline → stored in sync_queue
3. App comes online → SyncQueue entries synced to API
4. API updates database & clears queue

**Table Structure:**
```
sync_queue
├── id
├── user_id → Teacher
├── entity_type (assessment, attendance, quiz_response)
├── entity_id
├── action (create, update, delete)
├── data (JSON payload)
├── status (pending, synced, failed)
├── sync_attempts
└── last_attempt_at
```

---

### FIN-001: M-Pesa Integration
**Flow:**
1. Parent clicks "Pay Fees"
2. System triggers STK Push
3. Parent enters M-Pesa PIN
4. **Safaricom sends callback** → `POST /api/v1/mpesa/callback`
5. System updates student balance
6. SMS receipt sent to guardian

**Key Files:**
- `FinanceController@handleMpesaCallback` - Processes Safaricom callback
- `PaymentTransaction` model - Logs all transactions
- `BursarController@sendFeeReminders` - Sends SMS reminders

---

### AI-001: Quiz Generator
**Flow:**
1. Teacher uploads PDF (max 10MB)
2. PDF sent to Google Gemini API
3. Gemini extracts content → generates questions
4. JSON questions saved to `quizzes` table
5. Teacher notified

**API:**
```bash
POST /api/v1/ai/quiz/generate
Content-Type: multipart/form-data

class_id: 1
title: "Chapter 5 Quiz"
pdf_file: @lesson.pdf
number_of_questions: 10
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "id": 1,
    "title": "Chapter 5 Quiz",
    "questions": [
      {
        "question": "What is...",
        "type": "multiple_choice",
        "options": ["A", "B", "C", "D"],
        "correct_answer": "A"
      }
    ],
    "ai_generated": true
  }
}
```

---

### Admin Reporting
**"Who hasn't paid?"**
```bash
GET /api/v1/admin/school/1/outstanding-fees
```
Returns students with `current_fee_balance > 0`

**"Which class is failing?"**
```bash
GET /api/v1/admin/school/1/class/1/performance
```
Returns avg scores, assessment history, struggling students

---

## Authentication & Authorization

### Setup Sanctum
```bash
# Already configured, but if needed:
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
php artisan migrate
```

### Create Token
```bash
tinker
> $user = User::first()
> $token = $user->createToken('api-token')->plainTextToken
```

### Use Token
```bash
Authorization: Bearer 1|abc123xyz...
```

### Middleware
```php
// Protected endpoint
Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// Public endpoint (e.g., M-Pesa callback)
Route::post('/mpesa/callback', function () {
    // No auth required
});
```

---

## Common Artisan Commands

```bash
# Run new migrations
php artisan migrate

# Rollback last migration batch
php artisan migrate:rollback

# Rollback and re-run
php artisan migrate:refresh

# Seed database
php artisan db:seed --class=GuardianStudentSeeder

# Create model + migration
php artisan make:model ModelName -m

# Create controller
php artisan make:controller ControllerName

# List all routes
php artisan route:list

# Cache routes (for production)
php artisan route:cache

# Clear all caches
php artisan optimize:clear

# Queue worker (for async jobs)
php artisan queue:work
```

---

## Troubleshooting

### Issue: "Undefined type 'App\Models\...'  "
**Solution:** Check that model is created and uses correct namespace
```php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class MyModel extends Model { ... }
```

### Issue: "Call to undefined method createToken()"
**Solution:** Ensure User model has `HasApiTokens` trait:
```php
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable {
    use HasApiTokens, Notifiable, ...
}
```

### Issue: "SQLSTATE[42S01]: Base table already exists"
**Solution:** Migration already ran. Check with:
```bash
php artisan migrate:status
```

### Issue: "API returns 401 Unauthorized"
**Solution:** Include proper Authorization header:
```bash
-H "Authorization: Bearer {token}"
```

### Issue: Notifications not sending
**Solution:** Ensure queue is running:
```bash
php artisan queue:work
```

---

## Performance Optimization (NFR: <200ms)

### 1. Database Indexes
```php
// Already added in migrations:
$table->index(['user_id', 'status']);        // SyncQueue
$table->index(['created_at', 'status_code']); // ApiLog
$table->unique(['student_id', 'attendance_date']); // AttendanceRecord
```

### 2. Query Optimization
```php
// Use eager loading:
$assessments = Assessment::with(['teacher', 'gradingStrategy'])
    ->where('class_id', $classId)
    ->get();

// Don't do N+1 queries:
// ❌ Bad:
foreach ($students as $student) {
    echo $student->guardian->name; // Query per student!
}

// ✅ Good:
$students = Student::with('guardian')->get();
foreach ($students as $student) {
    echo $student->guardian->name; // 1 query total
}
```

### 3. Cache Frequently Accessed Data
```php
// Cache grading strategies:
$strategies = Cache::remember('grading_strategies', 3600, function () {
    return GradingStrategy::all();
});
```

### 4. API Logging (Already Implemented)
Track response times:
```
GET /api/v1/admin/school/1/api/performance
→ Shows avg response time
→ Lists slow queries (>200ms)
```

---

## Deployment Checklist

- [ ] All migrations run: `php artisan migrate --env=production`
- [ ] Sanctum installed and configured
- [ ] Queue worker running: `php artisan queue:work --daemon`
- [ ] Caches cleared: `php artisan optimize:clear`
- [ ] Routes cached: `php artisan route:cache`
- [ ] `.env` configured with all required keys
- [ ] Database backed up
- [ ] Tests passing: `php artisan test`
- [ ] API monitored for performance

---

## Next: Mobile Integration

Flutter app should:
1. Create API token via login endpoint
2. Implement offline SQLite mirroring
3. Queue changes to `sync_queue` endpoint
4. Listen for `SyncNotification` messages
5. Implement exponential backoff for failed syncs

---

**Last Updated:** November 22, 2025
**Implemented By:** Savannah LMS Team
**Version:** SRS v1.0
