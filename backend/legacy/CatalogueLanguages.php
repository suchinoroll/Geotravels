<?php
// Mix into the existing Database class. Only translated text is public.
trait CatalogueLanguages
{
    public function translatedRows(string $resource, ?array $rows): array
    {
        $rows = $rows ?? [];
        $request = json_decode(file_get_contents('php://input'), true);
        if (!$rows || ($request['translations'] ?? false) !== true) {
            return $rows;
        }
        $ids = implode(',', array_map('intval', array_column($rows, 'id')));
        if ($ids === '') return $rows;
        $query = $this->connection->prepare(
            "SELECT item_id, locale, payload FROM gt_translations WHERE resource=? AND item_id IN ($ids)"
        );
        $query->bind_param('s', $resource);
        $query->execute();
        $result = $query->get_result();
        $translations = [];
        while ($entry = $result->fetch_assoc()) {
            $locale = $entry['locale'] === 'ge' ? 'ka' : $entry['locale'];
            if (!in_array($locale, ['ka','ru','ar','en'], true)) continue;
            $copy = json_decode($entry['payload'], true);
            foreach (['title','description','location'] as $key) {
                if (is_string($copy[$key] ?? null) && trim($copy[$key]) !== '') {
                    $translations[$entry['item_id']][$locale][$key] = $copy[$key];
                }
            }
        }
        $query->close();
        foreach ($rows as &$row) {
            $row['translations'] = $translations[$row['id']] ?? (object) [];
        }
        return $rows;
    }
}
