"use client";

import { useEffect, useState } from "react";

interface Option {
    id: number;
    questionNumber: number;
    questionText: string;
    optionText: string;
    correct: boolean;
}

interface Quiz {
    id: number;
    title: string;
    className: string;
    options: Option[];
}

interface QuizListProps {
    refresh: boolean;
}

export default function QuizList({ refresh }: QuizListProps) {
    const [quizzes, setQuizzes] = useState<Quiz[]>([]);

    const token =
        typeof window !== "undefined"
            ? localStorage.getItem("token")
            : null;

    const fetchQuizzes = async () => {
        if (!token) return;

        const response = await fetch(
            "http://localhost:8090/api/admin/quizzes",
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        if (response.ok) {
            const data = await response.json();
            setQuizzes(data);
        }
    };

    const deleteQuiz = async (id: number) => {
        if (!token) return;

        await fetch(
            `http://localhost:8090/api/admin/quizzes/${id}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        fetchQuizzes();
    };

    useEffect(() => {
        fetchQuizzes();
    }, [refresh]);

    return (
        <div>
            <h2 className="text-xl font-semibold mb-4">
                All Quizzes
            </h2>

            {quizzes.map((quiz) => (
                <div
                    key={quiz.id}
                    className="border p-4 mb-4 rounded shadow"
                >
                    <h3 className="font-bold text-lg">
                        {quiz.title}
                    </h3>
                    <p>Class: {quiz.className}</p>

                    <button
                        onClick={() => deleteQuiz(quiz.id)}
                        className="bg-red-500 text-white px-3 py-1 mt-2 rounded"
                    >
                        Delete
                    </button>
                </div>
            ))}
        </div>
    );
}
