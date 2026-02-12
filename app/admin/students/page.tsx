"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./studentpage.module.css";

interface Student {
    id: number;
    fullName: string;
    email: string;
    className: string;
    schoolName: string;
    createdAt: string;
}

export default function StudentOnboardingPage() {
    const router = useRouter();
    const [students, setStudents] = useState<Student[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        password: "",
        className: "",
        schoolName: "",
    });
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const BACKEND_URL = "http://localhost:8090/api/admin/students";

    // Admin check + fetch students
    useEffect(() => {
        const role = localStorage.getItem("role");
        const token = localStorage.getItem("token");
        if (role !== "ADMIN" || !token) {
            router.push("/"); // redirect if not admin or no token
        } else {
            fetchStudents();
        }
    }, []);

    // Safe fetch with JWT, handles JSON or text
    const safeFetch = async (url: string, options?: RequestInit) => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(url, {
                ...options,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token ? `Bearer ${token}` : "",
                    ...(options?.headers || {}),
                },
            });

            const contentType = res.headers.get("content-type") || "";
            let data: any = null;

            if (contentType.includes("application/json")) {
                data = await res.json();
            } else {
                const text = await res.text();
                if (text) data = text;
            }

            return { res, data };
        } catch (err) {
            console.error(err);
            return { res: null, data: null };
        }
    };

    // Fetch all students
    const fetchStudents = async () => {
        const { res, data } = await safeFetch(BACKEND_URL);
        if (!res) return console.error("Fetch students failed: no response");
        if (!res.ok) return console.error("Fetch students failed:", data);
        if (!Array.isArray(data)) return console.warn("No students yet or invalid data", data);
        setStudents(data);
    };

    // Search students
    const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
        const { res, data } = await safeFetch(`${BACKEND_URL}/search?name=${e.target.value}`);
        if (!res || !res.ok) return;
        if (!Array.isArray(data)) return;
        setStudents(data);
    };

    // Handle form input
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Add student
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        const { res, data } = await safeFetch(`${BACKEND_URL}/add`, {
            method: "POST",
            body: JSON.stringify(formData),
        });

        if (!res) return setError("Server not reachable");
        if (!res.ok) return setError(typeof data === "string" ? data : "Failed to add student");

        setSuccess("Student onboarded successfully");
        setFormData({ fullName: "", email: "", password: "", className: "", schoolName: "" });
        fetchStudents();
    };

    // Delete student
    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this student?")) return;

        const { res, data } = await safeFetch(`${BACKEND_URL}/delete/${id}`, { method: "DELETE" });

        if (!res) return alert("Server not reachable");
        if (!res.ok) return alert(typeof data === "string" ? data : "Delete failed");

        fetchStudents();
    };

    return (
        <div className={styles.container}>
            <h1>Student Onboarding</h1>
            <p>Create student accounts and manage access credentials.</p>

            <div className={styles.wrapper}>
                {/* Left: Add Student Form */}
                <div className={styles.left}>
                    <h2>Add New Student</h2>
                    <form onSubmit={handleSubmit} className={styles.form}>
                        <label>Full Name</label>
                        <input
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            placeholder="Enter student name"
                            required
                        />
                        <label>Email Address</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="student@email.com"
                            required
                        />
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Create password"
                            required
                        />
                        <label>Class</label>
                        <input
                            type="text"
                            name="className"
                            value={formData.className}
                            onChange={handleChange}
                            placeholder="Class 10"
                            required
                        />
                        <label>School Name</label>
                        <input
                            type="text"
                            name="schoolName"
                            value={formData.schoolName}
                            onChange={handleChange}
                            placeholder="Enter school name"
                            required
                        />
                        <small>Login credentials will be sent to the student's email automatically.</small>

                        {error && <p className={styles.error}>{error}</p>}
                        {success && <p className={styles.success}>{success}</p>}

                        <button type="submit">Create & Send Credentials</button>
                    </form>
                </div>

                {/* Right: Onboarded Students Table */}
                <div className={styles.right}>
                    <h2>Onboarded Students ({students.length})</h2>
                    <input
                        type="text"
                        placeholder="Search students..."
                        value={searchTerm}
                        onChange={handleSearch}
                        className={styles.search}
                    />
                    <table className={styles.table}>
                        <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Class</th>
                            <th>School</th>
                            <th>Onboarded</th>
                            <th>Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {students.map((s) => (
                            <tr key={s.id}>
                                <td>{s.fullName}</td>
                                <td>{s.email}</td>
                                <td>{s.className}</td>
                                <td>{s.schoolName}</td>
                                <td>{new Date(s.createdAt).toLocaleDateString()}</td>
                                <td>
                                    <button className={styles.deleteBtn} onClick={() => handleDelete(s.id)}>
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {students.length === 0 && (
                            <tr>
                                <td colSpan={6} style={{ textAlign: "center" }}>
                                    No students found
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
