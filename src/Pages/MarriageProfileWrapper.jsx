import React, { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  getDocs,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import { useNavigate } from "react-router-dom";

export default function AddStudent() {
  const navigate = useNavigate();

  /* ================= TEACHERS ================= */
  const [teachers, setTeachers] = useState([]);
  const [teacherId, setTeacherId] = useState("");

  /* ================= STUDENT ================= */
  const [student, setStudent] = useState({
    StudentName: "",
    fatherName: "",
    phone: "",
    address: "",
    studentClass: "",
    regNo: "",
    admissionNumber: "",
    academicYear: "",
    dateOfAdmission: "",
    studentId: "",
    studentPic: "",
    isActive: true,
  });

  /* ================= FEES ================= */
  const [fee, setFee] = useState({
    amount: "",
    month: "",
    paymentdate: "",
    status: "Unpaid",
    remarks: "",
  });

  /* ================= LOAD TEACHERS ================= */
  useEffect(() => {
    const fetchTeachers = async () => {
      const snap = await getDocs(collection(db, "teachers"));
      setTeachers(
        snap.docs.map((d) => ({
          id: d.id,
          name: d.data().name,
          teacherId: d.data().teacherId,
        }))
      );
    };
    fetchTeachers();
  }, []);

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!teacherId) {
      alert("Select teacher");
      return;
    }

    try {
      // 1️⃣ Add student
      const studentRef = await addDoc(
        collection(db, "teachers", teacherId, "student1"),
        {
          ...student,
          teacherId,
          createdAt: serverTimestamp(),

          // ✅ FIX DATE
          dateOfAdmission: Timestamp.fromDate(
            new Date(student.dateOfAdmission)
          ),
        }
      );

      const studentDocId = studentRef.id;

      // 2️⃣ Add initial fee record
      await addDoc(
        collection(
          db,
          "teachers",
          teacherId,
          "student1",
          studentDocId,
          "studentsfees"
        ),
        {
          ...fee,
          createdat: serverTimestamp(),

          // ✅ FIX DATE
          paymentdate: Timestamp.fromDate(
            new Date(fee.paymentdate)
          ),
        }
      );

      alert("Student added successfully");
      navigate("/");
    } catch (err) {
      console.error(err);
      alert("Failed to add student");
    }
  };

  return (
    <div className="container my-4">
      <h2 className="fw-bold mb-4">Add Student</h2>

      <form onSubmit={handleSubmit}>
        {/* ===== TEACHER ===== */}
        <select
          className="form-select mb-3"
          value={teacherId}
          onChange={(e) => setTeacherId(e.target.value)}
          required
        >
          <option value="">Select Teacher</option>
          {teachers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        {/* ===== STUDENT INFO ===== */}
        <h5>Student Information</h5>
        <div className="row g-3 mb-4">
          <input className="form-control" placeholder="Student Name"
            onChange={(e) =>
              setStudent({ ...student, StudentName: e.target.value })
            }
            required
          />
          <input className="form-control" placeholder="Father Name"
            onChange={(e) =>
              setStudent({ ...student, fatherName: e.target.value })
            }
          />
          <input className="form-control" placeholder="Phone"
            onChange={(e) =>
              setStudent({ ...student, phone: e.target.value })
            }
          />
          <input className="form-control" placeholder="Address"
            onChange={(e) =>
              setStudent({ ...student, address: e.target.value })
            }
          />
          <input className="form-control" placeholder="Class"
            onChange={(e) =>
              setStudent({ ...student, studentClass: e.target.value })
            }
          />
          <input className="form-control" placeholder="Reg No"
            onChange={(e) =>
              setStudent({ ...student, regNo: e.target.value })
            }
          />
          <input className="form-control" placeholder="Admission No"
            onChange={(e) =>
              setStudent({ ...student, admissionNumber: e.target.value })
            }
          />
          <input className="form-control" placeholder="Academic Year"
            onChange={(e) =>
              setStudent({ ...student, academicYear: e.target.value })
            }
          />
          <input type="date" className="form-control"
            onChange={(e) =>
              setStudent({ ...student, dateOfAdmission: e.target.value })
            }
            required
          />
          <input className="form-control" placeholder="Student ID"
            onChange={(e) =>
              setStudent({ ...student, studentId: e.target.value })
            }
          />
          <input className="form-control" placeholder="Photo URL"
            onChange={(e) =>
              setStudent({ ...student, studentPic: e.target.value })
            }
          />
        </div>

        {/* ===== FEES ===== */}
        <h5>Initial Fee</h5>
        <div className="row g-3 mb-4">
          <input className="form-control" placeholder="Amount"
            onChange={(e) =>
              setFee({ ...fee, amount: e.target.value })
            }
          />
          <input className="form-control" placeholder="Month"
            onChange={(e) =>
              setFee({ ...fee, month: e.target.value })
            }
          />
          <input type="date" className="form-control"
            onChange={(e) =>
              setFee({ ...fee, paymentdate: e.target.value })
            }
          />
          <select
            className="form-select"
            onChange={(e) =>
              setFee({ ...fee, status: e.target.value })
            }
          >
            <option value="Unpaid">Unpaid</option>
            <option value="Paid">Paid</option>
          </select>
          <input className="form-control" placeholder="Remarks"
            onChange={(e) =>
              setFee({ ...fee, remarks: e.target.value })
            }
          />
        </div>

        <button className="btn btn-dark">Save Student</button>
      </form>
    </div>
  );
}
