import type { ShopDoc, ShopOffer, ShopOfferGroup } from '@/types/scripts/shops';

function checkOffer(offer: ShopOffer, label: string): string[] {
  if (!offer.name) return [`${label}: an offer has no name`];
  if (offer.price && !(offer.price.amount > 0)) {
    return [`${label}: "${offer.name}" has no price amount`];
  }
  if (!offer.price && !offer.access) {
    return [`${label}: "${offer.name}" needs a price or access`];
  }
  return [];
}

function checkGroup(group: ShopOfferGroup, tabIds: string[]): string[] {
  const label = `${group.seasonId ?? 'permanent'}/${group.id}`;
  const problems = (group.offers ?? []).flatMap((offer) => checkOffer(offer, label));

  if (!group.title) problems.push(`${label}: missing title`);
  if (!tabIds.includes(group.tabId)) problems.push(`${label}: unknown tab "${group.tabId}"`);
  if (!group.offers?.length && !group.cars?.length) {
    problems.push(`${label}: has no offers or cars`);
  }
  if (group.seen && group.end && group.seen > group.end) {
    problems.push(`${label}: ends before it was seen`);
  }

  return problems;
}

export function validateOffers(shop: ShopDoc): string[] {
  const groups = shop.offerGroups ?? [];
  const tabIds = (shop.tabs ?? []).map((tab) => tab.id);
  const keys = groups.map((group) => `${group.seasonId ?? 'permanent'}/${group.id}`);
  const repeats = keys.filter((key, index) => keys.indexOf(key) !== index);

  return [
    ...groups.flatMap((group) => checkGroup(group, tabIds)),
    ...repeats.map((key) => `${key}: id is used more than once`),
  ];
}