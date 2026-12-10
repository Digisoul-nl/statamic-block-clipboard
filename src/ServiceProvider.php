<?php

namespace Digisoul\BlockClipboard;

use Statamic\Providers\AddonServiceProvider;
use Statamic\Statamic;

class ServiceProvider extends AddonServiceProvider
{
    /*
     * Gepubliceerd naar public/vendor/statamic-block-clipboard/ bij statamic:install.
     * Bewust geen $scripts: Statamic raakt daarvoor bij het opstarten de cache
     * aan, wat faalt zolang die nog niet bestaat (CI, verse installs).
     */
    protected $publishables = [
        __DIR__.'/../resources/js' => 'js',
    ];

    public function bootAddon()
    {
        $this->loadJsonTranslationsFrom(__DIR__.'/../lang');

        Statamic::externalScript(
            '/vendor/'.$this->getAddon()->packageName().'/js/block-clipboard.js?v='.md5((string) $this->getAddon()->version())
        );
    }
}
