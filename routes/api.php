<?php

use App\Http\Controllers\AiController;
use App\Http\Controllers\AssessmentController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\BursarController;
use App\Http\Controllers\ClassController;
use App\Http\Controllers\FinanceController;
use App\Http\Controllers\QuizController;
use App\Http\Controllers\SchoolAdminController;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

/*
|--------------------------------------------------------------------------
| API Routes - Savannah LMS v1
|--------------------------------------------------------------------------
| All routes are Sanctum-protected unless specified as public
| Base URL: /api/
*/

// ============================================
// AUTHENTICATION (Public - No middleware)
// ============================================
Route::post('/login', function (Request $request) {
    $request->validate([
        'email' => 'required|email',
        'password' => 'required',
    ]);

    $user = User::where('email', $request->email)->first();

    if (!$user || !Hash::check($request->password, $user->password)) {
        throw ValidationException::withMessages([
            'email' => ['The provided credentials are incorrect.'],
        ]);
    }

    return response()->json([
        'status' => 'success',
        'message' => 'Login successful',
        'data' => [
            'user' => $user,
            'token' => $user->createToken('api-token')->plainTextToken,
        ],
    ]);
})->name('login');

Route::post('/register', function (Request $request) {
    $request->validate([
        'name' => 'required|string|max:255',
        'email' => 'required|email|unique:users',
        'password' => 'required|string|min:8|confirmed',
        'role' => 'required|in:teacher,guardian,student,admin',
    ]);

    $user = User::create([
        'name' => $request->name,
        'email' => $request->email,
        'password' => Hash::make($request->password),
        'role' => $request->role,
    ]);

    return response()->json([
        'status' => 'success',
        'message' => 'Registration successful',
        'data' => [
            'user' => $user,
            'token' => $user->createToken('api-token')->plainTextToken,
        ],
    ], 201);
})->name('register');

// ============================================
// USER PROFILE (Protected)
// ============================================
Route::middleware('auth:sanctum')->post('/logout', function (Request $request) {
    $request->user()->tokens()->delete();
    return response()->json([
        'status' => 'success',
        'message' => 'Logged out successfully',
    ]);
})->name('logout');

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return response()->json([
        'status' => 'success',
        'data' => $request->user(),
    ]);
})->name('user.profile');

// ============================================
// PROTECTED ROUTES (require auth:sanctum)
// ============================================
Route::middleware('auth:sanctum')->group(function () {

    // ============================================
    // ACAD-001: ASSESSMENTS (Polymorphic Grading)
    // ============================================
    Route::prefix('assessments')->group(function () {
        Route::post('/', [AssessmentController::class, 'store'])->name('assessments.store');
        Route::get('/class/{classId}', [AssessmentController::class, 'getByClass'])->name('assessments.byClass');
        Route::get('/{assessmentId}', [AssessmentController::class, 'show'])->name('assessments.show');
        Route::put('/{assessmentId}/grades', [AssessmentController::class, 'updateGrades'])->name('assessments.updateGrades');
    });

    // ============================================
    // CLASSES
    // ============================================
    Route::prefix('classes')->group(function () {
        Route::post('/', [ClassController::class, 'store'])->name('classes.store');
        Route::get('/school/{schoolId}', [ClassController::class, 'getBySchool'])->name('classes.bySchool');
        Route::get('/{classId}', [ClassController::class, 'show'])->name('classes.show');
        Route::put('/{classId}', [ClassController::class, 'update'])->name('classes.update');
    });

    // ============================================
    // AI-001: QUIZ GENERATION (Gemini API)
    // ============================================
    Route::prefix('ai/quiz')->group(function () {
        Route::post('/generate', [AiController::class, 'generateQuiz'])->name('ai.quiz.generate');
        Route::get('/my-quizzes', [AiController::class, 'getAiQuizzes'])->name('ai.quiz.list');
    });

    // ============================================
    // QUIZZES
    // ============================================
    Route::prefix('quizzes')->group(function () {
        Route::post('/', [QuizController::class, 'store'])->name('quizzes.store');
        Route::get('/{quizId}', [QuizController::class, 'show'])->name('quizzes.show');
        Route::get('/class/{classId}', [QuizController::class, 'getByClass'])->name('quizzes.byClass');
        Route::put('/{quizId}', [QuizController::class, 'update'])->name('quizzes.update');
        Route::delete('/{quizId}', [QuizController::class, 'destroy'])->name('quizzes.destroy');
    });

    // ============================================
    // ATTENDANCE & COMMS (SMS Notifications)
    // ============================================
    Route::prefix('attendance')->group(function () {
        Route::post('/record', [AttendanceController::class, 'recordAttendance'])->name('attendance.record');
    });

    // ============================================
    // FIN-001: FINANCE & M-PESA
    // ============================================
    Route::prefix('finance')->group(function () {
        Route::post('/send-fee-reminders', [BursarController::class, 'sendFeeReminders'])->name('finance.reminders');
        // Route::post('/initiate-mpesa', [FinanceController::class, 'initiateMpesaPayment'])->name('finance.mpesa.initiate');
    });

    // ============================================
    // SCHOOL ADMIN: REPORTS & DASHBOARD
    // ============================================
    Route::prefix('admin/school/{schoolId}')->group(function () {
        Route::get('/dashboard', [SchoolAdminController::class, 'getDashboard'])->name('admin.dashboard');
        Route::get('/outstanding-fees', [SchoolAdminController::class, 'getOutstandingFees'])->name('admin.fees.outstanding');
        Route::get('/class/{classId}/performance', [SchoolAdminController::class, 'getClassPerformance'])->name('admin.class.performance');
        Route::get('/payments/reconciliation', [SchoolAdminController::class, 'getPaymentReconciliation'])->name('admin.payments.reconciliation');
        Route::get('/api/performance', [SchoolAdminController::class, 'getApiPerformance'])->name('admin.api.performance');
    });
});

