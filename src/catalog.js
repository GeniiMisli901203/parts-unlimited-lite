'use strict';

/** Каталог учебного магазина. Хранится в памяти: лаба про конвейер, а не про базу данных. */
const products = [
  { id: 1, name: 'Brake Pads Front', category: 'brakes', price: 89.99, stock: 12 },
  { id: 2, name: 'Brake Pads Rear', category: 'brakes', price: 79.99, stock: 8 },
  { id: 3, name: 'Oil Filter', category: 'filters', price: 12.5, stock: 30 },
  { id: 4, name: 'Air Filter', category: 'filters', price: 24.0, stock: 15 },
  { id: 5, name: 'Synthetic Oil 5W-30', category: 'oil', price: 45.0, stock: 20 },
  { id: 6, name: 'Brake Fluid DOT4', category: 'brakes', price: 15.75, stock: 25 },
];

/**
 * Фильтрует каталог. Некорректные значения (NaN, отрицательная цена, пустые строки)
 * игнорируются, чтобы запрос не ронял сервер.
 * @param {{category?: string, maxPrice?: number, q?: string}} [filter]
 * @returns {typeof products}
 */
function filterProducts(filter = {}) {
  const { category, maxPrice, q } = filter || {};
  const hasMaxPrice =
    typeof maxPrice === 'number' && Number.isFinite(maxPrice) && maxPrice > 0;
  const needle = typeof q === 'string' ? q.trim().toLowerCase() : '';
  const wantedCategory =
    typeof category === 'string' ? category.trim().toLowerCase() : '';

  return products.filter((product) => {
    if (wantedCategory && product.category !== wantedCategory) return false;
    if (hasMaxPrice && product.price > maxPrice) return false;
    if (needle && !product.name.toLowerCase().includes(needle)) return false;
    return true;
  });
}

/**
 * @param {number} id
 * @returns {(typeof products)[number] | undefined}
 */
function getProduct(id) {
  return products.find((product) => product.id === Number(id));
}

module.exports = { products, filterProducts, getProduct };
