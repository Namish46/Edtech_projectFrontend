"use client";

import { useEffect, useState } from "react";
import styles from "./syllabus.module.css";

interface Subject {
    id: number;
    name: string;
}

interface MaterialDTO {
    id?: number; // optional now
    subjectName: string;
    fileName: string;
    size: string;
    uploadedAt?: string;
}

export default function SyllabusManagement() {
    const [classes] = useState([
        "Class 8",
        "Class 9",
        "Class 10",
        "Class 11",
        "Class 12",
    ]);
    const [selectedClass, setSelectedClass] = useState("Class 8");
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [selectedSubject, setSelectedSubject] = useState("");
    const [materials, setMaterials] = useState<MaterialDTO[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [showAddSubject, setShowAddSubject] = useState(false);
    const [showUploadMaterial, setShowUploadMaterial] = useState(false);
    const [newSubject, setNewSubject] = useState("");
    const [newMaterial, setNewMaterial] = useState({
        subjectName: "",
        file: null as File | null,
    });
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const BACKEND_URL = "http://localhost:8090/api/admin/syllabus";
    const token = localStorage.getItem("token") || "";

    // Safe fetch with JWT auth
    const safeFetch = async (url: string, options?: RequestInit) => {
        try {
            const res = await fetch(url, {
                ...options,
                headers: {
                    Authorization: `Bearer ${token}`,
                    ...(options?.headers || {}),
                },
            });
            const contentType = res.headers.get("content-type") || "";
            let data: any = null;
            if (contentType.includes("application/json")) data = await res.json();
            else data = await res.text();
            return { res, data };
        } catch (err) {
            console.error(err);
            return { res: null, data: null };
        }
    };

    // Fetch subjects
    const fetchSubjects = async (cls: string) => {
        const { res, data } = await safeFetch(
            `${BACKEND_URL}/subjects?className=${encodeURIComponent(cls)}`
        );
        if (!res || !res.ok) return;
        setSubjects(data);
        if (data.length > 0) {
            setSelectedSubject(data[0].name);
            fetchMaterials(cls, data[0].name);
        } else {
            setSelectedSubject("");
            setMaterials([]);
        }
    };

    // Fetch materials
    const fetchMaterials = async (cls: string, subject?: string) => {
        const { res, data } = await safeFetch(
            `${BACKEND_URL}/materials?className=${encodeURIComponent(cls)}`
        );
        if (!res || !res.ok) {
            setMaterials([]);
            return;
        }

        // Map backend DTO -> frontend
        const safeData = (data || []).map((m: any) => ({
            id: m.id,
            subjectName: m.subjectName || "Unknown",
            fileName: m.displayName || "Unnamed file",
            size: formatFileSize(m.size || 0),
            uploadedAt: formatDate(m.uploadedAt),
        }));

        if (subject)
            setMaterials(
                safeData.filter((m: { subjectName: string }) => m.subjectName === subject)
            );
        else setMaterials(safeData);
    };

    useEffect(() => {
        fetchSubjects(selectedClass);
    }, [selectedClass]);

    // Format helpers
    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
        return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    };

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return "";
        const d = new Date(dateStr);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
            2,
            "0"
        )}-${String(d.getDate()).padStart(2, "0")}`;
    };

    // Add Subject
    const handleAddSubject = async () => {
        if (!newSubject) return setError("Enter subject name");
        const { res, data } = await safeFetch(
            `${BACKEND_URL}/subjects?className=${encodeURIComponent(
                selectedClass
            )}&subjectName=${encodeURIComponent(newSubject)}`,
            { method: "POST" }
        );
        if (!res || !res.ok) return setError(typeof data === "string" ? data : "Failed to add subject");
        setSubjects([...subjects, data]);
        setNewSubject("");
        setShowAddSubject(false);
    };

    // Upload material
    const handleUploadMaterial = async () => {
        if (!newMaterial.subjectName || !newMaterial.file)
            return setError("Select subject and file");
        const formData = new FormData();
        formData.append("className", selectedClass);
        formData.append("subjectName", newMaterial.subjectName);
        formData.append("file", newMaterial.file);

        const { res, data } = await safeFetch(`${BACKEND_URL}/materials/upload`, {
            method: "POST",
            body: formData,
        });
        if (!res || !res.ok)
            return setError(typeof data === "string" ? data : "Failed to upload material");

        setSuccess("Material uploaded successfully");
        fetchMaterials(selectedClass, newMaterial.subjectName); // fetch **before reset**
        setNewMaterial({ subjectName: "", file: null });
        setShowUploadMaterial(false);
    };

    // Delete material by name
    const handleDeleteMaterial = async (m: MaterialDTO) => {
        if (!confirm(`Are you sure you want to delete "${m.fileName}"?`)) return;

        const { res, data } = await safeFetch(
            `${BACKEND_URL}/materials/delete?className=${encodeURIComponent(
                selectedClass
            )}&subjectName=${encodeURIComponent(m.subjectName)}&fileName=${encodeURIComponent(
                m.fileName
            )}`,
            { method: "DELETE" }
        );

        if (!res || !res.ok) return alert(typeof data === "string" ? data : "Delete failed");

        setMaterials((prev) => prev.filter((mat) => mat.fileName !== m.fileName));
    };

    const filteredMaterials = materials.filter((m) =>
        m.fileName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className={styles.container}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h1>Syllabus Management</h1>
                <div className={styles.topButtons}>
                    <button onClick={() => setShowAddSubject(true)}>Add Subject</button>
                    <button onClick={() => setShowUploadMaterial(true)}>Upload Material</button>
                </div>
            </div>
            <p>Manage curriculum subjects and study materials for Class 8-12.</p>

            {showAddSubject && (
                <div className={styles.modal}>
                    <h3>Add Subject for {selectedClass}</h3>
                    <input
                        type="text"
                        value={newSubject}
                        placeholder="Subject Name"
                        onChange={(e) => setNewSubject(e.target.value)}
                    />
                    <div className={styles.modalActions}>
                        <button onClick={handleAddSubject}>Add</button>
                        <button onClick={() => setShowAddSubject(false)}>Cancel</button>
                    </div>
                </div>
            )}

            {showUploadMaterial && (
                <div className={styles.modal}>
                    <h3>Upload Material for {selectedClass}</h3>
                    <select
                        value={newMaterial.subjectName}
                        onChange={(e) => setNewMaterial({ ...newMaterial, subjectName: e.target.value })}
                    >
                        <option value="">Select Subject</option>
                        {subjects.map((s) => (
                            <option key={s.id} value={s.name}>
                                {s.name}
                            </option>
                        ))}
                    </select>
                    <input
                        type="file"
                        onChange={(e) => setNewMaterial({ ...newMaterial, file: e.target.files?.[0] || null })}
                    />
                    <div className={styles.modalActions}>
                        <button onClick={handleUploadMaterial}>Upload</button>
                        <button onClick={() => setShowUploadMaterial(false)}>Cancel</button>
                    </div>
                </div>
            )}

            <div className={styles.wrapper}>
                <div className={styles.left}>
                    <h3>Classes</h3>
                    <ul className={styles.classes}>
                        {classes.map((cls) => (
                            <li
                                key={cls}
                                className={cls === selectedClass ? styles.activeClass : ""}
                                onClick={() => setSelectedClass(cls)}
                            >
                                {cls}
                            </li>
                        ))}
                    </ul>

                    <h3>{selectedClass} Subjects</h3>
                    <ul className={styles.subjects}>
                        {subjects.map((s) => (
                            <li
                                key={s.id}
                                className={s.name === selectedSubject ? styles.activeSubject : ""}
                                onClick={() => {
                                    setSelectedSubject(s.name);
                                    fetchMaterials(selectedClass, s.name);
                                }}
                            >
                                {s.name}
                            </li>
                        ))}
                    </ul>
                </div>

                <div className={styles.right}>
                    <h3>
                        {selectedClass} - {selectedSubject} Materials
                    </h3>
                    <input
                        type="text"
                        placeholder="Search materials..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={styles.search}
                    />
                    <table className={styles.table}>
                        <thead>
                        <tr>
                            <th>Subject</th>
                            <th>File Name</th>
                            <th>Size</th>
                            <th>Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredMaterials.map((m, index) => (
                            <tr key={`${m.fileName}-${index}`}>
                                <td>{m.subjectName}</td>
                                <td>{m.fileName}</td>
                                <td>{m.size}</td>
                                <td>
                                    <button onClick={() => handleDeleteMaterial(m)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
