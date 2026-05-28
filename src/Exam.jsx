import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import questions from "./questions.json";

export default function Exam() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [marks, setMarks] = useState(0);
  const [examEnded, setExamEnded] = useState(false);
  const [answers, setAnswers] = useState({});

  // Load exam state from localStorage on component mount
  useEffect(() => {
    const savedState = localStorage.getItem("examState");
    if (savedState) {
      const state = JSON.parse(savedState);
      setCurrent(state.current);
      setSelected(state.selected);
      setSubmitted(state.submitted);
      setMarks(state.marks);
      setExamEnded(state.examEnded);
      setAnswers(state.answers);
    }
  }, []);

  // Save state to localStorage whenever any state changes
  useEffect(() => {
    const state = {
      current,
      selected,
      submitted,
      marks,
      examEnded,
      answers
    };
    localStorage.setItem("examState", JSON.stringify(state));
  }, [current, selected, submitted, marks, examEnded, answers]);

  // Prevent page unload/close during exam
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (!examEnded) {
        e.preventDefault();
        e.returnValue = "";
        return "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [examEnded]);

  const q = questions[current];

  const next = () => {
    if (current < questions.length - 1) {
      setCurrent(current + 1);
      setSelected(null);
      setSubmitted(false);
    } else {
      setExamEnded(true);
    }
  };

  const handleSubmit = () => {
    setSubmitted(true);
    const isCorrect = Array.isArray(q.answer)
      ? JSON.stringify(selected) === JSON.stringify(q.answer)
      : selected === q.answer;

    if (isCorrect) {
      setMarks(marks + 1);
    }
    setAnswers({
      ...answers,
      [current]: { selected, isCorrect }
    });
  };

  const handleBackToHome = () => {
    setCurrent(0);
    setSelected(null);
    setSubmitted(false);
    setMarks(0);
    setExamEnded(false);
    setAnswers({});
    localStorage.removeItem("examState");
    navigate("/");
  };

  const submitExam = () => {
    if (examEnded) return;
    // auto-submit current question if user selected but didn't submit
    if (!submitted && selected !== null) {
      handleSubmit();
    }
    setExamEnded(true);
  };

  if (!examEnded) {
    return (
      <>
        <aside className="sidebar">
          <h1>CSA Zurich Exam</h1>
          <div className="marksDisplay">
            <p>Marks: <span className="marksValue">{marks}/{questions.length}</span></p>
          </div>

          <div className="numbers">
            {questions.map((item, index) => (
              <button
                key={item.id}
                className={current === index ? "active" : answers[index] ? (answers[index].isCorrect ? "correct" : "wrong") : ""}
                onClick={() => {
                  setCurrent(index);
                  setSelected(null);
                  setSubmitted(false);
                }}
              >
                {item.id}
              </button>
            ))}
          </div>
        </aside>

        <main className="main">
          <div className="header">
            <h2>Question {q.id}</h2>
            <div className="headerRight">
              <span>{current + 1} / {questions.length}</span>
              <button className="submitExamBtn" onClick={submitExam}>Submit Exam</button>
            </div>
          </div>

          <div className="questionArea">
            <div className="question">
              {q.question}
            </div>

            <div className="options">
              {q.options.map((opt, index) => (
                <button
                  key={index}
                  disabled={submitted}
                  className={
                    submitted
                      ? index === q.answer || (Array.isArray(q.answer) && q.answer.includes(index))
                        ? "correct"
                        : selected === index
                          ? "wrong"
                          : ""
                      : selected === index
                        ? "selected"
                        : ""
                  }
                  onClick={() => setSelected(index)}
                >
                  <b>{String.fromCharCode(65 + index)}.</b> {opt}
                </button>
              ))}
            </div>

            {submitted && (
              <div className="answerBox">
                <h3>
                  {Array.isArray(q.answer)
                    ? JSON.stringify(selected) === JSON.stringify(q.answer)
                      ? "Correct ✅"
                      : "Incorrect ❌"
                    : selected === q.answer
                    ? "Correct ✅"
                    : "Incorrect ❌"}
                </h3>

                <div className="correctAnswerBox">
                  <p><strong>Correct Answer:</strong> {String.fromCharCode(65 + (Array.isArray(q.answer) ? q.answer[0] : q.answer))}. {q.options[Array.isArray(q.answer) ? q.answer[0] : q.answer]}</p>
                  {Array.isArray(q.answer) && q.answer.length > 1 && (
                    <p className="multipleAnswers">
                      <strong>Multiple Correct Answers:</strong> {q.answer.map(idx => `${String.fromCharCode(65 + idx)}`).join(", ")}
                    </p>
                  )}
                </div>

                <p><strong>Explanation:</strong></p>
                <p>{q.explanation}</p>

                <a href={q.doc} target="_blank" rel="noopener noreferrer">
                  Open Zurich Documentation
                </a>
              </div>
            )}
          </div>

          <div className="actions">
            {!submitted ? (
              <button
                disabled={selected === null}
                onClick={handleSubmit}
              >
                Submit
              </button>
            ) : (
              <button onClick={next}>
                {current < questions.length - 1 ? "Next" : "Finish"}
              </button>
            )}
          </div>
        </main>
      </>
    );
  } else {
    return (
      <div className="resultsScreen">
        <h1>Exam Completed!</h1>
        <div className="resultsBox">
          <h2>Your Results</h2>
          <div className="scoreDisplay">
            <p className="score">Total Marks: <span className="scoreValue">{marks}/{questions.length}</span></p>
            <p className="percentage">Percentage: <span className="percentageValue">{((marks / questions.length) * 100).toFixed(2)}%</span></p>
          </div>

          <div className="resultsSummary">
            <p className={marks >= questions.length * 0.8 ? "pass" : marks >= questions.length * 0.6 ? "average" : "fail"}>
              {marks >= questions.length * 0.8 ? "Excellent! You passed with distinction!" : marks >= questions.length * 0.6 ? "Good job! You passed!" : "You need more preparation."}
            </p>
          </div>

          <button className="restartBtn" onClick={handleBackToHome}>
            Back to Home
          </button>
        </div>
      </div>
    );
  }
}
