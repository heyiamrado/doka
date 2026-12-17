import { writeFile } from 'node:fs/promises';

const styles = { liberty: 'light', dark: 'dark' };

const label = ['coalesce', ['get', 'name_en'], ['get', 'name:latin'], ['get', 'name']];

const isName = (field) => field !== undefined && JSON.stringify(field).includes('name:nonlatin');

for (const [name, file] of Object.entries(styles)) {
  const style = await (await fetch(`https://tiles.openfreemap.org/styles/${name}`)).json();
  style.layers = style.layers.map((layer) =>
    isName(layer.layout?.['text-field'])
      ? { ...layer, layout: { ...layer.layout, 'text-field': label } }
      : layer,
  );
  await writeFile(new URL(`../assets/map/${file}.json`, import.meta.url), `${JSON.stringify(style)}\n`);
  console.log(`${file}.json`, style.layers.length, 'layers');
}
