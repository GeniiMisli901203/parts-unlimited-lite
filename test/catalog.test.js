'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { products, filterProducts, getProduct } = require('../src/catalog');

test('в каталоге шесть товаров', () => {
  assert.equal(products.length, 6);
});

test('фильтр по категории возвращает только эту категорию', () => {
  const brakes = filterProducts({ category: 'brakes' });
  assert.equal(brakes.length, 3);
  assert.ok(brakes.every((p) => p.category === 'brakes'));
});

test('фильтр по максимальной цене отбрасывает дорогие товары', () => {
  const cheap = filterProducts({ maxPrice: 100 });
  assert.ok(cheap.length > 0);
  assert.ok(cheap.every((p) => p.price <= 100));
  assert.equal(filterProducts({ maxPrice: 20 }).length, 2);
});

test('поиск по названию не зависит от регистра', () => {
  const found = filterProducts({ q: 'PAD' });
  assert.equal(found.length, 2);
  assert.ok(found.every((p) => p.name.toLowerCase().includes('pad')));
});

test('пустой фильтр возвращает весь каталог', () => {
  assert.deepEqual(filterProducts({}), products);
});

test('нечисловая максимальная цена игнорируется, а не роняет сервер', () => {
  const result = filterProducts({ maxPrice: Number('abc') });
  assert.equal(result.length, products.length);
});

test('отрицательная максимальная цена игнорируется', () => {
  assert.equal(filterProducts({ maxPrice: -1 }).length, products.length);
});

test('пустой результат фильтра — это пустой массив', () => {
  assert.deepEqual(filterProducts({ q: 'zzz' }), []);
});

test('getProduct находит товар по id и возвращает undefined для чужого id', () => {
  assert.equal(getProduct(1).id, 1);
  assert.equal(getProduct(9999), undefined);
});
