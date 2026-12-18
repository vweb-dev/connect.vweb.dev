<?php
declare(strict_types=1);
$paths=['/', '/tools','/qr','/convert','/ai','/academy','/apps','/pc','/network','/daily','/studios','/play','/community','/offers','/studio.html','/setup.html','/writing.html','/pakistan.html','/project.html'];
$read = static fn($name) => json_decode(file_get_contents(__DIR__.'/data/'.$name.'.json'),true,512,JSON_THROW_ON_ERROR);
foreach ($read('tool-routes')['tools'] as $entry) $paths[]=$entry['path'];
foreach ($read('connect-hub')['courses'] as $course) $paths[]='/academy/course/'.rawurlencode($course['id']);
foreach ($read('public-tools') as $area=>$entries) foreach (array_keys($entries) as $id) $paths[]='/'.$area.'/'.$id;
header('Content-Type: application/xml; charset=UTF-8');
header('Cache-Control: public, max-age=600');
echo '<?xml version="1.0" encoding="UTF-8"?>',PHP_EOL,'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',PHP_EOL;
foreach (array_unique($paths) as $path) {
    echo '  <url><loc>https://connect.vweb.dev',htmlspecialchars($path,ENT_XML1,'UTF-8'),'</loc></url>',PHP_EOL;
}
echo '</urlset>',PHP_EOL;
