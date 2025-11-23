<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable; // Crucial for the SMS feature

class Guardian extends Model // CHANGED from 'Parent' to 'Guardian'
{
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     * This list must include all fields used in the BursarController.
     * * @var array<int, string>
     */
    protected $fillable = [
        'user_id',
        'first_name',
        'last_name',
        'email',
        'phone_number',
        'outstanding_balance', // Used for fee reminders
    ];
    
    /**
     * The attributes that should be cast to native types.
     *
     * @var array
     */
    protected $casts = [
        'outstanding_balance' => 'float',
    ];

    /**
     * Defines the relationship between a Guardian and their Students.
     */
    public function students()
    {
        // A Guardian can have many Students
        return $this->hasMany(Student::class);
    }

    /**
     * Get all payment transactions for this guardian.
     */
    public function paymentTransactions()
    {
        return $this->hasMany(PaymentTransaction::class);
    }
    
    /**
     * Route notifications for the Africa's Talking channel.
     * This method is called by Laravel's Notification system to get the recipient's phone number.
     * @return string|null
     */
    public function routeNotificationForAfricasTalking()
    {
        // We use the phone_number column defined in the model.
        return $this->phone_number;
    }
}