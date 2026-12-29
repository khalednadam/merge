<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Merge</title>
    <meta name="description" content="A new number-merging puzzle every day, at a surprise level.">
    <link rel="canonical" href="{{ url()->current() }}">
    <meta name="theme-color" content="#0a1022">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="https://use.typekit.net/aly6dyc.css">
    @fonts
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
</head>
<body>
    <div id="app" data-date="{{ $date }}"></div>
    <noscript>This game needs JavaScript.</noscript>
</body>
</html>
