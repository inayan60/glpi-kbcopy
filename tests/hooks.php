<?php
require dirname(__DIR__) . '/kbcopy/setup.php';
require dirname(__DIR__) . '/kbcopy/hook.php';
define('GLPI_VERSION', '12.0.0');
$count = 0;
foreach (['/front/knowbaseitem.php', '/front/knowbaseitem.form.php?item=1', '/lab/front/knowbaseitem.php'] as $path) {
    $_SERVER['REQUEST_URI'] = $path;
    $PLUGIN_HOOKS = [];
    plugin_init_kbcopy();
    if ($PLUGIN_HOOKS['add_javascript']['kbcopy'] !== 'js/kbcopy.js'
        || $PLUGIN_HOOKS['add_css']['kbcopy'] !== 'css/kbcopy.css') throw new RuntimeException('Missing assets.');
    $count++;
}
foreach (['/front/ticket.php', '/front/knowbaseitem.php/extra', '/front/knowbaseitem.php.evil', ''] as $path) {
    $_SERVER['REQUEST_URI'] = $path;
    $PLUGIN_HOOKS = [];
    plugin_init_kbcopy();
    if (isset($PLUGIN_HOOKS['add_javascript'])) throw new RuntimeException('Assets escaped route scope.');
    $count++;
}
if (!plugin_kbcopy_check_prerequisites() || !plugin_kbcopy_check_config() || !plugin_kbcopy_install() || !plugin_kbcopy_uninstall()) throw new RuntimeException('Hooks failed.');
$count++;
if (plugin_version_kbcopy()['license'] !== 'GPLv3+') throw new RuntimeException('License notice changed.');
$count++;
echo 'HOOK_TESTS_PASS ' . $count . "\n";
