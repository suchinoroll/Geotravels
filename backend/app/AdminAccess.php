<?php

namespace App;

use Illuminate\Support\Facades\DB;

final class AdminAccess
{
    // The single owner comes from private configuration, never from a browser request.
    public static function owner(): string
    {
        $emails = array_values(config('services.admin.emails', []));
        return count($emails) === 1 ? $emails[0] : '';
    }

    public static function isOwner(string $email): bool
    {
        return self::owner() !== '' && mb_strtolower($email) === self::owner();
    }

    private static function section(): string
    {
        // A new owner starts with no grants from a previous owner.
        return 'admin_access_'.substr(hash('sha256', self::owner()), 0, 40);
    }

    public static function guests(): array
    {
        $json = DB::table('gt_site_content')->where('section', self::section())->value('payload');
        $emails = json_decode($json ?? '[]', true);
        return is_array($emails) && array_is_list($emails) ? array_values(array_filter($emails, 'is_string')) : [];
    }

    public static function allowed(string $email): bool
    {
        return self::isOwner($email) || (self::owner() !== '' && in_array(mb_strtolower($email), self::guests(), true));
    }

    public static function change(string $email, bool $grant): array
    {
        abort_if(self::isOwner($email), 422);
        return DB::transaction(function () use ($email, $grant) {
            $section = self::section();
            DB::table('gt_site_content')->insertOrIgnore(['section'=>$section,'payload'=>'[]','revision'=>0]);
            $query = DB::table('gt_site_content')->where('section',$section);
            $row = $query->lockForUpdate()->first();
            $emails = json_decode($row->payload, true, 512, JSON_THROW_ON_ERROR);
            abort_unless(is_array($emails) && array_is_list($emails), 409);
            $emails = array_values(array_diff($emails, [$email]));
            if ($grant) $emails[] = $email;
            sort($emails);
            $query->update(['payload'=>json_encode($emails, JSON_THROW_ON_ERROR), 'revision'=>$row->revision + 1]);
            return $emails;
        });
    }
}
