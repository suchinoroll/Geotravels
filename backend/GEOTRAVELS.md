# GeoTravels release

## Shared ProService setup

Use the original MariaDB database. Keep turs, hotels, reservation, gt_translations,
gt_vehicles, gt_site_content, gt_admin_accounts and gt_contact_requests. Back up
the database and /images before switching traffic. Do not migrate, seed or reset
the shared database. Test with a separate staging copy first.

1. Install the backend outside the public document root with PHP 8.3 or later.
   Copy the private backend/.env.production as .env there. Keep the application
   key. Use LEGACY_SHARED_DATABASE=true and start with LEGACY_WRITES=false.
   No extra admin origin or token is needed in this mode.
2. Install locked dependencies using composer install --no-dev --optimize-autoloader
   and composer check-platform-reqs --no-dev. Make storage and bootstrap/cache
   writable. Run php artisan config:clear and php artisan geotravels:check.
3. Extract the frontend archive alongside public/index.php. Both HTTPS hosts
   must point to this public directory, preserving the original Host header.
   Restore the existing images tree including images/galery and images/hotels.
   PHP needs write access to images/hotels for uploads. Set PHP upload and POST
   limits to accommodate the uploaded images. Keep old standalone PHP scripts
   outside this root so requests reach Laravel, including actions ending in .php.
4. Confirm Google login on admin.geotravels.ge with the configured callback
   /auth/google/callback. Verify ADMIN_EMAILS. Signed-out requests to the
   admin GET endpoints must be denied. Keep the public and admin cookies separate.
5. Verify public POST /api/items, /api/Hotels and /api/Galery. The compatibility
   handlers preserve the existing JSON format and read the original data, with
   all hotels, active tours and optional translations. Gallery is read-only.
   GET /api/cars reads gt_vehicles. POST /api/contact saves only to gt_contact_requests. Verify the protected GET /api/inbox from the admin წერილები tab. No email is sent.
6. Verify admin GET /api/Posts, /api/Hotels and /api/bookings. Test edits on
   staging first. LEGACY_WRITES=true allows authenticated editors to modify
   original tours and hotels and archive reservations. Run php artisan config:clear
   after each configuration change. The separate authenticated car editor writes
   gt_vehicles directly and uses revisions. It is independent of LEGACY_WRITES.
   Confirm public results after edits before enabling production catalogue writes.

## Development

The preview reads the existing hosted public catalogue (six hotels). Admin,
cars, and contact require Laravel. The old hosted site does not yet serve
the new Laravel actions. Never expose database credentials to React.

## Owner access and launch checks

- Keep exactly one verified Google address in ADMIN_EMAILS in the private .env.
  Multiple configured owners disable sign-in. The owner cannot be removed in the UI.
- Run php artisan geotravels:check. For an owner-only launch the additional admin
  count must be zero. The private access list uses an owner-specific record in
  gt_site_content. No new database schema or imported logins are required.
- Confirm the sign-in callback in Google Cloud matches the production URL
  https://admin.geotravels.ge/auth/google/callback. Check one successful owner
  login, one rejected account, and logout before announcing availability.
- Only the owner can open წვდომის მართვა. Additional accounts receive admin
  privileges except access management. Removal denies subsequent private requests.
- Ensure the old admin application and PHP action files cannot be reached directly
  through either domain. The access list only governs the new Laravel app.
- Restore the previous document roots if a launch check fails. Keep backups private.
