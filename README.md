# LigaTanaw Setup

PHP API + MySQL, with an Expo app for web and phone.

## 1. Clone

    cd C:\xampp\htdocs
    git clone https://github.com/ShannaiaKethDablio/ligatanaw-app.git

Open the XAMPP Control Panel and click **Start** for Apache and MySQL.

## 2. Database
1. Open http://localhost/phpmyadmin
2. Create a database named `it304_ligatanaw`.
3. Select it, open the **Import** tab, choose `database.sql` and click **Import**.
   - Warning: this script deletes and recreates the app's tables.

## 3. Config
Copy `api/config.local.example.php` to `api/config.local.php`, then edit it:

    <?php
    return [
        'db_host' => '127.0.0.1',
        'db_name' => 'it304_ligatanaw',
        'db_user' => 'root',
        'db_pass' => '',   // XAMPP default is empty
    ];

Test it: http://localhost/ligatanaw-app/api/health.php

## 4. IP Address
Run `ipconfig` in Command Prompt and copy your Wi-Fi **IPv4 Address**.

1. Create or edit `frontend/.env`:

       EXPO_PUBLIC_API_URL=http://YOUR-IP/ligatanaw-app/api

2. `api/_db.php`: find `192\.168\.100\.6` and replace it with your IP. Keep the `\` before each dot.

## 5. Run
In a terminal:

    cd C:\xampp\htdocs\ligatanaw-app\frontend
    npm install
    npx expo start -c

- **Web:** press `w`, or open http://localhost:8081
- **Phone:** connect to the same Wi-Fi as the PC and scan the QR code with Expo Go (on iPhone, use the Camera app)