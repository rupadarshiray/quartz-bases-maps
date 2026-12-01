# Quartz Bases Maps — 0.1.0 (prototype)

An independent Quartz v5 component plugin registering the official Obsidian Maps view ID `map` in the Bases Page registry. The same base can use Obsidian Maps in Obsidian and a raster Leaflet map in Quartz. No changes to the Quartz core are intended.

## Install (GitHub distribution, not yet published)

1. Unzip, create a GitHub repository called `quartz-bases-maps`, and commit the contents including `dist/`. The build simply copies native ESM modules from `src/` to `dist/`.
2. In your Quartz repository, update `bases-page` if needed. Then run `npx quartz plugin add github:YOUR_USERNAME/quartz-bases-maps` (replace YOUR_USERNAME with the repository owner).
3. Check that `quartz.config.yaml` contains both entries (merge into the existing plugins list, don't duplicate it):

```yaml
plugins:
  - source: github:quartz-community/bases-page
    enabled: true
  - source: github:YOUR_USERNAME/quartz-bases-maps
    enabled: true
    options:
      height: 420
      coordinateProperty: location
```

4. Run `npx quartz build --serve`. Verify a standalone `.base`, an inline fenced `base`, and two embeds in a note. Switch to a map tab after loading another view. Follow a marker link and return using Quartz navigation. Test desktop and phone. Commit the Quartz config and `quartz.lock.json` to your website repository once verified.

**Registry dependency:** this plugin deliberately imports `@quartz-community/bases-page/registry` rather than bundling it. Both plugins must resolve the same registry instance. If your Quartz loader cannot resolve that peer package or registers views into a different instance, the map may show `Unknown view type: map`. This must be verified against your installed Quartz version; don't silently substitute an unrelated npm version. The plugin is a prototype, not a confirmed drop-in release.

## Example

Use the original official Obsidian map view type:

```yaml
filters:
  and:
    - file.inFolder("field")
views:
  - type: map
    name: Places
    coordinates: note.location
    markerColor: note.color
    mapHeight: 420
    order:
      - file.name
      - note.location
```

A note in that folder can contain:

```yaml
---
location: [26.7271, 88.3953]
color: '#2878b5'
---
```

Both `location: "26.7271, 88.3953"` and a two-element list work. Put `Places.base` in `content/field/` and embed with `![[field/Places.base#Places]]` if your version of Bases Page supports named view embeds. The plugin consumes prefiltered entries from Bases Page, not the entire vault.

## Supported in this prototype

- `type: map`; raw note, file and resolved formula properties.
- Coordinate strings/lists in latitude-longitude order, colors, linked marker popups, location list fallback, fit-to-markers, literal center, default/min/max zoom and height.
- HTTPS raster tile templates with `{z}`, `{x}`, `{y}`; optional `mapTilesDark` for Quartz's saved-theme attribute. Set `options.tileAttribution` to the attribution required by your custom provider (plain text). OpenStreetMap is the default with its attribution; follow its tile usage policy https://operations.osmfoundation.org/policies/tiles/ or use an appropriate hosted tile provider for larger traffic.
- Independent map instances, ResizeObserver for hidden tabs and resizing, MutationObserver and Quartz nav event handling for SPA page changes. These browser behaviors are implemented but not integration-tested.

## Limitations

- Uses Leaflet 1.9.4 loaded from jsDelivr, not MapLibre. Browser internet access is required for the interactive map and tiles. The visitor's browser contacts those third-party hosts. Do not publish sensitive coordinates.
- No vector styles, Lucide marker icons, clustering, formula-driven center, native Obsidian editing, or exact UI parity. Zoom capped at 19. No live vault query after publishing. Note links use relative paths from the renderer's `slug`; check embedded slug handling in your version of Bases Page and Quartz link routing.
- The plugin registry and browser integration have not been tested in a live Quartz site. The five model tests pass in Node 22; the source modules pass syntax checks. Network access is unavailable in the build environment, so the Quartz dependency could not be fetched. No GitHub repository has been created.

## Development

`npm test` runs dependency-free model tests. `npm run build` regenerates `dist/`. Keep the package and build output committed when distributing via GitHub.

Upstream references: https://github.com/obsidianmd/obsidian-maps and https://github.com/quartz-community/bases-page (custom view registry), https://github.com/quartz-community/plugin-template (component init pattern).
