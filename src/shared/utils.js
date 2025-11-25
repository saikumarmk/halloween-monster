/**
 * Generate a unique ID
 */
export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Shuffle an array using Fisher-Yates algorithm
 */
export function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Randomly select n items from an array
 */
export function randomSelect(array, count) {
  const shuffled = shuffle(array);
  return shuffled.slice(0, count);
}

/**
 * Deep clone an object (for simple objects without functions)
 */
export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}



