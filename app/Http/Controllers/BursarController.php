<?php

namespace App\Http\Controllers;

use App\Models\Guardian;
use App\Notifications\FeeReminderNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Log;

class BursarController extends Controller
{
    /**
     * FIN-001: Sends fee reminders to a list of parents.
     * This will be run asynchronously via a Queue (Module C & NFRs).
     */
    public function sendFeeReminders(Request $request)
    {
        // 1. Get parents who have an outstanding balance (simplified query)
        // NOTE: The outstanding_balance column is assumed to exist on the Guardian model.
        $parentsToNotify = Guardian::where('outstanding_balance', '>', 1000)
            ->whereNotNull('phone_number')
            ->get();
        
        $count = 0;

        foreach ($parentsToNotify as $parent) {
            // 2. Find the child's name and balance (Simplified: you will replace this with a proper join/relationship)
            $childName = "Child {$parent->id}"; 
            $balance = $parent->outstanding_balance; 

            // 3. Dispatch the notification (this uses the Laravel Queue system automatically)
            try {
                // The parent's model instance is the 'notifiable' entity.
                $parent->notify(new FeeReminderNotification($childName, $balance));
                $count++;
            } catch (\Exception $e) {
                // Log any failure to queue the job
                Log::error("Failed to queue notification for Parent ID {$parent->id}: " . $e->getMessage());
            }
        }

        return response()->json([
            'status' => 'success',
            'message' => "Queued {$count} fee reminders for processing. Check your queue monitor for status."
        ]);
    }

    // You would also have methods here for reconcilePayments and handling M-Pesa callbacks
}