"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./Login.module.css";

export default function LoginPage() {
    const router = useRouter();
    const [role, setRole] = useState("ADMIN");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [forgotEmail, setForgotEmail] = useState("");
    const [forgotSuccess, setForgotSuccess] = useState("");
    const [showForgot, setShowForgot] = useState(false);

    const handleLogin = async () => {
        try {
            setError("");
            const response = await fetch("http://localhost:8090/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, role }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Login failed");

            localStorage.setItem("token", data.token);
            localStorage.setItem("role", data.role);

            router.push(data.role === "ADMIN" ? "/admin" : "/student");
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleForgotPassword = async () => {
        try {
            setError("");
            setForgotSuccess("");
            const res = await fetch("http://localhost:8090/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: forgotEmail, role }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Request failed");
            setForgotSuccess("Check your email for password reset link!");
        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.leftSection}>
                <h1 className={styles.brandTitle}>CBSE AI EdTech</h1>
                <h2 className={styles.subtitle}>
                    Your AI-Powered Journey Starts Here.
                </h2>
                <p className={styles.description}>
                    Access personalized CBSE curriculum, interactive quizzes, and
                    AI-driven study materials tailored for Classes 8–12.
                </p>
            </div>

            <div className={styles.rightSection}>
                <div className={styles.card}>
                    <h2 className={styles.loginTitle}>Login</h2>
                    <div className={styles.toggleContainer}>
                        <button
                            className={role === "ADMIN" ? styles.activeBtn : styles.btn}
                            onClick={() => setRole("ADMIN")}
                        >
                            Admin
                        </button>
                        <button
                            className={role === "STUDENT" ? styles.activeBtn : styles.btn}
                            onClick={() => setRole("STUDENT")}
                        >
                            Student
                        </button>
                    </div>

                    <input
                        type="email"
                        placeholder="Email"
                        className={styles.input}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        className={styles.input}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    {error && <p className={styles.error}>{error}</p>}
                    <button className={styles.loginBtn} onClick={handleLogin}>
                        Login
                    </button>

                    <p
                        style={{ cursor: "pointer", marginTop: "10px", color: "blue" }}
                        onClick={() => setShowForgot(!showForgot)}
                    >
                        Forgot Password?
                    </p>

                    {showForgot && (
                        <div style={{ marginTop: "10px" }}>
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className={styles.input}
                                value={forgotEmail}
                                onChange={(e) => setForgotEmail(e.target.value)}
                            />
                            <button onClick={handleForgotPassword} className={styles.loginBtn}>
                                Send Reset Link
                            </button>
                            {forgotSuccess && <p style={{ color: "green" }}>{forgotSuccess}</p>}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
