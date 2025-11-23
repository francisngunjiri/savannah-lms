<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\Log;

/**
 * CORE-002: Sync Notification
 * Notifies the mobile app that offline data is ready to sync
 */
class SyncNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public $syncQueueId;
    public $entityType;
    public $action;

    /**
     * Create a new notification instance.
     */
    public function __construct($syncQueueId, $entityType, $action)
    {
        $this->syncQueueId = $syncQueueId;
        $this->entityType = $entityType;
        $this->action = $action;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'sync_queue_id' => $this->syncQueueId,
            'entity_type' => $this->entityType,
            'action' => $this->action,
            'message' => "Offline changes ready to sync: {$this->entityType} ({$this->action})",
            'timestamp' => now(),
        ];
    }
}
