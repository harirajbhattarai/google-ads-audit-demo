'use strict';

const adRows = [
  {id: 'search-brand', name: 'Brand Search', channel: 'Search', clicks: 210, spend: 105, purchases: 15, revenue: 1500, storePurchases: 15},
  {id: 'search-category', name: 'Category Search', channel: 'Search', clicks: 320, spend: 448, purchases: 7, revenue: 602, storePurchases: 5},
  {id: 'shopping-core', name: 'Core Shopping', channel: 'Shopping', clicks: 410, spend: 287, purchases: 12, revenue: 1134, storePurchases: 12},
  {id: 'shopping-trial', name: 'New Range Shopping', channel: 'Shopping', clicks: 140, spend: 126, purchases: 0, revenue: 0, storePurchases: 0},
];

const formatMoney = new Intl.NumberFormat('en-GB', {style: 'currency', currency: 'GBP', maximumFractionDigits: 2});
const money = (value) => formatMoney.format(value);
const roas = (revenue, spend) => spend ? `${(revenue / spend).toFixed(2)}×` : '—';
const cpa = (spend, purchases) => purchases ? money(spend / purchases) : '—';
let adChannel = 'All channels';
let adSelection = adRows[0].id;

function renderAds() {
  const visible = adRows.filter((row) => adChannel === 'All channels' || row.channel === adChannel);
  const totals = visible.reduce((sum, row) => ({
    spend: sum.spend + row.spend,
    revenue: sum.revenue + row.revenue,
    purchases: sum.purchases + row.purchases,
    storePurchases: sum.storePurchases + row.storePurchases,
  }), {spend: 0, revenue: 0, purchases: 0, storePurchases: 0});
  Demo.metrics([
    ['Spend', money(totals.spend)],
    ['Ads purchases', totals.purchases],
    ['Store purchases', totals.storePurchases],
    ['Ads ROAS', roas(totals.revenue, totals.spend)],
  ]);
  Demo.toolbar(Demo.field('Channel', Demo.select(['All channels', 'Search', 'Shopping'], adChannel, (value) => {
    adChannel = value;
    adSelection = adRows.find((row) => value === 'All channels' || row.channel === value).id;
    renderAds();
  })));
  Demo.table({
    caption: 'Campaign performance',
    headers: ['Campaign', 'Spend', 'Purchases', 'CPA', 'ROAS'],
    rows: visible.map((row) => ({id: row.id, values: [
      row.name, money(row.spend), row.purchases, cpa(row.spend, row.purchases), roas(row.revenue, row.spend),
    ]})),
    active: adSelection,
    onSelect: (id) => { adSelection = id; renderAds(); },
  });
  const row = adRows.find((item) => item.id === adSelection);
  const gap = row.purchases - row.storePurchases;
  const evidence = gap
    ? `Review the ${Math.abs(gap)}-purchase difference against attribution, the reporting window, and conversion lag.`
    : 'The sample totals align. Check reporting windows and attribution before treating the totals as conclusive.';
  Demo.detail(row.name,
    Demo.element('p', row.channel, 'muted'),
    Demo.timeline([
      `${row.clicks} clicks at ${money(row.spend / row.clicks)} per click`,
      `${money(row.revenue)} in reported revenue`,
      `${row.purchases} Ads purchases and ${row.storePurchases} store purchases`,
    ]),
    Demo.element('p', evidence, 'note'));
}

renderAds();
