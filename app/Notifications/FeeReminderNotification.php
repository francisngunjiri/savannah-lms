<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use AfricasTalking\SDK\AfricasTalking; // We use the SDK class for type hinting, though Laravel's IoC container handles injection
use Illuminate\Support\Facades\Log;

class FeeReminderNotification extends Notification
{
    use Queueable;

    protected $studentName;
    protected $balanceDue;

    /**
     * Create a new notification instance.
     * The constructor accepts the dynamic data needed for the message.
     */
    public function __construct(string $studentName, float $balanceDue)
    {
        // Use the Queueable trait for Module C requirement (Logic --> Async Job --> Queue)
        $this->afterCommit();

        $this->studentName = $studentName;
        $this->balanceDue = $balanceDue;
    }

    /**
     * Get the notification's delivery channels.
     * We specify the 'africastalking' channel, which the wrapper makes available.
     * * @param  mixed  $notifiable
     * @return array
     */
    public function via($notifiable)
    {
        // This tells Laravel to use the AfricasTalking channel
        return ['africastalking'];
    }

    /**
     * Get the Africa's Talking representation of the notification.
     * This method is crucial for customizing the SMS content.
     *
     * @param  mixed  $notifiable (The Parent model instance)
     * @return array
     */
    public function toAfricasTalking($notifiable)
    {
        // Check if the notifiable (Parent model) has a phone number defined
        if (!$notifiable->phone_number) {
            Log::warning("Fee Reminder failed: Parent {$notifiable->id} has no phone number defined.");
            // If no number, return an empty array or throw an exception to prevent sending
            return []; 
        }

        // Format the message with dynamic data
        $message = sprintf(
            "Dear Parent, this is a reminder that the outstanding fee balance for %s is KES %.2f. Kindly make a payment via M-Pesa. Ref: Savannah LMS.",
            $this->studentName,
            $this->balanceDue
        );

        // Return an array that the AfricasTalking wrapper understands
        return [
            'to'      => $notifiable->phone_number,
            'message' => $message,
            // You can optionally override the sender ID here if needed
            // 'from'    => env('AFRICASTALKING_SMS_FROM'), 
        ];
    }
}