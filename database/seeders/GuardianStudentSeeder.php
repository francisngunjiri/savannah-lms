<?php

namespace Database\Seeders;

use App\Models\Guardian;
use App\Models\Student;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class GuardianStudentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Ensure you have a User entry if the Guardians table links to users
        // If not, comment out the user_id or handle it according to your auth setup.
        
        // 1. Create a Guardian with a known valid phone number for testing SMS
        $guardian1 = Guardian::create([
            'first_name' => 'Jane',
            'last_name' => 'Doe',
            'phone_number' => '+254113473173', // REPLACE with your actual test phone number (must be verified with Africa's Talking)
            'outstanding_balance' => 15500.00,
            // 'user_id' => 1, // Uncomment if you have a User model setup
        ]);

        // 2. Create the student linked to that guardian
        Student::create([
            'guardian_id' => $guardian1->id,
            'first_name' => 'Ethan',
            'last_name' => 'Doe',
            'admission_number' => 'SAV/001/25',
            'class_id' => null,  // Will be linked to class via ClassModel relationship
            'current_fee_balance' => 15500.00,
        ]);
        
        // 3. Create a Guardian with no balance (for checking reminder exclusion)
        $guardian2 = Guardian::create([
            'first_name' => 'Mark',
            'last_name' => 'Smith',
            'phone_number' => '+254799448006',
            'outstanding_balance' => 0.00,
            // 'user_id' => 2,
        ]);

        Student::create([
            'guardian_id' => $guardian2->id,
            'first_name' => 'Sarah',
            'last_name' => 'Smith',
            'admission_number' => 'SAV/002/25',
            'class_id' => null,  // Will be linked to class via ClassModel relationship
            'current_fee_balance' => 0.00,
        ]);
        
        // Log confirmation
        echo "Successfully seeded 2 Guardians and 2 Students.\n";
    }
}