import { writeFile } from 'node:fs/promises';

const styles = { liberty: 'light', dark: 'dark' };

const label = ['coalesce', ['get', 'name_en'], ['get', 'name:latin'], ['get', 'name']];

const isName = (field) => field !== undefined && JSON.stringify(field).includes('name:nonlatin');

const green = '#CFEBC3';
const water = '#A8D5F7';
const white = '#FFFFFF';
const casing = '#DCDBD7';
const soft = '#5F6368';
const halo = { 'text-halo-color': white };

const light = [
  [/^background$/, { 'background-color': '#F3F3F1' }],
  [/^natural_earth$/, { 'raster-opacity': 0.15 }],
  [/^park$/, { 'fill-color': green, 'fill-outline-color': green }],
  [/^park_outline$/, { 'line-color': green }],
  [/^landuse_residential$/, { 'fill-color': '#EEEEEB' }],
  [/^landcover_wood$/, { 'fill-color': '#C4E4B6' }],
  [/^landcover_grass$/, { 'fill-color': green }],
  [/^landcover_sand$/, { 'fill-color': '#F5EED3' }],
  [/^landuse_(pitch|track)$/, { 'fill-color': '#D8EDCD' }],
  [/^landuse_cemetery$/, { 'fill-color': '#DCE9D3' }],
  [/^landuse_hospital$/, { 'fill-color': '#FBE3E3' }],
  [/^landuse_school$/, { 'fill-color': '#F1EEE4' }],
  [/^waterway_(tunnel|river|other)$/, { 'line-color': water }],
  [/^water$/, { 'fill-color': water }],
  [/^aeroway_fill$/, { 'fill-color': '#E7E7E5' }],
  [/^aeroway_(runway|taxiway)$/, { 'line-color': white }],
  [
    /^(tunnel|road|bridge)_(minor|street|service_track|path_pedestrian|secondary_tertiary|link)_casing$/,
    { 'line-color': casing },
  ],
  [
    /^(tunnel|road|bridge)_(minor|street|service_track|path_pedestrian|secondary_tertiary|link)$/,
    { 'line-color': white },
  ],
  [/^(tunnel|road|bridge)_trunk_primary_casing$/, { 'line-color': '#EBC25E' }],
  [/^(tunnel|road|bridge)_trunk_primary$/, { 'line-color': '#FFE49C' }],
  [/^(tunnel|road|bridge)_motorway(_link)?_casing$/, { 'line-color': '#EDA53C' }],
  [/^(tunnel|road|bridge)_motorway(_link)?$/, { 'line-color': '#FFCB66' }],
  [/^(tunnel|road|bridge)_(major|transit)_rail(_hatching)?$/, { 'line-color': '#C9CACC' }],
  [/^building$/, { 'fill-color': '#E6E5E2', 'fill-outline-color': '#D8D6D1' }],
  [/^building-3d$/, { 'fill-extrusion-color': '#E6E5E2' }],
  [/^boundary_3$/, { 'line-color': '#B9BCC0' }],
  [/^boundary_(2|disputed)$/, { 'line-color': '#8A8F96' }],
  [/^waterway_line_label$/, { 'text-color': '#4B86C2', ...halo }],
  [/^water_name_(point|line)_label$/, { 'text-color': '#3E77B0', ...halo }],
  [/^poi_r(20|7|1)$/, { 'text-color': soft, ...halo }],
  [/^poi_transit$/, { 'text-color': '#1C6DB5', ...halo }],
  [/^highway-name-path$/, { 'text-color': '#80868B', ...halo }],
  [/^highway-name-(minor|major)$/, { 'text-color': soft, ...halo }],
  [/^airport$/, { 'text-color': soft, ...halo }],
  [/^label_(other|state)$/, { 'text-color': '#70757A', ...halo }],
  [/^label_(village|town)$/, { 'text-color': '#3C4043', ...halo }],
  [/^label_(city|city_capital|country_[123])$/, { 'text-color': '#202124', ...halo }],
];

const looks = { light, dark: [] };

const restyle = (layer, look) =>
  look
    .filter(([id]) => id.test(layer.id))
    .reduce((next, [, paint]) => ({ ...next, paint: { ...next.paint, ...paint } }), layer);

for (const [name, file] of Object.entries(styles)) {
  const style = await (await fetch(`https://tiles.openfreemap.org/styles/${name}`)).json();
  style.layers = style.layers
    .map((layer) =>
      isName(layer.layout?.['text-field'])
        ? { ...layer, layout: { ...layer.layout, 'text-field': label } }
        : layer,
    )
    .map((layer) => restyle(layer, looks[file]));
  await writeFile(new URL(`../assets/map/${file}.json`, import.meta.url), `${JSON.stringify(style)}\n`);
  console.log(`${file}.json`, style.layers.length, 'layers');
}
