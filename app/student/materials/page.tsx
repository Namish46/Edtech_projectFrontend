"use client";

import { useEffect, useState } from "react";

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
    uploadedAt: string;
}

export default function MaterialsPage() {
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [selectedSubject, setSelectedSubject] = useState("All");
    const [materials, setMaterials] = useState<MaterialDTO[]>([]);
    const [studentClass, setStudentClass] = useState("Class 9");
    const [searchTerm, setSearchTerm] = useState("");
    const token = localStorage.getItem("token") || "";
    const BACKEND_URL = "http://localhost:8090/api/student";

    useEffect(() => {
        fetchSubjects(studentClass);
    }, [studentClass]);

    useEffect(() => {
        if (selectedSubject) fetchMaterials(studentClass, selectedSubject);
    }, [selectedSubject, studentClass]);

    const fetchSubjects = async (cls: string) => {
        try {
            const res = await fetch(`${BACKEND_URL}/subjects?className=${cls}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            setSubjects([{ id: 0, name: "All" }, ...data]);
            setSelectedSubject("All");
        } catch (err) {
            console.error(err);
        }
    };

    const fetchMaterials = async (cls: string, subject: string) => {
        try {
            const url =
                subject === "All"
                    ? `${BACKEND_URL}/materials?className=${cls}&subjectName=`
                    : `${BACKEND_URL}/materials?className=${cls}&subjectName=${encodeURIComponent(subject)}`;
            const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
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

    return (
        <div>
            <h1>Study Materials</h1>

            <label>
                Select Class:{" "}
                <select value={studentClass} onChange={(e) => setStudentClass(e.target.value)}>
                    <option value="Class 8">Class 8</option>
                    <option value="Class 9">Class 9</option>
                    <option value="Class 10">Class 10</option>
                    <option value="Class 11">Class 11</option>
                    <option value="Class 12">Class 12</option>
                </select>
            </label>

            <div style={{ margin: "10px 0" }}>
                <input
                    type="text"
                    placeholder="Search materials..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ padding: "5px", width: "50%" }}
                />
            </div>

            <div style={{ display: "flex", gap: "20px" }}>
                {/* Left panel: subjects */}
                <div style={{ width: "200px" }}>
                    <h3>Subjects</h3>
                    <ul style={{ listStyle: "none", padding: 0 }}>
                        {subjects.map((s) => (
                            <li
                                key={s.id}
                                style={{
                                    cursor: "pointer",
                                    fontWeight: s.name === selectedSubject ? "bold" : "normal",
                                    marginBottom: "5px",
                                }}
                                onClick={() => setSelectedSubject(s.name)}
                            >
                                {s.name}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Right panel: materials */}
                <div style={{ flex: 1 }}>
                    {filteredMaterials.length === 0 ? (
                        <p>No materials available.</p>
                    ) : (
                        <ul>
                            {filteredMaterials.map((m) => (
                                <li key={m.id} style={{ marginBottom: "10px" }}>
                                    <a
                                        href={`http://localhost:8090/files/${m.displayName}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        {m.displayName}
                                    </a>{" "}
                                    ({(m.size / 1024).toFixed(1)} KB) - {m.subjectName} -{" "}
                                    {new Date(m.uploadedAt).toLocaleDateString()}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}
