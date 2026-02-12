"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function StudentDashboard() {
    const router = useRouter();

    useEffect(() => {
        const role = localStorage.getItem("role");

        if (role !== "STUDENT") {
            router.push("/");
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        router.push("/");
    };

    return (
        <div style={styles.container}>
            <div style={styles.sidebar}>
                <h2>Student Panel</h2>
                <ul style={styles.menu}>
                    <li>Quizzes</li>
                    <li>Study Materials</li>
                </ul>
                <button style={styles.logoutBtn} onClick={handleLogout}>
                    Logout
                </button>
            </div>

            <div style={styles.content}>
                <h1>Welcome Student 🎓</h1>
                <p>Select a section from the sidebar to continue learning.</p>
            </div>
        </div>
    );
}

const styles: any = {
    container: {
        display: "flex",
        height: "100vh",
        fontFamily: "Arial",
    },
    sidebar: {
        width: "250px",
        background: "#0f172a",
        color: "white",
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
    },
    menu: {
        listStyle: "none",
        padding: 0,
        lineHeight: "2.5",
        cursor: "pointer",
    },
    content: {
        flex: 1,
        padding: "40px",
        background: "#f8fafc",
    },
    logoutBtn: {
        padding: "10px",
        background: "#ef4444",
        color: "white",
        border: "none",
        cursor: "pointer",
        borderRadius: "5px",
    },
};
