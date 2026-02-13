"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Subject {
    id: number;
    name: string;
}

interface MaterialDTO {
    id: number;
    subjectName: string;
    displayName: string;
    size: number;
    filePath: string;
}

export default function StudentLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();

    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState("");
    const [activeSection, setActiveSection] = useState<"quizzes" | "materials">("materials");
    const [studentClass, setStudentClass] = useState("Class 9");
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [selectedSubject, setSelectedSubject] = useState("");
    const [materials, setMaterials] = useState<MaterialDTO[]>([]);
    const [searchTerm, setSearchTerm] = useState("");

    const BACKEND_URL = "http://localhost:8090/api";

    /* ================= LOGIN CHECK ================= */
    useEffect(() => {
        const storedToken = localStorage.getItem("token") || "";
        const role = localStorage.getItem("role");

        if (!storedToken || role?.toUpperCase() !== "STUDENT") {
            router.push("/login");
        } else {
            setToken(storedToken);
            setLoading(false);
            fetchSubjects(studentClass, storedToken);
        }
    }, [studentClass]);

    /* ================= LOGOUT ================= */
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        router.push("/");
    };

    /* ================= FETCH SUBJECTS ================= */
    const fetchSubjects = async (cls: string, authToken: string) => {
        try {
            const res = await fetch(
                `${BACKEND_URL}/student/subjects?className=${cls}`,
                {
                    headers: { Authorization: `Bearer ${authToken}` },
                }
            );

            if (!res.ok) throw new Error("Failed to fetch subjects");

            const data = await res.json();
            setSubjects(data);

            if (data.length > 0) {
                setSelectedSubject(data[0].name);
                fetchMaterials(cls, data[0].name, authToken);
            } else {
                setSelectedSubject("");
                setMaterials([]);
            }
        } catch (err) {
            console.error(err);
            setSubjects([]);
            setMaterials([]);
        }
    };

    /* ================= FETCH MATERIALS ================= */
    const fetchMaterials = async (
        cls: string,
        subject: string,
        authToken: string
    ) => {
        try {
            const res = await fetch(
                `${BACKEND_URL}/student/materials?className=${cls}&subjectName=${encodeURIComponent(
                    subject
                )}`,
                {
                    headers: { Authorization: `Bearer ${authToken}` },
                }
            );

            if (!res.ok) throw new Error("Failed to fetch materials");

            const data = await res.json();
            setMaterials(data);
        } catch (err) {
            console.error(err);
            setMaterials([]);
        }
    };

    const filteredMaterials = materials.filter((m) =>
        m.displayName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <p style={{ padding: "20px" }}>Loading...</p>;

    return (
        <div style={styles.container}>
            {/* Sidebar */}
            <div style={styles.sidebar}>
                <div>
                    <h2>Student Panel</h2>
                    <ul style={styles.menu}>
                        <li
                            style={
                                activeSection === "quizzes"
                                    ? styles.activeMenu
                                    : styles.menuItem
                            }
                            onClick={() => setActiveSection("quizzes")}
                        >
                            Quizzes
                        </li>
                        <li
                            style={
                                activeSection === "materials"
                                    ? styles.activeMenu
                                    : styles.menuItem
                            }
                            onClick={() => setActiveSection("materials")}
                        >
                            Study Materials
                        </li>
                    </ul>
                </div>

                <button style={styles.logoutBtn} onClick={handleLogout}>
                    Logout
                </button>
            </div>

            {/* Content */}
            <div style={styles.content}>
                {activeSection === "quizzes" && (
                    <div>
                        <h1>Available Quizzes</h1>
                        <p>Practice sets curated for {studentClass}.</p>

                        <div style={styles.quizBox}>
                            Sample Quiz 1 • 15 Questions
                        </div>
                        <div style={styles.quizBox}>
                            Sample Quiz 2 • 10 Questions
                        </div>
                    </div>
                )}

                {activeSection === "materials" && (
                    <div>
                        <h1>Study Materials</h1>

                        <label>Select Class: </label>
                        <select
                            value={studentClass}
                            onChange={(e) => setStudentClass(e.target.value)}
                            style={styles.select}
                        >
                            <option value="Class 8">Class 8</option>
                            <option value="Class 9">Class 9</option>
                            <option value="Class 10">Class 10</option>
                            <option value="Class 11">Class 11</option>
                            <option value="Class 12">Class 12</option>
                        </select>

                        <div style={{ margin: "15px 0" }}>
                            <input
                                type="text"
                                placeholder="Search materials..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={styles.search}
                            />
                        </div>

                        <div style={{ display: "flex", gap: "30px" }}>
                            {/* Subjects */}
                            <div style={{ width: "200px" }}>
                                <h3>Subjects</h3>
                                <ul style={{ listStyle: "none", padding: 0 }}>
                                    {subjects.map((s) => (
                                        <li
                                            key={s.id}
                                            style={{
                                                cursor: "pointer",
                                                padding: "6px 0",
                                                fontWeight:
                                                    s.name === selectedSubject
                                                        ? "bold"
                                                        : "normal",
                                            }}
                                            onClick={() => {
                                                setSelectedSubject(s.name);
                                                fetchMaterials(
                                                    studentClass,
                                                    s.name,
                                                    token
                                                );
                                            }}
                                        >
                                            {s.name}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Materials */}
                            <div style={{ flex: 1 }}>
                                {filteredMaterials.length === 0 ? (
                                    <p>No materials available.</p>
                                ) : (
                                    filteredMaterials.map((m) => (
                                        <div key={m.id} style={styles.card}>
                                            <h4>{m.displayName}</h4>
                                            <p>{m.subjectName}</p>
                                            <p>
                                                {(m.size / 1024).toFixed(1)} KB
                                            </p>
                                            <a
                                                href={`http://localhost:8090/files/${m.displayName}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                style={styles.downloadLink}
                                            >
                                                Download
                                            </a>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {children}
            </div>
        </div>
    );
}

const PRIMARY = "#1e293b";
const ACCENT = "#3b82f6";
const LIGHT = "#f1f5f9";

const styles: any = {
    container: { display: "flex", height: "100vh", fontFamily: "Arial" },

    sidebar: {
        width: "250px",
        background: PRIMARY,
        color: "white",
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
    },

    menu: { listStyle: "none", padding: 0, lineHeight: "2.5" },

    menuItem: {
        cursor: "pointer",
    },

    activeMenu: {
        fontWeight: "bold",
        color: ACCENT,
        cursor: "pointer",
    },

    content: {
        flex: 1,
        padding: "40px",
        background: LIGHT,
        overflowY: "auto",
    },

    logoutBtn: {
        padding: "10px",
        background: "#ef4444",
        color: "white",
        border: "none",
        cursor: "pointer",
        borderRadius: "6px",
    },

    quizBox: {
        border: "1px solid #e2e8f0",
        padding: "15px",
        marginBottom: "15px",
        borderRadius: "8px",
        background: "white",
        boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
    },

    card: {
        border: "1px solid #e2e8f0",
        padding: "15px",
        marginBottom: "15px",
        borderRadius: "8px",
        background: "white",
        boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
    },

    search: {
        padding: "8px",
        width: "50%",
        borderRadius: "6px",
        border: "1px solid #ccc",
    },

    select: {
        padding: "6px",
        marginLeft: "10px",
        borderRadius: "6px",
    },

    downloadLink: {
        color: ACCENT,
        textDecoration: "none",
        fontWeight: "bold",
    },
};
