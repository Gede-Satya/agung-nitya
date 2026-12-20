<?php

// Ensure writable /tmp directories exist on Vercel's read-only serverless filesystem
$writableDirs = [
    '/tmp/bootstrap/cache',
    '/tmp/storage/app/private',
    '/tmp/storage/app/public',
    '/tmp/storage/framework/cache/data',
    '/tmp/storage/framework/sessions',
    '/tmp/storage/framework/testing',
    '/tmp/storage/framework/views',
    '/tmp/storage/logs',
    '/tmp/uploads',
];

foreach ($writableDirs as $dir) {
    if (! is_dir($dir)) {
        @mkdir($dir, 0775, true);
    }
}

// Serve runtime-uploaded media stored in /tmp/uploads
$requestPath = (string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
if (str_starts_with($requestPath, '/uploads/')) {
    $uploadsRoot = realpath('/tmp/uploads');
    $relative = ltrim(rawurldecode(substr($requestPath, strlen('/uploads/'))), '/');
    $candidate = $uploadsRoot ? realpath($uploadsRoot.DIRECTORY_SEPARATOR.$relative) : false;

    if ($uploadsRoot && $candidate && str_starts_with($candidate, $uploadsRoot.DIRECTORY_SEPARATOR) && is_file($candidate)) {
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($candidate) ?: 'application/octet-stream';
        header('Content-Type: '.$mime);
        header('Cache-Control: public, max-age=3600');
        header('Content-Length: '.filesize($candidate));
        readfile($candidate);
        exit;
    }

    http_response_code(404);
    echo 'Not Found';
    exit;
}

// Default APP_STORAGE_PATH to /tmp/storage
if (! getenv('APP_STORAGE_PATH')) {
    putenv('APP_STORAGE_PATH=/tmp/storage');
    $_ENV['APP_STORAGE_PATH'] = '/tmp/storage';
    $_SERVER['APP_STORAGE_PATH'] = '/tmp/storage';
}

// Ensure SQLite database is initialized from pre-seeded snapshot in /tmp
$dbConnection = getenv('DB_CONNECTION') ?: ($_ENV['DB_CONNECTION'] ?? 'sqlite');
if ($dbConnection === 'sqlite') {
    $dbFile = getenv('DB_DATABASE') ?: ($_ENV['DB_DATABASE'] ?? '/tmp/database.sqlite');
    $seedFile = __DIR__.'/../database/seed.sqlite';
    if (! is_file($dbFile) && is_file($seedFile)) {
        $dbDir = dirname($dbFile);
        if (! is_dir($dbDir)) {
            @mkdir($dbDir, 0775, true);
        }
        @copy($seedFile, $dbFile);
        @chmod($dbFile, 0664);
    }
}

// Fallback APP_KEY for Preview deployments when APP_KEY is only set on Production
$appKey = getenv('APP_KEY') ?: ($_ENV['APP_KEY'] ?? ($_SERVER['APP_KEY'] ?? ''));
if ($appKey === '') {
    $seed = getenv('VERCEL_URL') ?: ($_SERVER['HTTP_HOST'] ?? 'agung-nitya-preview');
    $fallbackKey = 'base64:'.base64_encode(hash('sha256', 'agung-nitya:'.$seed, true));
    putenv('APP_KEY='.$fallbackKey);
    $_ENV['APP_KEY'] = $fallbackKey;
    $_SERVER['APP_KEY'] = $fallbackKey;
}

require __DIR__.'/../public/index.php';
