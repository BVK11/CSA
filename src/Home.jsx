import { useNavigate } from "react-router-dom";
import questions from "./questions.json";

export default function Home() {
  const navigate = useNavigate();

  const handleStartExam = () => {
    localStorage.removeItem("examState");
    navigate("/exam");
  };

  return (
    <div className="homePage">
      <div className="homeContainer">
        <div className="homeHeader">
          <h1>CSA Zurich Exam</h1>
          <p className="greeting">Professional Certification Test</p>
        </div>

        <div className="homeContent">
          <div className="examCard">
            <h2>1 to 200 Questions</h2>
            <div className="examDetails">
              <div className="detail">
                <span className="icon">📝</span>
                <p>200 Questions</p>
              </div>
              <div className="detail">
                <span className="icon">⏱️</span>
                <p>Unlimited Time</p>
              </div>
              <div className="detail">
                <span className="icon">✅</span>
                <p>60% Pass Score</p>
              </div>
            </div>
            <p className="examDescription">
              Test your knowledge on ServiceNow CSA certification. Answer all questions and see your score at the end.
            </p>
            <button className="startExamBtn" onClick={handleStartExam}>
              Start Exam
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
