"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from "./admin.module.css";

export default function AdminDashboard() {
    const router = useRouter();

    useEffect(() => {
        const role = localStorage.getItem("role");

        if (role !== "ADMIN") {
            router.push("/");
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        router.push("/");
    };

    return (
        <div className={styles.container}>
            <div className={styles.sidebar}>
                <h2>Admin Panel</h2>

                <ul className={styles.menu}>
                    <li>Admin Management</li>
                    <li>Student Onboarding</li>
                    <li>Syllabus Management</li>
                    <li>Quiz Management</li>
                </ul>

                <button className={styles.logoutBtn} onClick={handleLogout}>
                    Logout
                </button>
            </div>

            <div className={styles.content}>
                <h1>Admin Management</h1>
                <p> Manage your team of content managers and editors.</p>
            </div>
        </div>
    );
}