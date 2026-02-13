"use client";

import { useState } from "react";
import QuizForm from "@/Components/QuizForm";
import QuizList from "@/Components/QuizList";


export default function AdminQuizPage() {
    const [refresh, setRefresh] = useState(false);

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">
                Admin Quiz Management
            </h1>

            <QuizForm onCreated={() => setRefresh(!refresh)} />

            <div className="mt-10">
                <QuizList refresh={refresh} />
            </div>
        </div>
    );
}
