import { expect, it } from 'vitest';
import { ageAt } from './forms';

const today = new Date(2026, 5, 15);

it.each([
	['2008-06-15', 18],
	['2008-06-16', 17],
	['2008-07-01', 17],
	['2008-05-30', 18],
])(
	'quien nació el %s tiene %i años el 15 de junio de 2026',
	(birthDate, age) => {
		expect(ageAt(birthDate, today)).toBe(age);
	},
);

it('sin fecha no hay edad', () => {
	expect(ageAt('', today)).toBeNaN();
});
