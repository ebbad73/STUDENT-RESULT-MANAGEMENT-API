let students = [];
let subjects = [];
let marks = [];
let currentUser = null;
let currentReport = null;
let currentMyReport = null;

const studentForm = document.getElementById('studentForm');
const subjectForm = document.getElementById('subjectForm');
const marksForm = document.getElementById('marksForm');
const refreshBtn = document.getElementById('refreshBtn');
const logoutBtn = document.getElementById('logoutBtn');
const reportBtn = document.getElementById('reportBtn');
const myReportBtn = document.getElementById('myReportBtn');
const classTopperBtn = document.getElementById('classTopperBtn');
const subjectTopperBtn = document.getElementById('subjectTopperBtn');
const downloadReportBtn = document.getElementById('downloadReportBtn');
const downloadMyReportBtn = document.getElementById('downloadMyReportBtn');
const studentCount = document.getElementById('studentCount');
const subjectCount = document.getElementById('subjectCount');
const reportCount = document.getElementById('reportCount');
const messageBox = document.getElementById('messageBox');
const userNameEl = document.getElementById('userName');
const userRoleEl = document.getElementById('userRole');
const infoBarText = document.getElementById('infoBarText');

const showMessage = (message, isError = false) => {
  messageBox.textContent = message;
  messageBox.className = isError ? 'message error' : 'message';

  setTimeout(() => {
    messageBox.className = 'message hidden';
  }, 3000);
};

const applyRoleVisibility = (role) => {
  document.querySelectorAll('[data-admin-only]').forEach((el) => {
    el.classList.toggle('hidden', role !== 'admin');
  });

  document.querySelectorAll('[data-student-only]').forEach((el) => {
    el.classList.toggle('hidden', role !== 'student');
  });

  if (role === 'student') {
    infoBarText.textContent = 'View your report and see how you rank against your classmates.';
  }
};

const fillSelect = (selectId, items, placeholder) => {
  const select = document.getElementById(selectId);
  select.innerHTML = `<option value="">${placeholder}</option>`;

  items.forEach((item) => {
    const option = document.createElement('option');
    option.value = item._id;
    option.textContent = item.roll_no
      ? `${item.roll_no} - ${item.name}`
      : `${item.name} (${item.total_marks})`;
    select.appendChild(option);
  });
};

const renderStudents = () => {
  const studentsList = document.getElementById('studentsList');

  if (students.length === 0) {
    studentsList.textContent = 'No students found.';
    return;
  }

  studentsList.innerHTML = students
    .map((student) => `
      <div class="list-item">
        <div>
          <p><strong>${student.roll_no}</strong> - ${student.name}</p>
          ${student.email ? `<p style="font-size: 0.9em; color: #666;">${student.email}</p>` : ''}
        </div>
        <div class="list-actions">
          <button class="edit-btn" data-student-id="${student._id}">Edit</button>
          <button class="delete-btn" data-student-id="${student._id}">Delete</button>
        </div>
      </div>
    `)
    .join('');

  document.querySelectorAll('.edit-btn[data-student-id]').forEach((btn) => {
    btn.addEventListener('click', () => editStudent(btn.dataset.studentId));
  });

  document.querySelectorAll('.delete-btn[data-student-id]').forEach((btn) => {
    btn.addEventListener('click', () => deleteStudent(btn.dataset.studentId));
  });
};

const renderSubjects = () => {
  const subjectsList = document.getElementById('subjectsList');

  if (subjects.length === 0) {
    subjectsList.textContent = 'No subjects found.';
    return;
  }

  subjectsList.innerHTML = subjects
    .map((subject) => `
      <div class="list-item">
        <div>
          <p><strong>${subject.name}</strong> - ${subject.total_marks} marks</p>
        </div>
        <div class="list-actions">
          <button class="edit-btn" data-subject-id="${subject._id}">Edit</button>
          <button class="delete-btn" data-subject-id="${subject._id}">Delete</button>
        </div>
      </div>
    `)
    .join('');

  document.querySelectorAll('.edit-btn[data-subject-id]').forEach((btn) => {
    btn.addEventListener('click', () => editSubject(btn.dataset.subjectId));
  });

  document.querySelectorAll('.delete-btn[data-subject-id]').forEach((btn) => {
    btn.addEventListener('click', () => deleteSubject(btn.dataset.subjectId));
  });
};

