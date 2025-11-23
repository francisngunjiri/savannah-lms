<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;

/**
 * QuizGeneratedNotification
 * Notifies teachers when a quiz has been successfully generated via AI
 */
class QuizGeneratedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public $quizTitle;
    public $className;
    public $questionCount;

    /**
     * Create a new notification instance.
     */
    public function __construct($quizTitle, $className, $questionCount)
    {
        $this->quizTitle = $quizTitle;
        $this->className = $className;
        $this->questionCount = $questionCount;
    }

    /**
     * Get the notification's delivery channels.
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        return [
            'quiz_title' => $this->quizTitle,
            'class_name' => $this->className,
            'question_count' => $this->questionCount,
            'message' => "Quiz '{$this->quizTitle}' has been generated with {$this->questionCount} questions for {$this->className}",
            'type' => 'quiz_generated',
            'timestamp' => now(),
        ];
    }
}
