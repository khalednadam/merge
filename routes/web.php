<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => view('game', ['date' => today()->toDateString()]));
