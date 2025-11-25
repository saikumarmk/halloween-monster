export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Simple seeded random number generator (mulberry32)
 * @param {string} seed - String seed to convert to number
 * @returns {function} Function that returns random numbers between 0 and 1
 */
function seededRandom(seed) {
  // Convert string seed to number hash
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash = hash & hash; // Convert to 32bit integer
  }
  
  return function() {
    hash = (hash + 0x6D2B79F5) | 0;
    let t = Math.imul(hash ^ (hash >>> 15), 1 | hash);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Shuffle an array
 * @param {Array} array - Array to shuffle
 * @param {string|null} seed - Optional seed for reproducible shuffle
 * @returns {Array} Shuffled array
 */
export function shuffle(array, seed = null) {
  const arr = [...array];
  const random = seed ? seededRandom(seed) : Math.random;
  
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function randomSelect(array, count) {
  const shuffled = shuffle(array);
  return shuffled.slice(0, count);
}

export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

