<?php

namespace App\Support;

use Carbon\CarbonImmutable;

/** How many new things there were on each day, and in the same number of days before that */
class DailyCounts
{
    /** Days start at midnight in Cambodia, not at midnight UTC */
    private const TIMEZONE = 'Asia/Phnom_Penh';

    /**
     * `$sources` is ['jobs' => [fn () => a new query, 'created_at']].
     * Returns ['totals' => [...], 'series' => [one row for each day]].
     */
    public static function of(array $sources, int $days): array
    {
        $firstDay = CarbonImmutable::now(self::TIMEZONE)->startOfDay()->subDays($days - 1);
        $totals = [];
        $perDay = [];
        foreach ($sources as $key => [$query, $column]) {
            $perDay[$key] = $query()->where($column, '>=', $firstDay->utc())
                ->pluck($column)
                ->countBy(fn ($date) => CarbonImmutable::parse($date, 'UTC')->setTimezone(self::TIMEZONE)->toDateString());
            $totals[$key] = [
                'total' => $query()->count(),
                'new' => $perDay[$key]->sum(),
                'before' => $query()->where($column, '>=', $firstDay->subDays($days)->utc())
                    ->where($column, '<', $firstDay->utc())
                    ->count(),
            ];
        }

        $series = [];
        for ($i = 0; $i < $days; $i++) {
            $date = $firstDay->addDays($i)->toDateString();
            $series[] = ['date' => $date] + array_map(fn ($counts) => $counts[$date] ?? 0, $perDay);
        }

        return ['totals' => $totals, 'series' => $series];
    }
}
