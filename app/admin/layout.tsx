"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import styles from "./admin.module.css";
export default function AdminLayout({children,}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const [loading, setLoading] = useState(true);
    useEffect(() =>{
        const role = localStorage.getItem("role");
        if (role !== "ADMIN") {
            router.push("/");
        } else {
            setLoading(false);
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        router.push("/");
    };
    if (loading) return null;
    return (
        <div className={styles.container}>
            <div className={styles.sidebar}>
                <h2> CBSE Admin</h2>
                <ul className={styles.menu}>
                    <li
                        className={pathname === "/admin" ? styles.active : ""}
                        onClick={() => router.push("/admin")}
                    >
                        Dashboard
                    </li>
                    <li
                        className={pathname === "/admin/admins" ? styles.active : ""}
                        onClick={() => router.push("/admin/admins")}
                    >
                        Admin Management
                    </li>
                    <li
                        className={pathname === "/admin/students" ? styles.active : ""}
                        onClick={() => router.push("/admin/students")}
                    >
                        Student Onboarding
                    </li>
                    <li
                        className={pathname === "/admin/syllabus" ? styles.active : ""}
                        onClick={() => router.push("/admin/syllabus")}
                    >
                        Syllabus Management
                    </li>

                    <li
                        className={pathname === "/admin/quiz" ? styles.active : ""}
                        onClick={() => router.push("/admin/quizzes")}
                    >
                        Quiz Management
                    </li>

                </ul>


                <button className={styles.logoutBtn} onClick={handleLogout}>Logout</button>
            </div>

            <div className={styles.main}>
                {/* Navbar */}
                <div className={styles.navbar}>
                    <input type="text" placeholder="Search..." className={styles.search}/>
                    <div className={styles.profileCircle}>A</div>
                </div>
                <div className={styles.content}>{children}</div>
            </div>
        </div>
    );
}
