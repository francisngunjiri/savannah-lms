<?php

namespace App\Http\Controllers;

use App\Models\Guardian;
use App\Models\Student;
use App\Notifications\PaymentReceiptNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB; // For database transaction

class FinanceController extends Controller
{
    /**
     * FIN-001 Step 5: Handles the M-Pesa STK Push Callback (C2B).
     * This endpoint is called directly by Safaricom after a successful transaction.
     *
     * @param \Illuminate\Http\Request $request
     * @return \Illuminate\Http\Response
     */
    public function handleMpesaCallback(Request $request)
    {
        // 1. Log the incoming M-Pesa data for debugging (CRITICAL for production)
        Log::info('M-Pesa Callback Received', $request->all());

        $body = $request->json('Body');
        $stkCallback = $body['stkCallback'] ?? [];
        $resultCode = $stkCallback['ResultCode'] ?? 1;

        // 2. Check for successful transaction (ResultCode 0 is success)
        if ((int)$resultCode !== 0) {
            Log::warning('M-Pesa Transaction Failed or Canceled', ['ResultDesc' => $stkCallback['ResultDesc'] ?? 'Unknown Error']);
            return response()->json(['ResultCode' => 0, 'ResultDesc' => 'Callback Handled (Transaction Failed)']);
        }

        // 3. Extract transaction details
        $callbackMetadata = $stkCallback['CallbackMetadata']['Item'] ?? [];
        $transactionDetails = collect($callbackMetadata)->keyBy('Name');

        $amount = $transactionDetails['Amount']['Value'] ?? 0;
        $mpesaReceiptNumber = $transactionDetails['MpesaReceiptNumber']['Value'] ?? 'N/A';
        $phoneNumber = $transactionDetails['PhoneNumber']['Value'] ?? null;
        $accountReference = $transactionDetails['AccountReference']['Value'] ?? 'Unknown'; 

        // 4. Look up the Guardian and Student
        $guardian = Guardian::where('phone_number', $phoneNumber)->first();
        
        if (!$guardian) {
            Log::error('Callback failed: Guardian not found for phone number', ['phone' => $phoneNumber]);
            return response()->json(['ResultCode' => 0, 'ResultDesc' => 'Callback Handled (Guardian Not Found)']);
        }
        
        // Find the student linked to this guardian
        $student = $guardian->students()->first(); 
        
        if (!$student) {
            Log::error('Callback failed: Student not found for Guardian', ['guardian_id' => $guardian->id]);
            return response()->json(['ResultCode' => 0, 'ResultDesc' => 'Callback Handled (Student Not Found)']);
        }

        try {
            DB::beginTransaction();
            
            // 5. FIN-001 Step 6: Update the student balance (CRITICAL)
            // Note: This logic needs to be uncommented and potentially improved in a real system
            // $student->current_fee_balance -= (float)$amount;
            // $student->save();
            // $guardian->outstanding_balance = $student->current_fee_balance;
            // $guardian->save();

            // 6. FIN-001 Step 6: Send SMS receipt
            $guardian->notify(new PaymentReceiptNotification(
                (float)$amount, 
                $mpesaReceiptNumber, 
                $student->first_name 
            ));

            DB::commit();

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('M-Pesa Callback Database Error', ['error' => $e->getMessage()]);
            return response()->json(['ResultCode' => 0, 'ResultDesc' => 'Callback Handled (System Error)']);
        }
        
        // 7. Success: Return 200 OK to Safaricom
        return response()->json(['ResultCode' => 0, 'ResultDesc' => 'Callback Handled Successfully']);
    }
}