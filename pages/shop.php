<?php
// Preserve old shop bookmarks while using the current catalog and release timer.
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Location: /pages/collection.php', true, 302);
exit;
