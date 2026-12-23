/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Your own games and resources, shown at the top of a unit when it is opened.
 * To add one: put { name, about, url } in LIST, then add its key to each unit it suits in UNITS. */
(function () {
  const GAME = (id) => 'https://script.google.com/macros/s/' + id + '/exec';
  const PAGE = (page) => 'https://www.mistakes.cool/' + page;
  const LIST = {
    factorFrenzy: { name: 'Factor Frenzy', about: 'Catch every factor pair', url: GAME('AKfycbwBqvQRMfUxQKpWWBlxk1b2R9FtodUxQcrGbiIsEP1Z_aX9rH4x17btb3z9zQZqyn8C') },
    sliceRush: { name: 'Slice Rush', about: 'Compare and convert pizza fractions', url: GAME('AKfycbwykDVjh9Pc3pw5GQY6DhmNKuFWe6AzH-Xax8lLEN5yY7fBSsGojE4RkvB-lG12RLHc') },
    doubleTrouble: { name: 'Double Trouble', about: 'Double and halve in 60 seconds', url: GAME('AKfycbygwx3rQKWKWp6ByEJlJFqozIY1W-R_RjNmSUs8CMLA8eftz2-SmrO-Xo4cfZ5VnSSV') },
    splitSecond: { name: 'Split Second', about: 'Race through the divisibility rules', url: GAME('AKfycbxMBMh9AjHlG7-EgBzS2zxQ3B6PP_NwMuNz4ZBn6VuWgBM7hMN9aqhNTZaHZEvfDN4adQ') },
    handsOn: { name: 'Hands On', about: 'Read and set the clock', url: GAME('AKfycbwAzssLTDoNUnAWyfH41_trVUwa8JNQaIyA2Y5XcvDIN5WfA66EJnczrB8yY57mirKHkg') },
    pileUp: { name: 'Pile Up', about: 'Two minutes of Pythagoras. You need a calculator', url: GAME('AKfycbwwCq07nXoaaaljR0ErEWGd3vTEL-2eTaZwed2ZjbkrD03ZOhliFOY5H80GKysiur-FbA') },
    romanRumble: { name: 'Roman Rumble', about: 'Roman numerals in the arena', url: GAME('AKfycbzlRgxP6U65HitIYXbtAif_9AB79r2ZecZ5jcQAdJd81dssejIOPLf4rDd6_qdzw1cKyQ') },
    rotational: { name: 'Rotational Symmetry', about: 'Turn tracing paper to find the order', url: PAGE('rotational-symmetry') },
    slicePractice: { name: 'Slice Rush Practice', about: 'The fraction questions with no timer', url: PAGE('slice-rush-practice') },
    fractionWalls: { name: 'Fraction Walls', about: 'Shade and line up equivalent fractions', url: PAGE('fraction-walls') },
    frogJump: { name: 'Frog Jump Time', about: 'Find the time between two clocks', url: PAGE('frog-jump-time') },
    stringArt: { name: 'String Art', about: 'Join points on a circle to make patterns', url: PAGE('string-art') },
    desmos: { name: 'Desmos graphs by pupils', about: 'Pictures made from lines and curves', url: PAGE('desmos') },
  };
  const UNITS = {
    '5.01': ['romanRumble'],
    '5.02': ['factorFrenzy', 'doubleTrouble'],
    '5.03': ['handsOn', 'frogJump'],
    '5.04': ['sliceRush', 'slicePractice', 'fractionWalls'],
    '5.05': ['rotational'],
    '5.08': ['factorFrenzy', 'splitSecond', 'stringArt'],
    '5.10': ['fractionWalls'],
    '7.09': ['factorFrenzy', 'splitSecond'],
    '8.02': ['desmos'],
    '8.03': ['pileUp'],
    '8.08': ['desmos'],
  };
  window.UNIT_LINKS = Object.fromEntries(Object.entries(UNITS).map(([u, keys]) => [u, keys.map((k) => LIST[k])]));
})();
