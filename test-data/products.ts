export interface Product {
  readonly name: string;
  readonly price: string;
}

export const backpackQuantity = 1;

export const backpack: Product = {
  name: 'Sauce Labs Backpack',
  price: '$29.99',
};

export const products: readonly Product[] = [
  backpack,
  { name: 'Sauce Labs Bike Light', price: '$9.99' },
  { name: 'Sauce Labs Bolt T-Shirt', price: '$15.99' },
  { name: 'Sauce Labs Fleece Jacket', price: '$49.99' },
  { name: 'Sauce Labs Onesie', price: '$7.99' },
  { name: 'Test.allTheThings() T-Shirt (Red)', price: '$15.99' },
];
