<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use Illuminate\Support\Facades\Hash;

$user = User::where('email', 'admin@example.com')->first();
if ($user) {
    $user->password = Hash::make('password');
    $user->username = 'admin';
    $user->save();
    echo "Admin user updated.\n";
} else {
    echo "Admin user not found.\n";
}
