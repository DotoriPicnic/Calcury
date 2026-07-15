// Personal "save for later" list — device-local only, no global count involved.
const STORAGE_KEY = "calcury_saved_quizzes";

function readSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSaved(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Private browsing / quota exceeded — save state just won't persist.
  }
}

export function isSaved(quizId) {
  return readSaved().includes(quizId);
}

/** Toggles the saved state for a quiz and returns the new state. */
export function toggleSaved(quizId) {
  const saved = readSaved();
  const index = saved.indexOf(quizId);

  if (index === -1) {
    saved.push(quizId);
  } else {
    saved.splice(index, 1);
  }

  writeSaved(saved);
  return index === -1;
}
