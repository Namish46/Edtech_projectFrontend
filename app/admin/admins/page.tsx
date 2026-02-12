"use client";

import { useEffect, useState } from "react";
import styles from "./AdminTable.module.css";
interface Admin {
    id: number;
    email: string;
    role: string;
}
export default function AdminManagement() {
    const [admins, setAdmins] = useState<Admin[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const fetchAdmins = async () => {
        const res = await fetch("http://localhost:8090/api/admins", {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await res.json();
        setAdmins(data);
    };

    useEffect(() =>{
        fetchAdmins();
    }, []);

    const handleAddAdmin = async () => {
        const res = await fetch("http://localhost:8090/api/admins", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
                email,
                password,
                confirmPassword,
            }),
        });
        if (res.ok) {
            setShowForm(false);
            setEmail("");
            setPassword("");
            setConfirmPassword("");
            fetchAdmins();
        } else {
            const error = await res.text();
            alert(error);
        }
    };
    const handleDelete = async (id: number) => {
        const res = await fetch(
            `http://localhost:8090/api/admins?adminId=${id}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );
        if (res.ok){
            fetchAdmins();
        }
    };
    return(
        <div>
            <div className={styles.header}>
                <h1>Admin Management</h1>
                <button className={styles.addBtn} onClick={() => {
                        setEmail("");
                        setPassword("");
                        setConfirmPassword("");
                        setShowForm(true);
                    }}>Add new Admin </button>
            </div>
            <table className={styles.table}>
                <thead>
                <tr>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Actions</th>
                </tr>
                </thead>
                <tbody>
                {admins.map((admin) => (
                    <tr key={admin.id}>
                        <td>{admin.email}</td>
                        <td>{admin.role}</td>
                        <td>
                            <button className={styles.deleteBtn} onClick={() => handleDelete(admin.id)}>Delete</button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>

            {showForm && (
                <div className={styles.modal}>
                    <div className={styles.formCard}>
                        <h2>Create Admin</h2>
                        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)}/>
                        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)}/>
                        <input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}/>
                        <button onClick={handleAddAdmin}>Create Account</button>
                        <button className={styles.cancelBtn} onClick={() => setShowForm(false)}>Cancel</button>
                    </div>
                </div>
            )}
        </div>
    );
}
