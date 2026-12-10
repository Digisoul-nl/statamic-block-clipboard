# Digisoul Block Clipboard

Kopieer in het Statamic Control Panel (v6) een blok uit een Replicator-veld en
plak het op een andere pagina, met alle content erin. Bijvoorbeeld de hero van
Home naar Contact: daarna pas je alleen aan wat anders moet.

## Installeren

```bash
composer require digisoul/statamic-block-clipboard
```

Bij `composer install` publiceert Statamic het script naar
`public/vendor/statamic-block-clipboard/`. Instellen hoeft niet.

## Gebruiken

- **Blok kopiëren**: in het menu (⋯) van een blok.
- **Blok hieronder plakken**: in het menu van een blok op de doelpagina.
- **Blok plakken**: in het menu (⋯) van het blokkenveld zelf; plakt onderaan.
  Dit is de route voor een veld dat nog leeg is.

Een geplakt blok staat pas vast na opslaan van de pagina. Het gekopieerde blok
blijft een uur klaarstaan en is ook in een ander tabblad te plakken; je kunt het
meerdere keren plakken.

## Wat het doet

- Het blok krijgt nieuwe id's, ook voor alles wat erin genest is (rijen, sets).
  Dat loopt via dezelfde code als "Set dupliceren" van Statamic.
- Afbeeldingen en gekoppelde entries zijn verwijzingen: het geplakte blok wijst
  naar hetzelfde bestand, er wordt niets gedupliceerd.
- De plak-acties verschijnen alleen in een veld dat hetzelfde bloktype met
  dezelfde velden kent. Zo kan een blok nooit in een veld belanden dat het niet
  kan tonen.
- De kopie staat in `localStorage` van de browser, niet op de server.

## Grenzen

- Alleen Replicator-velden; sets in een Bard-veld doen niet mee.
- Kopiëren werkt binnen één site en één browser, niet tussen sites of omgevingen.
- Staat bij een veld `actions: false` in de blueprint, dan werkt kopiëren daar niet.

## Achtergrond

Statamic heeft hiervoor een open pull request
([statamic/cms#14160](https://github.com/statamic/cms/pull/14160)). Wordt die
samengevoegd, dan kan deze addon vervallen. De addon gebruikt alleen de
officiële `$fieldActions`-API en past de core niet aan.

## Aanpassen

Pas `resources/js/block-clipboard.js` aan, tag een nieuwe versie en draai op elke
site `composer update digisoul/statamic-block-clipboard`. Test na een
Statamic-update op een `.test`-site: blok kopiëren, op een andere pagina plakken,
opslaan.
