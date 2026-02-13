"use client";

import { useEffect, useState } from "react";

export default function StudentQuizzes() {
    const [quizzes, setQuizzes] = useState<any[]>([]);
    const className = localStorage.getItem("className"); // store at login

    useEffect(() => {
        const token = localStorage.getItem("token");

        fetch(`http://localhost:8080/api/student/quizzes/class/${className}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })
            .then(res => res.json())
            .then(data => setQuizzes(data))
            .catch(err => console.error(err));
    }, []);

    return (
        <div>
            <h1>Available Quizzes</h1>

            {quizzes.length === 0 ? (
                <p>No quizzes available</p>
            ) : (
                quizzes.map((quiz) => (
                    <div key={quiz.id} style={{border:"1px solid gray", padding:"10px", margin:"10px 0"}}>
                        <h3>{quiz.title}</h3>
                        <p>Class: {quiz.className}</p>
                        <button>Start Quiz</button>
                    </div>
                ))
            )}
        </div>
    );
}
