// Tiny session state for an in-progress quiz attempt (in-memory only).

const session = {
  quizId: null,
  index: 0,
  score: 0,
  answers: []
};

export function startQuiz(quizId) {
  session.quizId = quizId;
  session.index = 0;
  session.score = 0;
  session.answers = [];
}

export function answerCurrent(quiz, value) {
  session.score += value;
  session.answers.push(value);
  session.index += 1;
  return session.index >= quiz.questions.length;
}

export function getSession() {
  return session;
}

export function resetSession() {
  session.quizId = null;
  session.index = 0;
  session.score = 0;
  session.answers = [];
}
