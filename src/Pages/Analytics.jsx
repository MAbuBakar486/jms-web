// import React, { useEffect, useMemo, useState } from "react";
// import { collection, getDocs } from "firebase/firestore";
// import { db } from "./firebase";
// import { FaTrash } from "react-icons/fa";

// export default function Analytics() {
//   const [lectures, setLectures] = useState([]);
//   const [teachers, setTeachers] = useState([]);
//   const [teacherFilter, setTeacherFilter] = useState("all");

//   useEffect(() => {
//     const fetchLectures = async () => {
//       const teacherSnap = await getDocs(collection(db, "teachers"));

//       const lectureRows = [];
//       const teacherList = [];

//       for (const teacherDoc of teacherSnap.docs) {
//         const teacherId = teacherDoc.id;
//         const teacher = teacherDoc.data();

//         teacherList.push({
//           id: teacherId,
//           name: teacher.name,
//         });

//         const lectureSnap = await getDocs(
//           collection(db, "teachers", teacherId, "lectures")
//         );

//         for (const lectureDoc of lectureSnap.docs) {
//           const lecture = lectureDoc.data();

//           lectureRows.push({
//             id: lectureDoc.id,
//             teacherId,
//             teacherName: teacher.name,
//             class: lecture.class,
//             subject: lecture.subject,
//             startTime: lecture.startTime,
//             endTime: lecture.endTime,
//             duration: lecture.duration,
//           });
//         }
//       }

//       setTeachers(teacherList);
//       setLectures(lectureRows);
//     };

//     fetchLectures();
//   }, []);

//   /* FILTER */
//   const filteredLectures = useMemo(() => {
//     if (teacherFilter === "all") return lectures;
//     return lectures.filter((l) => l.teacherId === teacherFilter);
//   }, [lectures, teacherFilter]);

//   return (
//     <div className="container-fluid my-4">
//       <div className="d-flex justify-content-between align-items-center mb-3">
//         <h3 className="fw-bold">Lectures</h3>

//         <select
//           className="form-select w-auto"
//           value={teacherFilter}
//           onChange={(e) => setTeacherFilter(e.target.value)}
//         >
//           <option value="all">All Teachers</option>
//           {teachers.map((t) => (
//             <option key={t.id} value={t.id}>
//               {t.name}
//             </option>
//           ))}
//         </select>
//       </div>

//       <div className="card shadow-sm">
//         <div className="card-body p-0">
//           <table className="table align-middle mb-0">
//             <thead>
//               <tr>
//                 <th>Class</th>
//                 <th>Subject</th>
//                 <th>Teacher</th>
//                 <th>Start</th>
//                 <th>End</th>
//                 <th>Duration</th>
//                 <th className="text-end">Action</th>
//               </tr>
//             </thead>

//             <tbody>
//               {filteredLectures.map((l) => (
//                 <tr key={l.id}>
//                   <td>
//                     <strong>{l.class}</strong>
//                   </td>
//                   <td>{l.subject}</td>
//                   <td>{l.teacherName}</td>
//                   <td>{l.startTime}</td>
//                   <td>{l.endTime}</td>
//                   <td>{l.duration}</td>
//                   <td className="text-end">
//                     <button className="icon-btn danger">
//                       <FaTrash />
//                     </button>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>

//           {filteredLectures.length === 0 && (
//             <div className="text-center p-4 text-muted">
//               No lectures found
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }
import React, { useEffect, useMemo, useState } from "react";
import { collection, getDocs, addDoc, Timestamp } from "firebase/firestore";
import { db } from "./firebase";
import {
  FaTrash,
  FaClock,
  FaBook,
  FaChalkboardTeacher,
} from "react-icons/fa";
import { Modal, Button, Form } from "react-bootstrap";
import "../assets/css/shimmer.css";

/* ================= HELPERS ================= */

// minutes (number) → used for analytics
const getDurationMinutes = (start, end) => {
  if (!start || !end) return 0;

  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);

  const startMin = sh * 60 + sm;
  const endMin = eh * 60 + em;

  if (endMin <= startMin) return 0;
  return endMin - startMin;
};

