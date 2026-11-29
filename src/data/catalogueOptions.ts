import { parquetryEntries } from './parquetryContent';
import { PATTERNS, WOOD_COLORS, type WoodColor } from './woodData';

const websiteIcons = Object.entries(
  import.meta.glob<string>('../assets/Website Icons/**/*.{png,webp}', {
    eager: true,
    import: 'default',
  }),
).map(([path, src]) => ({
  path: path.toUpperCase(),
  filename: path.split('/').pop()?.toUpperCase() ?? '',
  src,
}));

const findWebsiteIcon = (category: string, matchesFilename: (filename: string) => boolean) =>
  websiteIcons.find(
    ({ path, filename }) =>
      path.includes(`/WEBSITE ICONS/${category.toUpperCase()}/`) &&
      matchesFilename(filename),
  )?.src;

export interface CatalogueOption {
  id: string;
  name: string;
  imageUrl?: string;
}

export interface FlooringOption extends CatalogueOption {
  color: WoodColor;
  colorId: string;
  colorName: string;
  patternId: string;
  patternName: string;
}

export const getFlooringOptions = (): FlooringOption[] =>
  WOOD_COLORS.flatMap((color) =>
    PATTERNS.map((pattern) => ({
      id: `${color.id}:${pattern.id}`,
      color,
      colorId: color.id,
      colorName: color.name,
      patternId: pattern.id,
      patternName: pattern.name,
      name: `${color.name} — ${pattern.name}`,
      imageUrl: findWebsiteIcon('Eng Wood', (filename) =>
        filename.includes(color.name) && filename.includes(pattern.name),
      ),
    })),
  );

export const getParquetryOptions = (): CatalogueOption[] => {
  return parquetryEntries.map(({ name }) => ({
    id: `parquetry:${name}`,
    name,
    imageUrl: findWebsiteIcon(
      'Parquotery',
      (filename) => filename === `${name.toUpperCase()} 3D_NOBG.WEBP`,
    ),
  }));
};

const toTitle = (text: string) =>
  text.toLowerCase().replace(/(^|[\s&-])([a-z])/g, (_, separator: string, letter: string) =>
    separator + letter.toUpperCase(),
  );

export const getTimberOptions = (): CatalogueOption[] => {
  const products = websiteIcons
    .filter(({ path }) => path.includes('/WEBSITE ICONS/TIMBER SOLUTIONS/'))
    .flatMap(({ filename, src }) => {
      const base = filename.replace(/\.WEBP$/i, '');
      const match = base.match(/^\d+-\s*(.+?)\s+-\s+(.+)$/);
      return match
        ? [{
            name: toTitle(match[2].replace(/OUTDOR /g, 'OUTDOOR ')),
            imageUrl: src,
          }]
        : [];
    });

  return [...new Map(products.map((product) => [product.name, product])).values()].map(
    ({ name, imageUrl }) => ({ id: `timber:${name}`, name, imageUrl }),
  );
};
