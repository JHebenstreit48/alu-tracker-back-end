import permanent from '@/seeds/shop/mainShop/tabs/permanent.json';
import seasonal from '@/seeds/shop/mainShop/tabs/seasonal.json';

const seasonalTabs = seasonal.map((tab) => ({ ...tab, temporary: true }));

export default [...permanent, ...seasonalTabs].sort((a, b) => a.order - b.order);