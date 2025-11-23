<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use App\Models\User; // Ensure this is imported if using Laravel 9+

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Check if the user already exists to prevent duplication
        if (User::where('email', 'admin@email.com')->exists()) {
            echo "Admin user already exists. Skipping.\n";
            return;
        }
        
        // 2. Create the admin user. Hash::make() handles the secure hashing.
        User::create([
            'name' => 'Admin',
            'email' => 'admin@email.com',
            'password' => Hash::make('password'),
            'role' => 'admin', // Assign the role
            'email_verified_at' => now(), // Assume verified for admin
        ]);

        echo "Admin user created successfully (Email: admin@email.com, Password: password).\n";
    }
}