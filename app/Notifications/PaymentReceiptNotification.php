<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use AfricasTalking\SDK\AfricasTalking;
use Illuminate\Support\Facades\Log;

class PaymentReceiptNotification extends Notification
{
    use Queueable;

    protected $amount;
    protected $receiptNo;
    protected $studentName;

    /**
     * Create a new notification instance.
     */
    public function __construct(float $amount, string $receiptNo, string $studentName)
    {
        // Queuing is enabled by afterCommit() which waits for DB transactions to complete.
        $this->afterCommit();

        $this->amount = $amount;
        $this->receiptNo = $receiptNo;
        $this->studentName = $studentName;
    }

    /**
     * Get the notification's delivery channels.
     * @param  mixed  $notifiable
     * @return array
     */
    public function via($notifiable)
    {
        return ['africastalking'];
    }

    /**
     * Get the Africa's Talking representation of the notification.
     *
     * @param  mixed  $notifiable (The Guardian model instance)
     * @return array
     */
    public function toAfricasTalking($notifiable)
    {
        if (!$notifiable->phone_number) {
            Log::warning("Payment receipt failed: Guardian {$notifiable->id} has no phone number defined.");
            return []; 
        }

        // Format the confirmation message
        $message = sprintf(
            "CONFIRMED: KES %.2f received for %s. Receipt: %s. Your outstanding balance has been updated. Ref: Savannah LMS.",
            $this->amount,
            $this->studentName,
            $this->receiptNo
        );

        // Return the payload for the AfricasTalking wrapper
        return [
            'to'      => $notifiable->phone_number,
            'message' => $message,
        ];
    }
}