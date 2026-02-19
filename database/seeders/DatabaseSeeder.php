<?php

namespace Database\Seeders;

use App\Models\Holiday;
use App\Models\Team;
use App\Models\User;
use App\Models\Vacation;
use Illuminate\Database\Seeder;
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $password = 'password';

        $admin = User::create([
            'name' => 'Рома Пегушев',
            'email' => 'roma@plan.test',
            'password' => $password,
            'email_verified_at' => now(),
        ]);

        $team1 = Team::create(['name' => 'Отдел разработки']);
        $team1->members()->attach($admin->id, ['role' => 'admin']);
        $admin->update(['current_team_id' => $team1->id]);

        $employees = [
            ['name' => 'Алексей Смирнов',     'email' => 'smirnov@plan.test'],
            ['name' => 'Екатерина Иванова',    'email' => 'ivanova@plan.test'],
            ['name' => 'Дмитрий Кузнецов',     'email' => 'kuznetsov@plan.test'],
            ['name' => 'Мария Попова',         'email' => 'popova@plan.test'],
            ['name' => 'Андрей Соколов',       'email' => 'sokolov@plan.test'],
            ['name' => 'Ольга Лебедева',       'email' => 'lebedeva@plan.test'],
            ['name' => 'Сергей Козлов',        'email' => 'kozlov@plan.test'],
            ['name' => 'Анна Новикова',        'email' => 'novikova@plan.test'],
            ['name' => 'Максим Морозов',       'email' => 'morozov@plan.test'],
            ['name' => 'Наталья Петрова',      'email' => 'petrova@plan.test'],
        ];

        $users = [$admin];
        foreach ($employees as $data) {
            $user = User::create([
                ...$data,
                'password' => $password,
                'email_verified_at' => now(),
                'current_team_id' => $team1->id,
            ]);
            $team1->members()->attach($user->id, ['role' => 'employee']);
            $users[] = $user;
        }

        $team1->members()->updateExistingPivot($users[10]->id, ['role' => 'admin']);

        $vacations = [
            ['user' => 1, 'type' => 'vacation', 'start' => '2026-03-02', 'end' => '2026-03-13', 'note' => 'Горы'],
            ['user' => 2, 'type' => 'vacation', 'start' => '2026-02-23', 'end' => '2026-03-01', 'note' => 'Семейный отдых'],
            ['user' => 3, 'type' => 'dayoff',   'start' => '2026-03-16', 'end' => '2026-03-20', 'note' => null],
            ['user' => 4, 'type' => 'vacation', 'start' => '2026-02-18', 'end' => '2026-02-22', 'note' => 'Свадьба сестры'],
            ['user' => 5, 'type' => 'vacation', 'start' => '2026-04-01', 'end' => '2026-04-14', 'note' => 'Турция'],
            ['user' => 6, 'type' => 'sick',     'start' => '2026-03-09', 'end' => '2026-03-13', 'note' => null],
            ['user' => 7, 'type' => 'vacation', 'start' => '2026-02-25', 'end' => '2026-03-06', 'note' => 'Сочи'],
            ['user' => 8, 'type' => 'dayoff',   'start' => '2026-03-23', 'end' => '2026-03-27', 'note' => 'Переезд'],
            ['user' => 9, 'type' => 'vacation', 'start' => '2026-04-06', 'end' => '2026-04-17', 'note' => 'Отпуск с семьёй'],
            ['user' => 10, 'type' => 'vacation', 'start' => '2026-03-30', 'end' => '2026-04-03', 'note' => null],
        ];

        foreach ($vacations as $v) {
            Vacation::create([
                'team_id' => $team1->id,
                'user_id' => $users[$v['user']]->id,
                'type' => $v['type'],
                'start_date' => $v['start'],
                'end_date' => $v['end'],
                'note' => $v['note'],
            ]);
        }

        $holidays = [
            ['date' => '2026-01-01', 'name' => 'Новый год', 'type' => 'holiday'],
            ['date' => '2026-01-02', 'name' => 'Новогодние каникулы', 'type' => 'holiday'],
            ['date' => '2026-01-03', 'name' => 'Новогодние каникулы', 'type' => 'holiday'],
            ['date' => '2026-01-04', 'name' => 'Новогодние каникулы', 'type' => 'holiday'],
            ['date' => '2026-01-05', 'name' => 'Новогодние каникулы', 'type' => 'holiday'],
            ['date' => '2026-01-06', 'name' => 'Новогодние каникулы', 'type' => 'holiday'],
            ['date' => '2026-01-07', 'name' => 'Рождество', 'type' => 'holiday'],
            ['date' => '2026-01-08', 'name' => 'Новогодние каникулы', 'type' => 'holiday'],
            ['date' => '2026-02-23', 'name' => 'День защитника Отечества', 'type' => 'holiday'],
            ['date' => '2026-03-08', 'name' => 'Международный женский день', 'type' => 'holiday'],
            ['date' => '2026-03-07', 'name' => 'Сокращённый день', 'type' => 'short'],
            ['date' => '2026-05-01', 'name' => 'Праздник Весны и Труда', 'type' => 'holiday'],
            ['date' => '2026-05-09', 'name' => 'День Победы', 'type' => 'holiday'],
            ['date' => '2026-06-12', 'name' => 'День России', 'type' => 'holiday'],
            ['date' => '2026-11-04', 'name' => 'День народного единства', 'type' => 'holiday'],
        ];

        foreach ($holidays as $h) {
            Holiday::create([...$h, 'team_id' => $team1->id]);
        }

        $team2 = Team::create(['name' => 'Отдел дизайна']);
        $team2->members()->attach($admin->id, ['role' => 'admin']);
        $team2->members()->attach($users[1]->id, ['role' => 'employee']);
        $team2->members()->attach($users[2]->id, ['role' => 'employee']);
    }
}
