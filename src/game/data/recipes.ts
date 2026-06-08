import { Recipe } from '../../types/game';

export const RECIPES: Record<string, Recipe> = {
  radish_soup: {
    id: 'radish_soup',
    name: '萝卜汤',
    ingredients: [
      { itemId: 'turnip', quantity: 2 },
    ],
    result: { itemId: 'radish_soup', quantity: 1 },
    description: '简单又暖胃的萝卜汤',
  },
  potato_salad: {
    id: 'potato_salad',
    name: '土豆沙拉',
    ingredients: [
      { itemId: 'potato', quantity: 2 },
    ],
    result: { itemId: 'potato_salad', quantity: 1 },
    description: '清爽可口的土豆沙拉',
  },
  strawberry_jam: {
    id: 'strawberry_jam',
    name: '草莓酱',
    ingredients: [
      { itemId: 'strawberry', quantity: 3 },
    ],
    result: { itemId: 'strawberry_jam', quantity: 1 },
    description: '香甜的草莓酱，可以涂抹面包',
  },
  tomato_soup: {
    id: 'tomato_soup',
    name: '番茄汤',
    ingredients: [
      { itemId: 'tomato', quantity: 2 },
    ],
    result: { itemId: 'tomato_soup', quantity: 1 },
    description: '浓郁香甜的番茄汤',
  },
  corn_bread: {
    id: 'corn_bread',
    name: '玉米面包',
    ingredients: [
      { itemId: 'corn', quantity: 2 },
    ],
    result: { itemId: 'corn_bread', quantity: 1 },
    description: '带有玉米香甜的面包',
  },
  pumpkin_pie: {
    id: 'pumpkin_pie',
    name: '南瓜派',
    ingredients: [
      { itemId: 'pumpkin', quantity: 2 },
    ],
    result: { itemId: 'pumpkin_pie', quantity: 1 },
    description: '秋季必吃的甜点',
  },
  carrot_cake: {
    id: 'carrot_cake',
    name: '胡萝卜蛋糕',
    ingredients: [
      { itemId: 'carrot', quantity: 2 },
    ],
    result: { itemId: 'carrot_cake', quantity: 1 },
    description: '营养又美味的蛋糕',
  },
  stir_fry: {
    id: 'stir_fry',
    name: '炒时蔬',
    ingredients: [
      { itemId: 'cabbage', quantity: 1 },
      { itemId: 'carrot', quantity: 1 },
    ],
    result: { itemId: 'stir_fry', quantity: 1 },
    description: '简单的家常菜',
  },
  fish_soup: {
    id: 'fish_soup',
    name: '鱼汤',
    ingredients: [
      { itemId: 'carp', quantity: 1 },
    ],
    result: { itemId: 'fish_soup', quantity: 1 },
    description: '鲜美的鱼汤，恢复体力',
  },
  mixed_salad: {
    id: 'mixed_salad',
    name: '混合沙拉',
    ingredients: [
      { itemId: 'tomato', quantity: 1 },
      { itemId: 'cabbage', quantity: 1 },
    ],
    result: { itemId: 'potato_salad', quantity: 1 },
    description: '健康的混合沙拉',
  },
  fruit_platter: {
    id: 'fruit_platter',
    name: '水果拼盘',
    ingredients: [
      { itemId: 'strawberry', quantity: 2 },
      { itemId: 'watermelon', quantity: 1 },
    ],
    result: { itemId: 'strawberry_jam', quantity: 1 },
    description: '丰盛的水果拼盘',
  },
};
