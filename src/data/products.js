export const CURRENCIES = {
  USD: { symbol: '$', rate: 1, label: 'US / USD' },
  INR: { symbol: '₹', rate: 84, label: 'IN / INR' },
  GBP: { symbol: '£', rate: 0.79, label: 'UK / GBP' },
  EUR: { symbol: '€', rate: 0.92, label: 'EU / EUR' },
};

export function formatPrice(usdAmount, currencyKey = 'USD') {
  const c = CURRENCIES[currencyKey] || CURRENCIES.USD;
  const converted = Math.round((Number(usdAmount) || 0) * c.rate);
  if (currencyKey === 'INR') {
    return `${c.symbol}${converted.toLocaleString('en-IN')}`;
  }
  return `${c.symbol}${converted.toLocaleString('en-US')}`;
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getProductPath(product) {
  return `/products/${product.slug}`;
}

export const RAW_PRODUCTS = [
  { slug:'owners-club-hoodie-white', name:'Owners Club Hoodie', sku:'RSV-HD-WHT', category:'hoodies', tags:['sale','featured'], type:'hoodie', model:'modelA', price:200, salePrice:80, discount:60, sizes:['XS','S','M','L','XL'], gsm:'480GSM Loopback', modelNote:'Model is 6\'1" / 185cm wearing size L', colors:[{slug:'flat-white',name:'Flat White',hex:'#F4F3F0',fam:'White'},{slug:'jet-black',name:'Jet Black',hex:'#141414',fam:'Black'},{slug:'vintage-grey',name:'Vintage Grey',hex:'#4A4C50',fam:'Grey'},{slug:'cobalt',name:'Cobalt Blue',hex:'#2241A8',fam:'Blue'},{slug:'stone',name:'Stone',hex:'#CFC7B8',fam:'Beige'}], fabric:'480GSM heavyweight loopback cotton jersey milled in Portugal.', desc:'Signature boxy hoodie featuring double-layered structured hood, dropped shoulders, and embroidered Owners Club motif.' },
  { slug:'owners-club-hoodie-black', name:'Owners Club Hoodie', sku:'RSV-HD-BLK', category:'hoodies', tags:['sale','featured'], type:'hoodie', model:'modelA', price:200, salePrice:100, discount:50, sizes:['XS','S','M','L','XL'], gsm:'480GSM Loopback', modelNote:'Model is 6\'1" / 185cm wearing size L', colors:[{slug:'jet-black',name:'Jet Black',hex:'#141414',fam:'Black'},{slug:'flat-white',name:'Flat White',hex:'#F4F3F0',fam:'White'},{slug:'washed-navy',name:'Washed Navy',hex:'#2B344D',fam:'Navy'},{slug:'washed-red',name:'Washed Red',hex:'#B83B3B',fam:'Red'}], fabric:'480GSM heavyweight loopback cotton fleece.', desc:'Architectural jet-black staple featuring matte tonal bar logo and ribbed cuffs.' },
  { slug:'initial-oversize-tshirt-black', name:'Initial Oversize T-Shirt', sku:'RSV-TEE-BLK', category:'t-shirts', tags:['sale','featured','247'], type:'tee', model:'modelB', price:85, salePrice:64, discount:25, sizes:['XS','S','M','L','XL'], gsm:'260GSM Cotton', modelNote:'Model is 6\'0" / 183cm wearing size M', colors:[{slug:'jet-black',name:'Jet Black',hex:'#141414',fam:'Black'},{slug:'flat-white',name:'Flat White',hex:'#F4F3F0',fam:'White'},{slug:'vintage-grey',name:'Vintage Grey',hex:'#4A4C50',fam:'Grey'},{slug:'stone',name:'Stone',hex:'#CFC7B8',fam:'Beige'}], fabric:'260GSM organic combed cotton jersey.', desc:'Wide boxy drape tee with dropped shoulder seams and twin-needle hem stitching.' },
  { slug:'thermal-long-sleeve-tshirt', name:'Thermal Long Sleeve T-Shirt', sku:'RSV-LS-THM', category:'t-shirts', tags:['sale','247'], type:'longsleeve', model:'modelB', price:115, salePrice:86, discount:25, sizes:['XS','S','M','L','XL'], gsm:'310GSM Waffle', modelNote:'Model is 6\'0" / 183cm wearing size L', colors:[{slug:'jet-black',name:'Jet Black',hex:'#141414',fam:'Black'},{slug:'stone',name:'Stone',hex:'#CFC7B8',fam:'Beige'},{slug:'vintage-grey',name:'Vintage Grey',hex:'#4A4C50',fam:'Grey'}], fabric:'310GSM thermal waffle cotton blend.', desc:'Structured winter base layer cut with a relaxed drop shoulder and ribbed cuffs.' },
  { slug:'initial-henley-waffle', name:'Initial Henley Waffle Long Sleeve', sku:'RSV-HEN-01', category:'t-shirts', tags:['sale','collaborations','featured'], type:'henley', model:'modelC', price:140, salePrice:105, discount:25, sizes:['S','M','L','XL'], gsm:'320GSM Waffle', modelNote:'Model is 6\'2" / 188cm wearing size L', colors:[{slug:'camo',name:'Camo',hex:'#4B503B',fam:'Olive',camo:true},{slug:'jet-black',name:'Jet Black',hex:'#141414',fam:'Black'},{slug:'washed-brown',name:'Washed Brown',hex:'#5C4134',fam:'Brown'}], fabric:'320GSM vintage-washed waffle knit.', desc:'Military-inspired henley with three-button placket and custom camo enzyme wash.' },
  { slug:'reserve-x-47-ny-cap', name:'Reserve X 47 NY Cap', sku:'RSV-47-NY', category:'caps', tags:['sale','collaborations','accessories','featured'], type:'cap', badge:'NY', model:'modelA', price:110, salePrice:72, discount:35, sizes:['OS'], gsm:'320GSM Brushed Twill', modelNote:'One size fits most (adjustable brass clasp)', colors:[{slug:'washed-black',name:'Washed Black',hex:'#181818',fam:'Black'},{slug:'washed-red',name:'Washed Red',hex:'#B83B3B',fam:'Red'},{slug:'washed-brown',name:'Washed Brown',hex:'#5C4134',fam:'Brown'},{slug:'washed-navy',name:'Washed Navy',hex:'#2B344D',fam:'Navy'}], fabric:'100% garment-washed cotton twill with raised interlock embroidery.', desc:'Collaborative six-panel dad cap washed for a vintage patina with curved brim.' },
  { slug:'reserve-x-47-brooklyn-cap', name:'Reserve X 47 Brooklyn Cap', sku:'RSV-47-BKN', category:'caps', tags:['sale','collaborations','accessories'], type:'cap', badge:'B', model:'modelB', price:110, salePrice:72, discount:35, sizes:['OS'], gsm:'320GSM Brushed Twill', modelNote:'One size fits most', colors:[{slug:'washed-red',name:'Washed Red',hex:'#B83B3B',fam:'Red'},{slug:'washed-black',name:'Washed Black',hex:'#181818',fam:'Black'},{slug:'washed-navy',name:'Washed Navy',hex:'#2B344D',fam:'Navy'}], fabric:'100% brushed cotton twill.', desc:'Crimson pigment-dyed six-panel cap featuring raised Brooklyn crest stitching.' },
  { slug:'reserve-x-47-la-cap', name:'Reserve X 47 LA Cap', sku:'RSV-47-LA', category:'caps', tags:['sale','collaborations','accessories'], type:'cap', badge:'LA', model:'modelC', price:110, salePrice:72, discount:35, sizes:['OS'], gsm:'320GSM Brushed Twill', modelNote:'One size fits most', colors:[{slug:'washed-navy',name:'Washed Navy',hex:'#2B344D',fam:'Navy'},{slug:'washed-black',name:'Washed Black',hex:'#181818',fam:'Black'}], fabric:'100% brushed cotton twill.', desc:'Sun-faded navy twill construction with curved visor and tonal script embroidery.' },
  { slug:'reserve-x-47-mets-cap', name:'Reserve X 47 Mets Cap', sku:'RSV-47-METS', category:'caps', tags:['sale','collaborations','accessories'], type:'cap', badge:'R', model:'modelD', price:110, salePrice:72, discount:35, sizes:['OS'], gsm:'320GSM Brushed Twill', modelNote:'One size fits most', colors:[{slug:'washed-brown',name:'Washed Brown',hex:'#5C4134',fam:'Brown'},{slug:'washed-black',name:'Washed Black',hex:'#181818',fam:'Black'}], fabric:'100% enzyme-washed cotton twill.', desc:'Warm espresso crown paired with cream interlock crest embroidery.' },
  { slug:'mh-worker-jacket', name:'MH Worker Jacket', sku:'RSV-MH-JKT', category:'jackets', tags:['new-arrivals','collaborations','featured'], type:'jacket', model:'modelA', price:485, salePrice:null, discount:0, sizes:['XS','S','M','L','XL'], gsm:'14oz Heavy Canvas', modelNote:'Model is 6\'1" / 185cm wearing size L', colors:[{slug:'vintage-grey',name:'Vintage Grey',hex:'#4A4C50',fam:'Grey'},{slug:'jet-black',name:'Jet Black',hex:'#141414',fam:'Black'},{slug:'stone',name:'Stone',hex:'#CFC7B8',fam:'Beige'}], fabric:'14oz heavyweight washed cotton canvas with tan corduroy collar.', desc:'Boxy cropped workwear jacket with matte grey patina, chest flap pocket, and riri hardware.' },
  { slug:'mh-t-shirt', name:'MH T-Shirt', sku:'RSV-MH-TEE', category:'t-shirts', tags:['sale','collaborations','featured'], type:'tee', model:'modelB', price:140, salePrice:84, discount:40, sizes:['XS','S','M','L','XL'], gsm:'270GSM Jersey', modelNote:'Model is 6\'0" / 183cm wearing size M', colors:[{slug:'flat-white',name:'Flat White',hex:'#F4F3F0',fam:'White'},{slug:'vintage-grey',name:'Vintage Grey',hex:'#4A4C50',fam:'Grey'},{slug:'jet-black',name:'Jet Black',hex:'#141414',fam:'Black'}], fabric:'270GSM garment-dyed combed cotton jersey.', desc:'Oversized collaborative graphic tee finished with subtle faded chest crest.' },
  { slug:'distressed-straight-denim', name:'Distressed Straight Denim', sku:'RSV-DNM-01', category:'denim', tags:['new-arrivals','featured'], type:'denim', model:'modelA', price:245, salePrice:null, discount:0, sizes:['XS','S','M','L','XL'], gsm:'14oz Selvedge Denim', modelNote:'Model is 6\'1" / 185cm wearing 32" / M', colors:[{slug:'light-indigo',name:'Light Indigo',hex:'#9AB4CC',fam:'Blue'},{slug:'washed-black',name:'Washed Black',hex:'#2B2C30',fam:'Black'}], fabric:'14oz Italian selvedge denim, hand-abraded.', desc:'Relaxed straight-leg denim featuring subtle knee distressing and branded hardware.' },
  { slug:'apex-low-sneaker', name:'Apex Low Sneaker', sku:'RSV-FTW-09', category:'footwear', tags:['sale','featured'], type:'sneaker', model:'modelD', price:305, salePrice:153, discount:50, sizes:['S','M','L','XL'], gsm:'Full-Grain Calfskin', modelNote:'True to size — take your regular UK/US size', colors:[{slug:'jet-black',name:'Jet Black / Cream',hex:'#141414',fam:'Black'},{slug:'flat-white',name:'Flat White',hex:'#F4F3F0',fam:'White'}], fabric:'Full-grain Italian calfskin upper on custom chunky cream cupsole.', desc:'Minimalist court silhouette crafted with wide flat laces and tonal leather lining.' },
  { slug:'reserve-4-pack-crew-socks', name:'Reserve 4-Pack Crew Socks', sku:'RSV-SCK-CRW', category:'socks', tags:['sale','accessories'], type:'socks', model:'modelB', price:35, salePrice:17, discount:51, sizes:['OS'], gsm:'Combed Cotton Blend', modelNote:'Fits UK 7–11', colors:[{slug:'flat-white',name:'Optical White',hex:'#F4F3F0',fam:'White'},{slug:'jet-black',name:'Jet Black',hex:'#141414',fam:'Black'}], fabric:'82% combed cotton, 15% polyamide, 3% elastane.', desc:'Four-pack luxury athletic crew socks with Jacquard RESERVE ribbing.' },
  { slug:'247-zip-hoodie', name:'247 Zip Hoodie', sku:'RSV-247-HD', category:'hoodies', tags:['sale','247'], type:'hoodie', model:'modelD', price:185, salePrice:129, discount:30, sizes:['XS','S','M','L','XL'], gsm:'340GSM Tech Fleece', modelNote:'Model is 6\'2" / 188cm wearing size L', colors:[{slug:'jet-black',name:'Obsidian',hex:'#141414',fam:'Black'},{slug:'vintage-grey',name:'Steel',hex:'#4A4C50',fam:'Grey'}], fabric:'Breathable moisture-wicking technical stretch fleece.', desc:'Athletic zip hoodie built with articulated raglan sleeves and matte zip.' },
  { slug:'247-mesh-shorts', name:'247 Mesh Shorts', sku:'RSV-247-SH', category:'shorts', tags:['sale','247'], type:'shorts', model:'modelD', price:110, salePrice:77, discount:30, sizes:['XS','S','M','L','XL'], gsm:'180GSM DWR Mesh', modelNote:'Model is 6\'2" / 188cm wearing size M', colors:[{slug:'jet-black',name:'Onyx',hex:'#141414',fam:'Black'},{slug:'vintage-grey',name:'Slate',hex:'#4A4C50',fam:'Grey'}], fabric:'4-way stretch water-repellent technical mesh.', desc:'Engineered for everyday movement with concealed zip pockets.' },
  { slug:'247-training-tee', name:'247 Training Tee', sku:'RSV-247-TEE', category:'t-shirts', tags:['sale','247'], type:'tee', model:'modelD', price:85, salePrice:60, discount:30, sizes:['XS','S','M','L','XL'], gsm:'200GSM Tech Knit', modelNote:'Model is 6\'2" / 188cm wearing size L', colors:[{slug:'vintage-grey',name:'Slate',hex:'#4A4C50',fam:'Grey'},{slug:'jet-black',name:'Jet Black',hex:'#141414',fam:'Black'}], fabric:'Anti-odour breathable nylon-cotton blend.', desc:'Tailored athletic cut built for high-output sessions.' },
  { slug:'club-quarter-zip', name:'Club Quarter Zip', sku:'RSV-CLB-QZP', category:'hoodies', tags:['sale','new-arrivals'], type:'longsleeve', model:'modelC', price:190, salePrice:133, discount:30, sizes:['S','M','L','XL'], gsm:'420GSM Loopback', modelNote:'Model is 6\'2" / 188cm wearing size L', colors:[{slug:'washed-navy',name:'Washed Navy',hex:'#2B344D',fam:'Navy'},{slug:'stone',name:'Stone',hex:'#CFC7B8',fam:'Beige'}], fabric:'420GSM brushed loopback fleece.', desc:'Elevated funnel-neck pullover with brushed silver quarter zip.' },
  { slug:'boxy-bomber-jacket', name:'Boxy Bomber Jacket', sku:'RSV-JKT-BMB', category:'jackets', tags:['sale','new-arrivals'], type:'jacket', model:'modelA', price:520, salePrice:364, discount:30, sizes:['S','M','L','XL'], gsm:'620GSM Wool Blend', modelNote:'Model is 6\'1" / 185cm wearing size L', colors:[{slug:'jet-black',name:'Jet Black',hex:'#141414',fam:'Black'},{slug:'vintage-grey',name:'Charcoal',hex:'#4A4C50',fam:'Grey'}], fabric:'Italian virgin wool blend with quilted satin lining.', desc:'Cropped archival flight jacket with dual-zip front.' },
  { slug:'heavyweight-sweatpants', name:'Heavyweight Sweatpants', sku:'RSV-PNT-SW', category:'denim', tags:['sale','247'], type:'denim', model:'modelB', price:175, salePrice:122, discount:30, sizes:['XS','S','M','L','XL'], gsm:'480GSM Fleece', modelNote:'Model is 6\'0" / 183cm wearing size M', colors:[{slug:'vintage-grey',name:'Vintage Grey',hex:'#4A4C50',fam:'Grey'},{slug:'jet-black',name:'Jet Black',hex:'#141414',fam:'Black'}], fabric:'480GSM loopback cotton fleece.', desc:'Wide-leg open-hem sweatpants with elongated cotton drawstring.' },
  { slug:'ribbed-knit-beanie', name:'Ribbed Knit Beanie', sku:'RSV-ACC-BN', category:'caps', tags:['sale','accessories'], type:'beanie', model:'modelC', price:75, salePrice:52, discount:30, sizes:['OS'], gsm:'Merino Blend', modelNote:'One size fits most', colors:[{slug:'vintage-grey',name:'Charcoal',hex:'#4A4C50',fam:'Grey'},{slug:'jet-black',name:'Jet Black',hex:'#141414',fam:'Black'}], fabric:'50% merino wool, 50% cashmere-feel acrylic.', desc:'Thick ribbed fisherman cuff beanie with woven RESERVE label.' },
  { slug:'crossbody-technical-bag', name:'Crossbody Technical Bag', sku:'RSV-ACC-BAG', category:'caps', tags:['new-arrivals','247','accessories'], type:'bag', model:'modelD', price:160, salePrice:null, discount:0, sizes:['OS'], gsm:'Ballistic Nylon', modelNote:'Dimensions: 24cm x 16cm x 7cm', colors:[{slug:'jet-black',name:'Jet Black',hex:'#141414',fam:'Black'}], fabric:'Water-repellent Cordura ballistic nylon with matte buckle.', desc:'Compact everyday organizer bag built for transit and studio travel.' },
];

// Normalized shape compatible with both GARMENTS views and Admin panel
// Leave `image` unset so GarmentSVG renders the original On-Model & Flat-Lay artwork
export const PRODUCTS = RAW_PRODUCTS.map((p, idx) => ({
  ...p,
  id: p.slug,
  capEmblem: p.type === 'cap' ? p.badge || 'NY' : null,
  line: p.tags?.includes('247') ? '247' : 'GARMENTS',
  priceUSD: p.salePrice || p.price,
  compareAtUSD: p.salePrice ? p.price : null,
  shortDesc: p.desc,
  description: p.desc,
  badge: p.discount ? 'SALE' : p.tags?.includes('new-arrivals') ? 'New' : null,
  badgeType: p.discount ? 'sale' : p.tags?.includes('new-arrivals') ? 'default' : null,
  gender: p.tags?.includes('accessories') ? 'Unisex' : 'Men',
  stock: [14, 9, 22, 4, 17, 11, 8, 3, 19, 6, 15, 12, 5, 30, 16, 13, 25, 7, 2, 18, 21, 10][idx % 22],
  active: true,
}));

export const STYLE_WITH_SLUGS = ['mh-worker-jacket', 'mh-t-shirt', 'distressed-straight-denim', 'apex-low-sneaker'];
export const EMPTY_CART_RECS = ['reserve-4-pack-crew-socks', 'reserve-x-47-ny-cap', 'reserve-x-47-brooklyn-cap', 'ribbed-knit-beanie'];
export const HERO_FEATURED_IDS = ['owners-club-hoodie-white', 'mh-worker-jacket', 'apex-low-sneaker'];

export const CATEGORIES = [
  { slug: 'hoodies', label: 'Hoodies', count: 4 },
  { slug: 't-shirts', label: 'T-Shirts', count: 4 },
  { slug: 'jackets', label: 'Jackets', count: 2 },
  { slug: 'denim', label: 'Denim', count: 2 },
  { slug: 'footwear', label: 'Footwear', count: 1 },
  { slug: 'caps', label: 'Caps & Acc', count: 6 },
];

export function getProductBySlug(slug) {
  return PRODUCTS.find((p) => p.slug === slug) || null;
}
