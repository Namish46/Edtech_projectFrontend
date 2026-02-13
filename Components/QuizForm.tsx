"use client";

import { useState } from "react";

interface QuestionOption {
    questionNumber: number;
    questionText: string;
    optionText: string;
    correct: boolean;
}

interface QuizFormProps {
    onCreated: () => void;
}

export default function QuizForm({ onCreated }: QuizFormProps) {
    const [title, setTitle] = useState("");
    const [className, setClassName] = useState("");
    const [questions, setQuestions] = useState<QuestionOption[]>([
        {
            questionNumber: 1,
            questionText: "",
            optionText: "",
            correct: false,
        },
    ]);

    const token =
        typeof window !== "undefined"
            ? localStorage.getItem("token")
            : null;

    const addOption = () => {
        setQuestions([
            ...questions,
            {
                questionNumber: questions.length + 1,
                questionText: "",
                optionText: "",
                correct: false,
            },
        ]);
    };

    const handleChange = (
        index: number,
        field: keyof QuestionOption,
        value: string | number | boolean
    ) => {
        const updated = [...questions];
        updated[index] = {
            ...updated[index],
            [field]: value,
        };
        setQuestions(updated);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!token) {
            alert("No token found. Please login again.");
            return;
        }

        const response = await fetch(
            "http://localhost:8090/api/admin/quizzes",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    title,
                    className,
                    options: questions,
                }),
            }
        );

        if (response.ok) {
            alert("Quiz Created Successfully!");
            setTitle("");
            setClassName("");
            setQuestions([
                {
                    questionNumber: 1,
                    questionText: "",
                    optionText: "",
                    correct: false,
                },
            ]);
            onCreated();
        } else {
            alert("Error creating quiz");
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-4 border p-6 rounded shadow"
        >
            <h2 className="text-lg font-semibold">Create Quiz</h2>

            <input
                type="text"
                placeholder="Quiz Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="border p-2 w-full rounded"
                required
            />

            <input
                type="text"
                placeholder="Class Name"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="border p-2 w-full rounded"
                required
            />

            {questions.map((q, index) => (
                <div
                    key={index}
                    className="border p-4 rounded space-y-2"
                >
                    <input
                        type="number"
                        placeholder="Question Number"
                        value={q.questionNumber}
                        onChange={(e) =>
                            handleChange(
                                index,
                                "questionNumber",
                                Number(e.target.value)
                            )
                        }
                        className="border p-2 w-full rounded"
                    />

                    <input
                        type="text"
                        placeholder="Question Text"
                        value={q.questionText}
                        onChange={(e) =>
                            handleChange(
                                index,
                                "questionText",
                                e.target.value
                            )
                        }
                        className="border p-2 w-full rounded"
                    />

                    <input
                        type="text"
                        placeholder="Option Text"
                        value={q.optionText}
                        onChange={(e) =>
                            handleChange(
                                index,
                                "optionText",
                                e.target.value
                            )
                        }
                        className="border p-2 w-full rounded"
                    />

                    <label className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={q.correct}
                            onChange={(e) =>
                                handleChange(
                                    index,
                                    "correct",
                                    e.target.checked
                                )
                            }
                        />
                        Correct Option
                    </label>
                </div>
            ))}

            <button
                type="button"
                onClick={addOption}
                className="bg-gray-300 px-4 py-2 rounded"
            >
                Add Option
            </button>

            <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded"
            >
                Create Quiz
            </button>
        </form>
    );
}
