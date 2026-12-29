/** Which groups change with which choices: a cheap key for keeping pieces that have not changed. */
export const bodyKey = (c, g) => { const b = [c.people, c.skin]; return `${g}/${({ head: [...b, c.figure, c.hair, c.hairColor, c.beard, c.eyes, c.mood, c.paint, c.paintColor], torso: [...b, c.figure, c.cloth], legs: [c.cloth], wings: [...b, c.paintColor] }[g] ?? b).join('.')}`; };
export const GROUPS = ['head', 'torso', 'arms', 'legs', 'hands', 'feet', 'tail', 'wings'];
