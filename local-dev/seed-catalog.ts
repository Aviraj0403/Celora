// Store settings + SAMPLE catalogue for the local Celora database. Run through onboard.mjs.
// Products, prices and photos are placeholders: replace them with real ones before launch.
import path from 'node:path';
import { createRequire } from 'node:module';
import Category from '../../central-ecommerce/src/models/category.model.js';
import Product from '../../central-ecommerce/src/models/product.model.js';
import Settings from '../../central-ecommerce/src/models/settings.model.js';
import PromoBanner from '../../central-ecommerce/src/models/promoBanner.model.js';

const uri = process.env.CELORA_DB_URI || '';
if (!/^mongodb:\/\/127\.0\.0\.1[:/]/.test(uri)) throw new Error('Refusing to seed: CELORA_DB_URI is not the local database.');

const require = createRequire(path.join(process.cwd(), 'package.json'));
const mongoose = require('mongoose');
const conn = await mongoose.createConnection(uri).asPromise();
// The backend compiles as CommonJS, so a default import can arrive wrapped.
const model = (name: string, m: any) => conn.models[name] || conn.model(name, m.schema ?? m.default.schema);
const Cat = model('Category', Category);
const Prod = model('Product', Product);
const Set_ = model('Settings', Settings);
const Banner = model('PromoBanner', PromoBanner);

const img = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=75`;
const P = {
  brushes: img('1596462502278-27bfdc403348'), pink: img('1631730486572-226d1f595b68'),
  powder: img('1701271482230-5ecaec3cd3e1'), tubes: img('1631730486784-5456119f69ae'),
  lipstick: img('1626895872564-b691b6877b83'), swatch: img('1631214499500-2e34edcaccfe'), red: img('1626895872564-b691b6877b83'),
  dropper: img('1576426863848-c21f53c60b19'), pipette: img('1679394270597-e90694d70350'),
  pump: img('1704307068094-c2c88c467014'), scent: img('1622618991746-fe6004db3a47'), kit: img('1631730486572-226d1f595b68'),
};

await Set_.findOneAndUpdate(
  {},
  {
    $set: {
      storeName: 'Celora', referralCodePrefix: 'CEL', codCharges: 49,
      shiprocket_enabled: false, delhivery_enabled: false,
      requireOTPVerification: false, // local testing only: there is no SMS or mail provider on this machine
    },
  },
  { upsert: true, setDefaultsOnInsert: true },
);

const categories: [string, string, string[]][] = [
  ['Makeup', 'Face, eyes and everything in between.', [P.brushes, P.powder]],
  ['Lips', 'Lipsticks, tints and glosses.', [P.lipstick, P.swatch]],
  ['Skincare', 'Cleanse, treat and moisturise.', [P.dropper, P.pipette]],
  ['Haircare', 'Washes, conditioners and care.', [P.pump, P.tubes]],
  ['Fragrance', 'Scents for day and night.', [P.scent, P.scent]],
];
const catId: Record<string, any> = {};
for (const [i, [name, description, image]] of categories.entries()) {
  const doc = (await Cat.findOne({ name })) || (await Cat.create({ name, slug: name.toLowerCase(), description, image, type: 'Main', displayOrder: i + 1 }));
  catId[name] = doc._id;
}

type Item = [string, string, string[], string, [string, number, string[]?][]];
const items: Item[] = [
  ['Velvet Matte Lipstick', 'Lips', [P.lipstick, P.swatch], 'A matte lipstick in four everyday shades.', [['3.5 g', 549, ['Rosewood', 'Terracotta', 'Berry', 'Classic Red']]]],
  ['Satin Shine Lipstick', 'Lips', [P.red, P.lipstick], 'A satin-finish lipstick with a comfortable glide.', [['3.5 g', 599, ['Coral', 'Cherry']]]],
  ['Soft Focus Loose Powder', 'Makeup', [P.powder, P.brushes], 'A loose setting powder with a soft-matte finish.', [['8 g', 649, ['Light', 'Medium', 'Deep']]]],
  ['Everyday Brush Set', 'Makeup', [P.brushes, P.kit], 'Face and eye brushes for a daily routine.', [['Set of 5', 899]]],
  ['Dew Drop Face Serum', 'Skincare', [P.dropper, P.pipette], 'A lightweight face serum for your daily routine.', [['30 ml', 749], ['50 ml', 1099]]],
  ['Cloud Cream Moisturiser', 'Skincare', [P.kit, P.tubes], 'A daily face moisturiser with a light cream texture.', [['50 g', 499]]],
  ['Silk Rinse Shampoo', 'Haircare', [P.pump], 'A daily shampoo for regular hair washing.', [['250 ml', 399], ['500 ml', 699]]],
  ['Silk Rinse Conditioner', 'Haircare', [P.pump, P.tubes], 'A rinse-off conditioner to follow your shampoo.', [['250 ml', 429]]],
  ['Golden Hour Eau de Parfum', 'Fragrance', [P.scent], 'A warm fragrance for evenings.', [['30 ml', 999], ['50 ml', 1499]]],
  ['Glow Starter Kit', 'Skincare', [P.pink, P.tubes], 'A starter set to try the Celora routine.', [['1 kit', 1299]]],
];
for (const [i, [name, category, pimages, description, variants]] of items.entries()) {
  if (await Prod.findOne({ name })) continue;
  await Prod.create({
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    category: catId[category],
    brand: 'Celora',
    description: `${description} Sample listing: replace with real product details before launch.`,
    pimages,
    variants: variants.map(([size, price, color]) => ({ size, price, color: color || [], stockQty: 50 })),
    rating: 0, reviewCount: 0, // never seed ratings that nobody gave
    isBestSeller: i % 3 === 0, isFeatured: i % 2 === 0, isHotProduct: i % 4 === 1,
    hsn: '3304', weight: 0.2, tags: ['sample', category.toLowerCase()],
  });
}

const admin = await conn.collection('users').findOne({});
if (!(await Banner.findOne({}))) {
  await Banner.create({ title: 'Find your shade', description: 'Explore lips, face and skin.', bannerImage: P.pink, displayOrder: 1, createdBy: admin._id });
}
if (!admin) throw new Error('No store admin user in the Celora database: tenant seeding failed.');

console.log(`Catalogue: ${await Cat.countDocuments()} categories, ${await Prod.countDocuments()} products`);
await conn.close();
process.exit(0);
