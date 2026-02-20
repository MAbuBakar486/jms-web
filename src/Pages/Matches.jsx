import React, { useEffect, useMemo, useState } from "react";
import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "./firebase";
import { FaEye, FaTrash, FaPen } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import "../assets/css/students.css";
import "../assets/css/shimmer.css";

export default function Matches() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [teacherFilter, setTeacherFilter] = useState("all");
  const [feeFilter, setFeeFilter] = useState("all");

  useEffect(() => {
    const fetchStudents = async () => {
      const teacherSnap = await getDocs(collection(db, "teachers"));
      const allStudents = [];

      for (const teacherDoc of teacherSnap.docs) {
        const teacherId = teacherDoc.id;
        const teacherName = teacherDoc.data().name;

        const studentSnap = await getDocs(
          collection(db, "teachers", teacherId, "student1")
        );

        for (const studentDoc of studentSnap.docs) {
          const student = studentDoc.data();

          /* Latest fee record */
          const feeSnap = await getDocs(
            query(
              collection(
                db,
                "teachers",
                teacherId,
                "student1",
                studentDoc.id,
                "studentsfees"
              ),
              orderBy("createdat", "desc"),
              limit(1)
            )
          );

          const feeStatus = feeSnap.docs[0]?.data()?.status || "unpaid";

          allStudents.push({
            id: studentDoc.id,
            name: student.StudentName,
            email: student.email || "",
            class: student.studentClass,
            phone: student.phone,
            parentPhone: student.parentPhone || "",
            teacherId,
            teacherName,
            feeStatus,
            pic: student.studentPic,
          });
        }
      }

      // ⏳ force shimmer for 1 second
      setTimeout(() => {
        setStudents(allStudents);
        setLoading(false);
      }, 1000);
    };

    fetchStudents();
  }, []);

  /* Filters */
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchSearch =
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase());

      const matchTeacher =
        teacherFilter === "all" || s.teacherName === teacherFilter;

      const matchFee =
        feeFilter === "all" || s.feeStatus === feeFilter;

      return matchSearch && matchTeacher && matchFee;
    });
  }, [students, search, teacherFilter, feeFilter]);

  const teacherOptions = [...new Set(students.map((s) => s.teacherName))];

  /* Shimmer Component */
  const ShimmerRow = () => (
    <tr>
      <td>
        <div className="d-flex align-items-center gap-2">
          <div className="shimmer shimmer-avatar" style={{ width: 40, height: 40 }}></div>
          <div>
            <div className="shimmer shimmer-text" style={{ width: 100, marginBottom: 4 }}></div>
            <div className="shimmer shimmer-text" style={{ width: 140, height: 12 }}></div>
          </div>
        </div>
      </td>
      <td><div className="shimmer shimmer-text" style={{ width: 60 }}></div></td>
      <td><div className="shimmer shimmer-text" style={{ width: 100 }}></div></td>
      <td>
        <div className="shimmer shimmer-text" style={{ width: 100, marginBottom: 4 }}></div>
        <div className="shimmer shimmer-text" style={{ width: 80, height: 12 }}></div>
      </td>
      <td><div className="shimmer shimmer-badge"></div></td>
      <td className="text-end">
        <div className="d-flex justify-content-end gap-2">
          <div className="shimmer shimmer-avatar" style={{ width: 30, height: 30, borderRadius: 4 }}></div>
          <div className="shimmer shimmer-avatar" style={{ width: 30, height: 30, borderRadius: 4 }}></div>
          <div className="shimmer shimmer-avatar" style={{ width: 30, height: 30, borderRadius: 4 }}></div>
        </div>
      </td>
    </tr>
  );


  return (
    <div className="container-fluid my-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h3 className="fw-bold">Students</h3>
          <p className="text-muted">Manage all {students.length} students</p>
        </div>
        <button className="btn btn-dark" onClick={() => navigate("/addstudent")}>+ Add Student</button>
      </div>

      {/* Filters */}
      <div className="filter-box mb-4">
        <input
          className="form-control"
          placeholder="Search students..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="form-select"
          value={teacherFilter}
          onChange={(e) => setTeacherFilter(e.target.value)}
        >
          <option value="all">All Teachers</option>
          {teacherOptions.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>

        <select
          className="form-select"
          value={feeFilter}
          onChange={(e) => setFeeFilter(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
        </select>
      </div>

      {/* Table */}
      <div className="card shadow-sm">
        <div className="card-body p-0">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>Student</th>
                <th>Class</th>
                <th>Teacher</th>
                <th>Contact</th>
                <th>Fee Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading
                ? Array.from({ length: 5 }).map((_, i) => <ShimmerRow key={i} />)
                : filteredStudents.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <img src={s.pic} className="student-avatar" />
                        <div>
                          <strong>{s.name}</strong>
                          <div className="text-muted small">{s.email}</div>
                        </div>
                      </div>
                    </td>

                    <td>{s.class}</td>
                    <td>{s.teacherName}</td>

                    <td>
                      {s.phone}
                      <div className="text-muted small">
                        Parent: {s.parentPhone || "-"}
                      </div>
                    </td>

                    <td>
                      <span
                        className={`badge ${s.feeStatus === "paid"
                            ? "bg-success-subtle text-success"
                            : "bg-danger-subtle text-danger"
                          }`}
                      >
                        {s.feeStatus}
                      </span>
                    </td>

                    <td className="text-end">
                      <FaPen className="action-icon" />
                      <FaTrash className="action-icon text-danger" />
                      <FaEye className="action-icon" />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>

          {!loading && filteredStudents.length === 0 && (
            <div className="text-center p-4 text-muted">
              No students found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
