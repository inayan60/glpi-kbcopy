<?php
/** KB Copy — GPL-3.0-or-later. */
function plugin_init_kbcopy()
{
    global $PLUGIN_HOOKS;
    $PLUGIN_HOOKS['csrf_compliant']['kbcopy'] = true;
    $path = parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH) ?: '';
    if (preg_match('~/front/knowbaseitem(?:\.form)?\.php$~', $path)) {
        $PLUGIN_HOOKS['add_javascript']['kbcopy'] = 'js/kbcopy.js';
        $PLUGIN_HOOKS['add_css']['kbcopy'] = 'css/kbcopy.css';
    }
}
function plugin_version_kbcopy()
{
    return [
        'name' => 'Copiar código — Base de Conhecimento',
        'version' => '0.1.0', 'author' => 'Inayan Eufrasio',
        'license' => 'GPLv3+', 'homepage' => '',
        'requirements' => ['glpi' => ['min' => '12.0.0', 'max' => '12.0.99']],
    ];
}
function plugin_kbcopy_check_prerequisites()
{
    return version_compare(GLPI_VERSION, '12.0.0', '>=')
        && version_compare(GLPI_VERSION, '13.0.0', '<');
}
function plugin_kbcopy_check_config($verbose = false) { return true; }