// ============================================
// PUBLIC ROUTES (M-PESA Callback from Safaricom)
// ============================================
// FIN-001 Step 5: Safaricom callback (MUST be outside auth:sanctum)
Route::post('/mpesa/callback', [FinanceController::class, 'handleMpesaCallback'])
    ->name('mpesa.callback');


// ============================================
// PROTECTED ROUTES (require auth:sanctum)
// ============================================
Route::middleware('auth:sanctum')->group(function () {

    // ============================================
    // ACAD-001: ASSESSMENTS (Polymorphic Grading)
    // ============================================
    Route::prefix('assessments')->group(function () {
        Route::post('/', [AssessmentController::class, 'store'])->name('assessments.store');
        Route::get('/class/{classId}', [AssessmentController::class, 'getByClass'])->name('assessments.byClass');
        Route::get('/{assessmentId}', [AssessmentController::class, 'show'])->name('assessments.show');
        Route::put('/{assessmentId}/grades', [AssessmentController::class, 'updateGrades'])->name('assessments.updateGrades');
    });

    // ============================================
    // CLASSES
    // ============================================
    Route::prefix('classes')->group(function () {
        Route::post('/', [ClassController::class, 'store'])->name('classes.store');
        Route::get('/school/{schoolId}', [ClassController::class, 'getBySchool'])->name('classes.bySchool');
        Route::get('/{classId}', [ClassController::class, 'show'])->name('classes.show');
        Route::put('/{classId}', [ClassController::class, 'update'])->name('classes.update');
    });

    // ============================================
    // AI-001: QUIZ GENERATION (Gemini API)
    // ============================================
    Route::prefix('ai/quiz')->group(function () {
        Route::post('/generate', [AiController::class, 'generateQuiz'])->name('ai.quiz.generate');
        Route::get('/my-quizzes', [AiController::class, 'getAiQuizzes'])->name('ai.quiz.list');
    });

    // ============================================
    // QUIZZES
    // ============================================
    Route::prefix('quizzes')->group(function () {
        Route::post('/', [QuizController::class, 'store'])->name('quizzes.store');
        Route::get('/{quizId}', [QuizController::class, 'show'])->name('quizzes.show');
        Route::get('/class/{classId}', [QuizController::class, 'getByClass'])->name('quizzes.byClass');
        Route::put('/{quizId}', [QuizController::class, 'update'])->name('quizzes.update');
        Route::delete('/{quizId}', [QuizController::class, 'destroy'])->name('quizzes.destroy');
    });

    // ============================================
    // ATTENDANCE & COMMS (SMS Notifications)
    // ============================================
    Route::prefix('attendance')->group(function () {
        Route::post('/record', [AttendanceController::class, 'recordAttendance'])->name('attendance.record');
    });

    // ============================================
    // FIN-001: FINANCE & M-PESA
    // ============================================
    Route::prefix('finance')->group(function () {
        Route::post('/send-fee-reminders', [BursarController::class, 'sendFeeReminders'])->name('finance.reminders');
        // Route::post('/initiate-mpesa', [FinanceController::class, 'initiateMpesaPayment'])->name('finance.mpesa.initiate');
    });

    // ============================================
    // SCHOOL ADMIN: REPORTS & DASHBOARD
    // ============================================
    Route::prefix('admin/school/{schoolId}')->group(function () {
        Route::get('/dashboard', [SchoolAdminController::class, 'getDashboard'])->name('admin.dashboard');
        Route::get('/outstanding-fees', [SchoolAdminController::class, 'getOutstandingFees'])->name('admin.fees.outstanding');
        Route::get('/class/{classId}/performance', [SchoolAdminController::class, 'getClassPerformance'])->name('admin.class.performance');
        Route::get('/payments/reconciliation', [SchoolAdminController::class, 'getPaymentReconciliation'])->name('admin.payments.reconciliation');
        Route::get('/api/performance', [SchoolAdminController::class, 'getApiPerformance'])->name('admin.api.performance');
    });
});

// ============================================
// PUBLIC ROUTES (M-PESA Callback from Safaricom)
// ============================================
// FIN-001 Step 5: Safaricom callback (MUST be outside auth:sanctum)
Route::post('/mpesa/callback', [FinanceController::class, 'handleMpesaCallback'])
    ->name('mpesa.callback');
