<?php

namespace Tests\Feature;

use Illuminate\Support\Carbon;
use Tests\TestCase;

class DailyPuzzleTest extends TestCase
{
    public function test_the_page_carries_the_current_date_and_changes_at_midnight(): void
    {
        $this->withoutVite();

        Carbon::setTestNow('2026-12-31 23:59:59');
        $this->get('/')->assertOk()->assertSee('data-date="2026-12-31"', false);

        Carbon::setTestNow('2027-01-01 00:00:00');
        $this->get('/')->assertOk()->assertSee('data-date="2027-01-01"', false);
    }

    public function test_the_page_describes_itself_to_search_engines(): void
    {
        $this->withoutVite();

        $this->get('/?utm_source=news')
            ->assertOk()
            ->assertSee('<title>Merge</title>', false)
            ->assertSee('<meta name="description" content="A new number-merging puzzle every day, at a surprise level.">', false)
            ->assertSee('<link rel="canonical" href="'.url('/').'">', false);
    }
}