// formatted string → used for table UI
const formatDuration = (start, end) => {
  const diff = getDurationMinutes(start, end);
  if (!diff) return "—";

  const h = Math.floor(diff / 60);
  const m = diff % 60;

  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

/* ================= COMPONENT ================= */

export default function Analytics() {
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [teachers, setTeachers] = useState([]);
  const [teacherFilter, setTeacherFilter] = useState("all");

  // Add Lecture State
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newLecture, setNewLecture] = useState({
    teacherId: "",
    class: "",
    subject: "English",
    date: "",
    startTime: "08:10",
    endTime: "08:50",
  });

  /* ===== FETCH DATA ===== */
  const fetchLectures = async () => {
    setLoading(true); // Show shimmer when refreshing
    const teacherSnap = await getDocs(collection(db, "teachers"));

    const lectureRows = [];
    const teacherList = [];

    for (const teacherDoc of teacherSnap.docs) {
      const teacherId = teacherDoc.id;
      const teacher = teacherDoc.data();

      teacherList.push({
        id: teacherId,
        name: teacher.name,
      });

      const lectureSnap = await getDocs(
        collection(db, "teachers", teacherId, "lectures")
      );

      for (const lectureDoc of lectureSnap.docs) {
        const lecture = lectureDoc.data();

        lectureRows.push({
          id: lectureDoc.id,
          teacherId,
          teacherName: teacher.name,
          class: lecture.class,
          subject: lecture.subject,
          startTime: lecture.startTime,
          endTime: lecture.endTime,
        });
      }
    }

    setTeachers(teacherList);

    // ⏳ force shimmer for 1 second
    setTimeout(() => {
      setLectures(lectureRows);
      setLoading(false);
    }, 1000);
  };

  useEffect(() => {
    fetchLectures();
  }, []);

  /* ===== FILTER ===== */
  const filteredLectures = useMemo(() => {
    if (teacherFilter === "all") return lectures;
    return lectures.filter((l) => l.teacherId === teacherFilter);
  }, [lectures, teacherFilter]);

  /* ===== ANALYTICS ===== */
  const analytics = useMemo(() => {
    const subjects = new Set();
    let totalMinutes = 0;

    filteredLectures.forEach((l) => {
      if (l.subject) subjects.add(l.subject);
      totalMinutes += getDurationMinutes(l.startTime, l.endTime);
    });

    return {
      totalLectures: filteredLectures.length,
      subjectsCount: subjects.size,
      totalHours: (totalMinutes / 60).toFixed(1),
    };
  }, [filteredLectures]);

  /* ===== HANDLERS ===== */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewLecture((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddLecture = async () => {
    if (!newLecture.teacherId || !newLecture.class || !newLecture.date) {
      alert("Please fill in all required fields");
      return;
    }

    setSubmitting(true);

    try {
      const selectedDate = new Date(newLecture.date);
      // Set time to 12:00:00 AM as per requirement/example if needed, 
      // or just use the date part. The input type="date" gives YYYY-MM-DD.
      // new Date("2026-02-06") defaults to UTC 00:00 usually, but let's be safe.
      selectedDate.setHours(0, 0, 0, 0);

      const payload = {
        class: newLecture.class,
        subject: newLecture.subject,
        teacherId: newLecture.teacherId,
        startTime: newLecture.startTime,
        endTime: newLecture.endTime,
        date: Timestamp.fromDate(selectedDate),
        createdAt: Timestamp.now(),
        status: "Undelivered",
      };

      await addDoc(
        collection(db, "teachers", newLecture.teacherId, "lectures"),
        payload
      );

      setShowModal(false);
      setNewLecture({
        teacherId: "",
        class: "",
        subject: "English",
        date: "",
        startTime: "08:10",
        endTime: "08:50",
      });
      fetchLectures(); // Refresh list
    } catch (error) {
      console.error("Error adding lecture:", error);
      alert("Failed to add lecture");
    } finally {
      setSubmitting(false);
    }
  };

  /* Shimmer Component */
  const ShimmerRow = () => (
    <tr>
      <td><div className="shimmer shimmer-text" style={{ width: 80 }}></div></td>
      <td><div className="shimmer shimmer-text" style={{ width: 100 }}></div></td>
      <td><div className="shimmer shimmer-text" style={{ width: 120 }}></div></td>
      <td><div className="shimmer shimmer-text" style={{ width: 60 }}></div></td>
      <td><div className="shimmer shimmer-text" style={{ width: 60 }}></div></td>
      <td><div className="shimmer shimmer-badge"></div></td>
      <td className="text-end">
        <div className="shimmer shimmer-avatar" style={{ width: 30, height: 30, borderRadius: 4, display: 'inline-block' }}></div>
      </td>
    </tr>
  );

  /* ================= UI ================= */

  return (
    <div className="container-fluid my-4">
      {/* HEADER + FILTER */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="fw-bold">Lecture Analytics</h3>

        <div className="d-flex gap-2">
          <select
            className="form-select w-auto"
            value={teacherFilter}
            onChange={(e) => setTeacherFilter(e.target.value)}
          >
            <option value="all">All Teachers</option>
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <Button variant="dark" onClick={() => setShowModal(true)}>
            + Add Lecture
          </Button>
        </div>
      </div>

      {/* ANALYTICS SUMMARY */}
      <div style={{ display: "flex", gap: 20, marginBottom: 24 }}>
        <div style={summaryCard}>
          <div style={{ ...iconCircle, background: "#eef2ff", color: "#4f46e5" }}>
            📘
          </div>
          <div>
            <h3 style={metricValue}>{analytics.totalLectures}</h3>
            <p style={metricLabel}>Total Lectures</p>
          </div>
        </div>

        <div style={summaryCard}>
          <div style={{ ...iconCircle, background: "#ecfdf5", color: "#16a34a" }}>
            📚
          </div>
          <div>
            <h3 style={metricValue}>{analytics.subjectsCount}</h3>
            <p style={metricLabel}>Subjects Covered</p>
          </div>
        </div>

        <div style={summaryCard}>
          <div style={{ ...iconCircle, background: "#eff6ff", color: "#2563eb" }}>
            ⏱
          </div>
          <div>
            <h3 style={metricValue}>{analytics.totalHours}h</h3>
            <p style={metricLabel}>Total Time</p>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="card shadow-sm">
        <div className="card-body p-0">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>Class</th>
                <th>Subject</th>
                <th>Teacher</th>
                <th>Start</th>
                <th>End</th>
                <th>Duration</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>

            <tbody>
              {loading
                ? Array.from({ length: 5 }).map((_, i) => <ShimmerRow key={i} />)
                : filteredLectures.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <FaChalkboardTeacher className="me-2 text-primary" />
                      <strong>{l.class}</strong>
                    </td>

                    <td>
                      <FaBook className="me-2 text-secondary" />
                      {l.subject}
                    </td>

                    <td>{l.teacherName}</td>

                    <td>
                      <FaClock className="me-1 text-muted" />
                      {l.startTime}
                    </td>

                    <td>
                      <FaClock className="me-1 text-muted" />
                      {l.endTime}
                    </td>

                    <td>
                      <span className="badge outline">
                        {formatDuration(l.startTime, l.endTime)}
                      </span>
                    </td>

                    <td className="text-end">
                      <button className="icon-btn danger">
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>

          {!loading && filteredLectures.length === 0 && (
            <div className="text-center p-4 text-muted">
              No lectures found
            </div>
          )}
        </div>
      </div>

      {/* Add Lecture Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Add New Lecture</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Teacher</Form.Label>
              <Form.Select
                name="teacherId"
                value={newLecture.teacherId}
                onChange={handleInputChange}
              >
                <option value="">Select Teacher</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Class</Form.Label>
              <Form.Control
                type="text"
                name="class"
                placeholder="e.g. Hifaz"
                value={newLecture.class}
                onChange={handleInputChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Subject</Form.Label>
              <Form.Control
                type="text"
                name="subject"
                value={newLecture.subject}
                onChange={handleInputChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Date</Form.Label>
              <Form.Control
                type="date"
                name="date"
                value={newLecture.date}
                onChange={handleInputChange}
              />
            </Form.Group>

            <div className="row">
              <div className="col-6">
                <Form.Group className="mb-3">
                  <Form.Label>Start Time</Form.Label>
                  <Form.Control
                    type="time"
                    name="startTime"
                    value={newLecture.startTime}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </div>
              <div className="col-6">
                <Form.Group className="mb-3">
                  <Form.Label>End Time</Form.Label>
                  <Form.Control
                    type="time"
                    name="endTime"
                    value={newLecture.endTime}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </div>
            </div>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleAddLecture}
            disabled={submitting}
          >
            {submitting ? "Adding..." : "Add Lecture"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

/* ================= STYLES ================= */

const summaryCard = {
  flex: 1,
  display: "flex",
  alignItems: "center",
  gap: 14,
  padding: "16px 18px",
  background: "#fff",
  borderRadius: 14,
  boxShadow: "0 8px 20px rgba(0,0,0,0.06)",
};

const iconCircle = {
  width: 44,
  height: 44,
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 20,
};

const metricValue = {
  margin: 0,
  fontSize: 22,
  fontWeight: 700,
};

const metricLabel = {
  margin: 0,
  fontSize: 13,
  color: "#6b7280",
};
