import classic from '../assets/stand/sp-classic.jpg';
import beta from '../assets/stand/sp-beta.jpg';
import part4 from '../assets/stand/sp-part4.png';
import part6 from '../assets/stand/sp-part6.png';
import gold from '../assets/stand/gold-experience.jpg';
import fullbody from '../assets/stand/sp-001-fullbody.png';
import type { CategoryKey } from './categories';

/** 替身图鉴：南方公园画风的白金之星各形态，只在页脚、栏目页头、关于页和 404 出现 */
export const STANDS = {
  classic: { img: classic, name: '白金之星', form: '初代' },
  beta: { img: beta, name: '白金之星', form: 'beta' },
  part4: { img: part4, name: '白金之星', form: '第四部' },
  part6: { img: part6, name: '白金之星', form: '第六部' },
  gold: { img: gold, name: '黄金体验', form: '' },
} as const;

export const SP_FULLBODY = fullbody;

/** 每个栏目配一个形态：数据栏目用皱眉的第六部，盯着口径 */
export const CATEGORY_STAND: Record<CategoryKey, keyof typeof STANDS> = {
  agent: 'beta',
  data: 'part6',
  tools: 'classic',
  photo: 'part4',
};
