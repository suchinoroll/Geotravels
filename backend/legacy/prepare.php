<?php
// Run against a staging copy of the existing public API directory, outside the web root.
if (PHP_SAPI !== 'cli' || empty($argv[1])) exit(1);
$dir = realpath($argv[1]);
if (!$dir || !is_file("$dir/classes/database.php") || !is_file("$dir/index.php")) exit(1);
$db = file_get_contents("$dir/classes/database.php");
$index = file_get_contents("$dir/index.php");
function replaceOnce($source, $old, $new) {
    if (substr_count($source, $old) !== 1) throw new RuntimeException('Unexpected legacy source or already patched');
    return str_replace($old, $new, $source);
}
$db = replaceOnce($db, 'class Database', "require_once __DIR__.'/CatalogueLanguages.php';\nclass Database");
$db = replaceOnce($db, 'public function GetHotels()', "use CatalogueLanguages;\n    public function GetHotels()");
$index = replaceOnce($index, '$arr = $database->GetHotels();',
    '$arr = $database->translatedRows("hotels", $database->GetHotels());');
$index = replaceOnce($index, '$res = $database->GetPosts();',
    '$res = $database->translatedRows("tours", $database->GetPosts());');
token_get_all($db, TOKEN_PARSE);
token_get_all($index, TOKEN_PARSE);
if (file_exists("$dir/classes/CatalogueLanguages.php")) exit(1);
if (!copy(__DIR__.'/CatalogueLanguages.php', "$dir/classes/CatalogueLanguages.php")
    || !file_put_contents("$dir/classes/database.php", $db)
    || !file_put_contents("$dir/index.php", $index)) exit(1);
echo "Updated staging copy.\n";