const updateStats = () => {
  studentCount.textContent = students.length;
  subjectCount.textContent = subjects.length;
  reportCount.textContent = 3;
};

const editStudent = async (studentId) => {
  const student = students.find((s) => s._id === studentId);
  if (!student) return;

  const newRollNo = prompt('Enter new roll number:', student.roll_no);
  if (newRollNo === null) return;

  const newName = prompt('Enter new name:', student.name);
  if (newName === null) return;

  const newEmail = prompt('Enter new email (leave blank for none):', student.email || '');
  if (newEmail === null) return;

  try {
    await apiRequest(`/students/${studentId}`, {
      method: 'PUT',
      body: JSON.stringify({
        roll_no: newRollNo.trim(),
        name: newName.trim(),
        email: newEmail.trim() || null,
      }),
    });

    showMessage('Student updated successfully');
    loadData();
  } catch (error) {
    showMessage(error.message, true);
  }
};

const deleteStudent = async (studentId) => {
  if (!confirm('Are you sure you want to delete this student?')) return;

  try {
    await apiRequest(`/students/${studentId}`, {
      method: 'DELETE',
    });

    showMessage('Student deleted successfully');
    loadData();
  } catch (error) {
    showMessage(error.message, true);
  }
};

const editSubject = async (subjectId) => {
  const subject = subjects.find((s) => s._id === subjectId);
  if (!subject) return;

  const newName = prompt('Enter new subject name:', subject.name);
  if (newName === null) return;

  const newTotalMarks = prompt('Enter new total marks:', subject.total_marks);
  if (newTotalMarks === null) return;

  try {
    await apiRequest(`/subjects/${subjectId}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: newName.trim(),
        total_marks: Number(newTotalMarks),
      }),
    });

    showMessage('Subject updated successfully');
    loadData();
  } catch (error) {
    showMessage(error.message, true);
  }
};

const deleteSubject = async (subjectId) => {
  if (!confirm('Are you sure you want to delete this subject?')) return;

  try {
    await apiRequest(`/subjects/${subjectId}`, {
      method: 'DELETE',
    });

    showMessage('Subject deleted successfully');
    loadData();
  } catch (error) {
    showMessage(error.message, true);
  }
};

const renderMarks = () => {
  const marksList = document.getElementById('marksList');

  if (marks.length === 0) {
    marksList.textContent = 'No marks found.';
    return;
  }

  marksList.innerHTML = marks
    .map((mark) => {
      const student = students.find((s) => s._id === mark.student_id);
      const subject = subjects.find((s) => s._id === mark.subject_id);
      return `
        <div class="list-item">
          <div>
            <p><strong>${student?.name || 'Unknown'}</strong> - ${subject?.name || 'Unknown'}: <strong>${mark.obtained_marks}</strong> marks</p>
          </div>
          <div class="list-actions">
            <button class="edit-btn" data-marks-id="${mark._id}">Edit</button>
            <button class="delete-btn" data-marks-id="${mark._id}">Delete</button>
          </div>
        </div>
      `;
    })
    .join('');

  document.querySelectorAll('.edit-btn[data-marks-id]').forEach((btn) => {
    btn.addEventListener('click', () => editMarks(btn.dataset.marksId));
  });

  document.querySelectorAll('.delete-btn[data-marks-id]').forEach((btn) => {
    btn.addEventListener('click', () => deleteMarks(btn.dataset.marksId));
  });
};

const editMarks = async (marksId) => {
  const mark = marks.find((m) => m._id === marksId);
  if (!mark) return;

  const student = students.find((s) => s._id === mark.student_id);
  const subject = subjects.find((s) => s._id === mark.subject_id);

  const newObtainedMarks = prompt(
    `Edit marks for ${student?.name || 'Unknown'} in ${subject?.name || 'Unknown'} (Max: ${subject?.total_marks || 100}):`,
    mark.obtained_marks
  );
  if (newObtainedMarks === null) return;

  try {
    await apiRequest(`/marks/${marksId}`, {
      method: 'PUT',
      body: JSON.stringify({
        obtained_marks: Number(newObtainedMarks),
      }),
    });

    showMessage('Marks updated successfully');
    loadData();
  } catch (error) {
    showMessage(error.message, true);
  }
};

const deleteMarks = async (marksId) => {
  const mark = marks.find((m) => m._id === marksId);
  if (!mark) return;

  const student = students.find((s) => s._id === mark.student_id);
  const subject = subjects.find((s) => s._id === mark.subject_id);

  if (!confirm(`Delete marks for ${student?.name || 'Unknown'} in ${subject?.name || 'Unknown'}?`)) return;

  try {
    await apiRequest(`/marks/${marksId}`, {
      method: 'DELETE',
    });

    showMessage('Marks deleted successfully');
    loadData();
  } catch (error) {
    showMessage(error.message, true);
  }
};

const loadData = async () => {
  try {
    const studentsResponse = await apiRequest('/students');
    const subjectsResponse = await apiRequest('/subjects');

    students = studentsResponse.data;
    subjects = subjectsResponse.data;

    fillSelect('marksStudent', students, 'Select student');
    fillSelect('reportStudent', students, 'Select student');
    fillSelect('marksSubject', subjects, 'Select subject');
    renderStudents();
    renderSubjects();

    try {
      const marksResponse = await apiRequest('/marks');
      marks = marksResponse.data || [];
      renderMarks();
    } catch (error) {
      marks = [];
      const marksList = document.getElementById('marksList');
      if (marksList) {
        marksList.innerHTML = '<p style="color: #999;">Marks view not available</p>';
      }
    }

    updateStats();
  } catch (error) {
    showMessage(error.message, true);
  }
};

const renderReport = (outputEl, student, result) => {
  const rows = result.subjects
    .map(
      (item) => `
        <tr>
          <td>${item.subject_name}</td>
          <td>${item.total_marks}</td>
          <td>${item.obtained_marks === null ? 'Missing' : item.obtained_marks}</td>
        </tr>
      `
    )
    .join('');

  outputEl.className = 'output';
  outputEl.innerHTML = `
    <h3>${student.name} (${student.roll_no})</h3>
    <p>
      <strong>Total:</strong> ${result.obtained_total}/${result.total_marks} |
      <strong>Percentage:</strong> ${result.percentage}% |
      <strong>Grade:</strong> <span class="badge">${result.grade}</span>
    </p>
    <p><strong>Missing Marks:</strong> ${result.missing_marks_count === 0 ? 'None' : result.missing_marks.join(', ')}</p>
    <table class="table">
      <thead>
        <tr>
          <th>Subject</th>
          <th>Total Marks</th>
          <th>Obtained Marks</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
};

reportBtn?.addEventListener('click', async () => {
  const studentId = document.getElementById('reportStudent').value;
  const reportOutput = document.getElementById('reportOutput');

  if (!studentId) {
    showMessage('Please select a student first', true);
    return;
  }

  try {
    const response = await apiRequest(`/reports/student/${studentId}`);
    renderReport(reportOutput, response.student, response.result);
    currentReport = response;
    downloadReportBtn.classList.remove('hidden');
  } catch (error) {
    reportOutput.className = 'output muted';
    reportOutput.textContent = error.message;
    downloadReportBtn.classList.add('hidden');
    currentReport = null;
    showMessage(error.message, true);
  }
});

myReportBtn?.addEventListener('click', async () => {
  const output = document.getElementById('myReportOutput');

  try {
    const response = await apiRequest('/reports/student/me');
    renderReport(output, response.student, response.result);
    currentMyReport = response;
    downloadMyReportBtn.classList.remove('hidden');
  } catch (error) {
    output.className = 'output muted';
    output.textContent = error.message;
    downloadMyReportBtn.classList.add('hidden');
    currentMyReport = null;
    showMessage(error.message, true);
  }
});

const downloadReportPdf = (student, result) => {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    showMessage('PDF library failed to load. Please refresh and try again.', true);
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 30;
  const contentWidth = pageWidth - 2 * margin;
  let y = margin;

  doc.setTextColor(45, 55, 72);
  doc.setFontSize(26);
  doc.setFont(undefined, 'bold');
  doc.text('Student Result Report', margin, y);
  y += 6;

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.setTextColor(110, 120, 135);
  doc.text('Academic Performance Summary', margin, y);
  y += 14;

  doc.setDrawColor(180, 190, 200);
  doc.setLineWidth(0.8);
  doc.line(margin, y, pageWidth - margin, y);
  y += 12;

  doc.setTextColor(45, 55, 72);
  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text('Student Information', margin, y);
  y += 10;

  doc.setFillColor(245, 247, 250);
  doc.rect(margin, y, contentWidth, 45, 'F');
  doc.setDrawColor(200, 210, 220);
  doc.setLineWidth(0.5);
  doc.rect(margin, y, contentWidth, 45);

  doc.setFontSize(9.5);
  doc.setFont(undefined, 'normal');
  doc.setTextColor(70, 80, 95);
  doc.text(`Name: ${student.name}`, margin + 10, y + 11);
  doc.text(`Roll Number: ${student.roll_no}`, margin + 10, y + 25);
  doc.text(`Report Generated: ${new Date().toLocaleDateString()}`, margin + 10, y + 39);

  y += 58;

  doc.setTextColor(45, 55, 72);
  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text('Performance Summary', margin, y);
  y += 12;

  const boxWidth = (contentWidth - 18) / 3;
  const boxHeight = 42;
  const boxGap = 9;

  const summaryData = [
    { label: 'Total Marks', value: `${result.obtained_total}/${result.total_marks}` },
    { label: 'Percentage', value: `${result.percentage}%` },
    { label: 'Grade', value: result.grade },
  ];

  summaryData.forEach((item, index) => {
    const x = margin + index * (boxWidth + boxGap);

    doc.setFillColor(245, 247, 250);
    doc.rect(x, y, boxWidth, boxHeight, 'F');
    doc.setDrawColor(180, 190, 200);
    doc.setLineWidth(0.5);
    doc.rect(x, y, boxWidth, boxHeight);

    doc.setFontSize(8.5);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(110, 120, 135);
    doc.text(item.label, x + boxWidth / 2, y + 11, { align: 'center' });

    doc.setFontSize(13);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(45, 55, 72);
    doc.text(item.value, x + boxWidth / 2, y + 29, { align: 'center' });
  });

  y += 55;

  doc.setTextColor(45, 55, 72);
  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text('Subject-wise Performance', margin, y);
  y += 12;

  const headerY = y;
  doc.setFillColor(60, 70, 85);
  doc.rect(margin, headerY, contentWidth, 18, 'F');

  doc.setFontSize(9);
  doc.setFont(undefined, 'bold');
  doc.setTextColor(245, 247, 250);

  const col1X = margin + 8;
  const col2X = margin + 200;
  const col3X = margin + 290;
  const col4X = pageWidth - margin - 8;

  doc.text('Subject', col1X, headerY + 12);
  doc.text('Total', col2X, headerY + 12);
  doc.text('Obtained', col3X, headerY + 12);
  doc.text('Status', col4X, headerY + 12, { align: 'right' });

  y = headerY + 22;
  const rowHeight = 15;

  result.subjects.forEach((subject, index) => {
    if (y > pageHeight - 90) {
      doc.addPage();
      y = margin;
    }

    if (index % 2 === 0) {
      doc.setFillColor(255, 255, 255);
    } else {
      doc.setFillColor(248, 250, 252);
    }
    doc.rect(margin, y - 10, contentWidth, rowHeight, 'F');

    doc.setDrawColor(225, 230, 235);
    doc.setLineWidth(0.3);
    doc.rect(margin, y - 10, contentWidth, rowHeight);

    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(70, 80, 95);

    const obtained = subject.obtained_marks === null ? '—' : subject.obtained_marks;
    const status = subject.obtained_marks === null ? 'Incomplete' : 'Complete';
    const statusColor = subject.obtained_marks === null ? [160, 85, 85] : [85, 130, 85];

    doc.text(subject.subject_name, col1X, y);
    doc.text(String(subject.total_marks), col2X, y);
    doc.text(String(obtained), col3X, y);

    doc.setTextColor(...statusColor);
    doc.setFont(undefined, 'normal');
    doc.text(status, col4X, y, { align: 'right' });

    y += rowHeight;
  });

  if (result.missing_marks_count > 0) {
    y += 6;
    if (y > pageHeight - 70) {
      doc.addPage();
      y = margin;
    }

    doc.setTextColor(45, 55, 72);
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text('Subjects Without Marks', margin, y);
    y += 10;

    doc.setFillColor(252, 248, 245);
    doc.rect(margin, y, contentWidth, 22, 'F');
    doc.setDrawColor(200, 140, 120);
    doc.setLineWidth(0.5);
    doc.rect(margin, y, contentWidth, 22);

    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(90, 70, 60);
    doc.text(result.missing_marks.join(', '), margin + 10, y + 13);

    y += 30;
  }

  const footerY = pageHeight - 18;
  doc.setDrawColor(180, 190, 200);
  doc.setLineWidth(0.8);
  doc.line(margin, footerY - 8, pageWidth - margin, footerY - 8);

  doc.setFontSize(7.5);
  doc.setFont(undefined, 'normal');
  doc.setTextColor(130, 140, 155);
  doc.text('Student Result Management System', margin, footerY);
  doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth - margin, footerY, { align: 'right' });

  doc.save(`${student.roll_no}_result_report.pdf`);
};

downloadReportBtn?.addEventListener('click', () => {
  if (!currentReport) {
    showMessage('Generate a report before downloading.', true);
    return;
  }

  downloadReportPdf(currentReport.student, currentReport.result);
});

downloadMyReportBtn?.addEventListener('click', () => {
  if (!currentMyReport) {
    showMessage('Generate your report before downloading.', true);
    return;
  }

  downloadReportPdf(currentMyReport.student, currentMyReport.result);
});

classTopperBtn.addEventListener('click', async () => {
  const output = document.getElementById('classTopperOutput');

  try {
    const response = await apiRequest('/reports/topper/class');
    const topper = response.topper;

    output.className = 'output';
    output.innerHTML = `
      <p><strong>${topper.name}</strong> (${topper.roll_no})</p>
      <p>Total: ${topper.obtained_total}/${topper.total_marks}</p>
      <p>Percentage: ${topper.percentage}%</p>
      <p>Grade: <span class="badge">${topper.grade}</span></p>
    `;
  } catch (error) {
    output.className = 'output muted';
    output.textContent = error.message;
  }
});

subjectTopperBtn.addEventListener('click', async () => {
  const output = document.getElementById('subjectTopperOutput');

  try {
    const response = await apiRequest('/reports/topper/subjects');

    const rows = response.data
      .map(
        (item) => `
          <tr>
            <td>${item.subject_name}</td>
            <td>${item.student_name}</td>
            <td>${item.roll_no}</td>
            <td>${item.obtained_marks}</td>
          </tr>
        `
      )
      .join('');

    output.className = 'output';
    output.innerHTML = `
      <table class="table">
        <thead>
          <tr>
            <th>Subject</th>
            <th>Topper</th>
            <th>Roll No</th>
            <th>Marks</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  } catch (error) {
    output.className = 'output muted';
    output.textContent = error.message;
  }
});

refreshBtn.addEventListener('click', () => {
  if (currentUser?.role === 'admin') {
    loadData();
  }
  showMessage('Data refreshed');
});

logoutBtn.addEventListener('click', logout);

studentForm?.addEventListener('submit', async (event) => {
  event.preventDefault();

  try {
    await apiRequest('/students', {
      method: 'POST',
      body: JSON.stringify({
        roll_no: document.getElementById('rollNo').value.trim(),
        name: document.getElementById('studentName').value.trim(),
        email: document.getElementById('studentEmail').value.trim() || null,
      }),
    });

    studentForm.reset();
    showMessage('Student added successfully');
    loadData();
  } catch (error) {
    showMessage(error.message, true);
  }
});

subjectForm?.addEventListener('submit', async (event) => {
  event.preventDefault();

  try {
    await apiRequest('/subjects', {
      method: 'POST',
      body: JSON.stringify({
        name: document.getElementById('subjectName').value.trim(),
        total_marks: Number(document.getElementById('totalMarks').value),
      }),
    });

    subjectForm.reset();
    document.getElementById('totalMarks').value = 100;
    showMessage('Subject added successfully');
    loadData();
  } catch (error) {
    showMessage(error.message, true);
  }
});

marksForm?.addEventListener('submit', async (event) => {
  event.preventDefault();

  try {
    await apiRequest('/marks', {
      method: 'POST',
      body: JSON.stringify({
        student_id: document.getElementById('marksStudent').value,
        subject_id: document.getElementById('marksSubject').value,
        obtained_marks: Number(document.getElementById('obtainedMarks').value),
      }),
    });

    marksForm.reset();
    showMessage('Marks added successfully');
    loadData();
  } catch (error) {
    showMessage(error.message, true);
  }
});

const init = async () => {
  currentUser = await requireAuth();
  if (!currentUser) return;

  userNameEl.textContent = currentUser.name;
  userRoleEl.textContent = currentUser.role;
  applyRoleVisibility(currentUser.role);

  if (currentUser.role === 'admin') {
    loadData();
  }
};

init();
