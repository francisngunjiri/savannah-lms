<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use AfricasTalking\SDK\AfricasTalking;
use Illuminate\Support\Facades\Log;

class AbsenteeismNotification extends Notification
{
    use Queueable;

    protected $studentName;
    protected $className;
    protected $date;

    /**
     * Create a new notification instance, including the necessary context.
     */
    public function __construct(string $studentName, string $className, string $date)
    {
        // Ensures the notification is pushed to the queue for asynchronous sending.
        $this->afterCommit();

        $this->studentName = $studentName;
        $this->className = $className;
        $this->date = $date;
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
        // Use the Guardian model's phone number, as defined in app/Models/Guardian.php
        if (!$notifiable->phone_number) {
            Log::warning("Absenteeism notification failed: Guardian {$notifiable->id} has no phone number defined.");
            return []; 
        }

        // Format the message with dynamic data
        $message = sprintf(
            "ATTENTION: Your child, %s (Class %s), was marked absent on %s. Please contact the school immediately if this is incorrect. Ref: Savannah LMS.",
            $this->studentName,
            $this->className,
            $this->date
        );

        // Return the payload for the AfricasTalking wrapper
        return [
            'to'      => $notifiable->phone_number,
            'message' => $message,
            // 'from' is automatically pulled from the .env file
        ];
    }
}