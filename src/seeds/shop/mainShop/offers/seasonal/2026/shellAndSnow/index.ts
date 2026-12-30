import festivities from '@/seeds/shop/mainShop/offers/seasonal/2026/shellAndSnow/festivities.json';
import searchByCar from '@/seeds/shop/mainShop/offers/seasonal/2026/shellAndSnow/searchByCar.json';
import specialEvents from '@/seeds/shop/mainShop/offers/seasonal/2026/shellAndSnow/specialEvents.json';

const groups = [...searchByCar, ...festivities, ...specialEvents];

export default groups.map((group) => ({ ...group, seasonId: 'shellAndSnow' }));