<?php
declare(strict_types=1);
$path = trim((string)parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH), '/');
$catalog = json_decode(file_get_contents(__DIR__.'/data/public-tools.json'), true, 512, JSON_THROW_ON_ERROR);
if (!preg_match('~^(pakistan|writing)/([a-z-]+)$~D', $path, $m) || !isset($catalog[$m[1]][$m[2]])) {
    http_response_code(404);
    exit('Tool not found');
}
[$title, $description] = $catalog[$m[1]][$m[2]];
$template = file_get_contents(__DIR__.'/'.$m[1].'.html');
$esc = static fn($s) => htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$url = 'https://connect.vweb.dev/'.$path;
$image = 'https://connect.vweb.dev/assets/connect-visuals/'.($m[1]==='writing'?'ai':'daily').'.webp';
$schema = ['@context'=>'https://schema.org','@type'=>'WebApplication','name'=>$title,'description'=>$description,'url'=>$url,'image'=>$image,'applicationCategory'=>'UtilitiesApplication','operatingSystem'=>'Any'];
$head = '<title>'.$esc($title).' | VWEB.DEV Connect</title><meta name="description" content="'.$esc($description).'"><link rel="canonical" href="'.$url.'">';
foreach (['og:title'=>$title,'og:description'=>$description,'og:url'=>$url,'og:type'=>'website','og:image'=>$image] as $name=>$content) {
    $head .= '<meta property="'.$name.'" content="'.$esc($content).'">';
}
$head .= '<meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">'.json_encode($schema, JSON_HEX_TAG|JSON_UNESCAPED_SLASHES).'</script>';
$template = preg_replace('~<title>.*?</title>|<meta name="description"[^>]+>|<!-- share:start -->.*?<!-- share:end -->~s', '', $template);
$template = preg_replace('~<h1>.*?</h1>~s', '<h1>'.$esc($title).'</h1>', $template, 1);
$template = preg_replace('~<p>.*?</p>~s', '<p>'.$esc($description).'</p>', $template, 1);
header('Content-Type: text/html; charset=utf-8');
echo str_replace('</head>', $head.'</head>', $template);
