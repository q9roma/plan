<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('teams', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->timestamps();
        });

        Schema::create('team_user', function (Blueprint $table) {
            $table->foreignId('team_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('role', 20)->default('employee');
            $table->timestamps();

            $table->primary(['team_id', 'user_id']);
        });

        Schema::create('team_invites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('team_id')->constrained()->cascadeOnDelete();
            $table->string('token', 64)->unique();
            $table->string('email')->nullable();
            $table->string('role', 20)->default('employee');
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();

            $table->index('email');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('current_team_id')->nullable()->after('role')->constrained('teams')->nullOnDelete();
        });

        Schema::table('vacations', function (Blueprint $table) {
            $table->foreignId('team_id')->nullable()->after('id')->constrained()->cascadeOnDelete();
        });

        Schema::table('holidays', function (Blueprint $table) {
            $table->foreignId('team_id')->nullable()->after('id')->constrained()->cascadeOnDelete();
        });

        Schema::table('app_notifications', function (Blueprint $table) {
            $table->foreignId('team_id')->nullable()->after('id')->constrained()->cascadeOnDelete();
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('role');
        });

        Schema::table('vacations', function (Blueprint $table) {
            $table->string('type', 30)->default('vacation')->change();
        });
    }

    public function down(): void
    {
        Schema::table('app_notifications', function (Blueprint $table) {
            $table->dropConstrainedForeignId('team_id');
        });

        Schema::table('holidays', function (Blueprint $table) {
            $table->dropConstrainedForeignId('team_id');
        });

        Schema::table('vacations', function (Blueprint $table) {
            $table->dropConstrainedForeignId('team_id');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('current_team_id');
            $table->string('role', 20)->default('employee')->after('password');
        });

        Schema::dropIfExists('team_invites');
        Schema::dropIfExists('team_user');
        Schema::dropIfExists('teams');
    }
};
