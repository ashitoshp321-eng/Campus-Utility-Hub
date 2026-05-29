const glow = document.querySelector('.cursor-glow');
const page = document.body.dataset.page;

if (glow) {
  window.addEventListener('mousemove', (e) => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
  });
}

function initAttendance() {
  const attendanceResult = document.getElementById('attendanceResult');
  const studentName = document.getElementById('studentName');
  const attendanceDate = document.getElementById('attendanceDate');
  const attendanceStatus = document.getElementById('attendanceStatus');
  if (!attendanceResult || !studentName || !attendanceDate || !attendanceStatus) return;

  attendanceDate.value = new Date().toISOString().substr(0, 10);

  let attendance = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');

  function renderAttendance() {
    if (!attendance.length) {
      attendanceResult.innerHTML = 'No records yet.';
      return;
    }
    const present = attendance.filter((item) => item.status === 'Present').length;
    const percentage = (present / attendance.length) * 100;
    let output = attendance
      .map((item) => `${item.date} — ${item.name} - ${item.status}`)
      .join('<br>');
    output += `<br><br>Attendance: ${percentage.toFixed(2)}%`;
    if (percentage < 75) {
      output += '<br><span style="color:red;">Warning: Below 75%</span>';
    }
    attendanceResult.innerHTML = output;
  }

  window.addAttendance = function () {
    const name = studentName.value.trim();
    const status = attendanceStatus.value;
    const date = attendanceDate.value;
    if (!name || !date) return;

    attendance.push({ date, name, status });
    localStorage.setItem('attendanceRecords', JSON.stringify(attendance));
    renderAttendance();
    studentName.value = '';
  };

  window.downloadAttendance = function () {
    if (!attendance.length) {
      alert('No attendance records to download.');
      return;
    }
    const headers = ['Date', 'Name', 'Status'];
    const rows = attendance.map((item) => [item.date, item.name, item.status]);
    const csv = [headers, ...rows]
      .map((row) => row.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'attendance-records.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  renderAttendance();
}

function initCGPA() {
  const subjectRows = Array.from(document.querySelectorAll('.subject-row'));
  const cgpaResult = document.getElementById('cgpaResult');
  if (!subjectRows.length || !cgpaResult) return;

  function gradePointFromMarks(marks) {
    if (marks >= 90) return { grade: 'O', point: 10 };
    if (marks >= 80) return { grade: 'A+', point: 9 };
    if (marks >= 70) return { grade: 'A', point: 8 };
    if (marks >= 60) return { grade: 'B+', point: 7 };
    if (marks >= 50) return { grade: 'B', point: 6 };
    if (marks >= 40) return { grade: 'C', point: 5 };
    return { grade: 'F', point: 0 };
  }

  window.calculateCGPA = function () {
    const subjects = subjectRows.map((row) => {
      const credit = Number(row.querySelector('.subject-credit').value);
      const marks = Number(row.querySelector('.subject-marks').value);
      const name = row.querySelector('label').innerText;
      return { name, credit, marks };
    }).filter((item) => item.credit > 0 && !Number.isNaN(item.marks));

    if (!subjects.length) {
      cgpaResult.innerHTML = 'Enter credits and marks for at least one subject.';
      return;
    }

    let totalCredits = 0;
    let totalPoints = 0;
    const details = subjects.map((item) => {
      const { grade, point } = gradePointFromMarks(item.marks);
      totalCredits += item.credit;
      totalPoints += point * item.credit;
      return `${item.name}: ${item.credit} credits, ${item.marks} marks, ${grade}`;
    });

    const cgpa = totalCredits ? totalPoints / totalCredits : 0;
    let output = `CGPA: ${cgpa.toFixed(2)}<br>Total Credits: ${totalCredits}`;
    output += '<br><br>Subject details:<br>' + details.join('<br>');

    cgpaResult.innerHTML = output;
  };
}

function initConverter() {
  const decimalInput = document.getElementById('decimalInput');
  const converterResult = document.getElementById('converterResult');
  if (!decimalInput || !converterResult) return;

  window.decimalToBinary = function () {
    const num = Number(decimalInput.value);
    if (Number.isNaN(num)) return;
    converterResult.innerHTML = 'Binary: ' + num.toString(2);
  };

  window.decimalToOctal = function () {
    const num = Number(decimalInput.value);
    if (Number.isNaN(num)) return;
    converterResult.innerHTML = 'Octal: ' + num.toString(8);
  };

  window.decimalToHex = function () {
    const num = Number(decimalInput.value);
    if (Number.isNaN(num)) return;
    converterResult.innerHTML = 'Hex: ' + num.toString(16).toUpperCase();
  };
}

function initPasswordAnalyzer() {
  const passwordInput = document.getElementById('passwordInput');
  const meterBar = document.getElementById('meterBar');
  const passwordResult = document.getElementById('passwordResult');
  if (!passwordInput || !meterBar || !passwordResult) return;

  passwordInput.addEventListener('input', () => {
    const value = passwordInput.value;
    let score = 0;
    if (/[A-Z]/.test(value)) score++;
    if (/[a-z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;
    if (value.length >= 8) score++;

    let strength = 'Weak';
    let width = '20%';
    if (score >= 3) {
      strength = 'Medium';
      width = '60%';
    }
    if (score >= 5) {
      strength = 'Strong';
      width = '100%';
    }

    meterBar.style.width = width;
    passwordResult.innerHTML = 'Strength: ' + strength;
  });
}

function initQuiz() {
  const quizQuestion = document.getElementById('quizQuestion');
  const quizOptions = document.getElementById('quizOptions');
  const quizResult = document.getElementById('quizResult');
  if (!quizQuestion || !quizOptions || !quizResult) return;

  const quiz = [
    { q: 'Which language is used for styling web pages?', options: ['HTML', 'CSS', 'Python', 'Java'], answer: 'CSS' },
    { q: 'Which language is used to add interactivity to web pages?', options: ['HTML', 'CSS', 'JavaScript', 'SQL'], answer: 'JavaScript' },
    { q: 'Which tag is used to create a link in HTML?', options: ['<link>', '<a>', '<href>', '<url>'], answer: '<a>' },
    { q: 'What does CSS stand for?', options: ['Cascading Style Sheets', 'Computer Style Sheets', 'Creative Style System', 'Colorful Style Sheets'], answer: 'Cascading Style Sheets' },
    { q: 'Which HTML tag is used for the largest heading?', options: ['<h1>', '<h6>', '<header>', '<title>'], answer: '<h1>' },
    { q: 'Which property is used to change text color in CSS?', options: ['font-color', 'text-color', 'color', 'font-style'], answer: 'color' },
    { q: 'Which symbol is used to select an ID in CSS?', options: ['.', '#', '*', '%'], answer: '#' },
    { q: 'Which HTML element is used to display an image?', options: ['<img>', '<image>', '<src>', '<picture>'], answer: '<img>' },
    { q: 'What is the correct syntax to write a JavaScript function?', options: ['function myFunc() {}', 'def myFunc() {}', 'function:myFunc() {}', 'myFunc() => {}'], answer: 'function myFunc() {}' },
    { q: 'Which attribute is used with HTML forms to send data?', options: ['action', 'method', 'submit', 'name'], answer: 'action' },
  ];

  let currentQuestion = 0;
  let score = 0;
  const submitAnswerBtn = document.getElementById('submitAnswerBtn');

  window.checkAnswer = function (option) {
    if (option === quiz[currentQuestion].answer) {
      score++;
      quizResult.innerHTML = '<span style="color:#8ef2a0;">Correct!</span>';
    } else {
      quizResult.innerHTML = `<span style="color:#ff9a9a;">Wrong. Correct answer: ${quiz[currentQuestion].answer}</span>`;
    }
    submitAnswerBtn.disabled = true;
    window.showNextBtn.style.display = 'inline-block';
  };

  window.nextQuestion = function () {
    if (currentQuestion < quiz.length - 1) {
      currentQuestion++;
      loadQuestion();
    } else {
      quizResult.innerHTML = 'Final Score: ' + score + ' / ' + quiz.length;
      quizQuestion.innerHTML = 'Quiz complete!';
      quizOptions.innerHTML = '';
      document.getElementById('submitAnswerBtn').style.display = 'none';
      window.showNextBtn.style.display = 'none';
    }
  };

  window.submitAnswer = function () {
    const selectedOption = document.querySelector('input[name="quizOption"]:checked');
    if (!selectedOption) {
      quizResult.innerHTML = '<span style="color:#ff9a9a;">Please choose an answer before submitting.</span>';
      return;
    }
    checkAnswer(selectedOption.value);
  };

  function loadQuestion() {
    const q = quiz[currentQuestion];
    quizQuestion.innerHTML = `<strong>Question ${currentQuestion + 1} of ${quiz.length}:</strong> ${q.q}`;
    quizOptions.innerHTML = q.options
      .map((option, index) => `
        <label class="quiz-option">
          <input type="radio" name="quizOption" value="${option.replace(/"/g, '&quot;')}" />
          ${option}
        </label>
      `)
      .join('');
    quizResult.innerHTML = '';
    document.getElementById('submitAnswerBtn').disabled = false;
    if (!window.showNextBtn) {
      const nextBtn = document.createElement('button');
      nextBtn.textContent = 'Next Question';
      nextBtn.className = 'primary-btn';
      nextBtn.style.display = 'none';
      nextBtn.style.marginTop = '15px';
      nextBtn.onclick = window.nextQuestion;
      document.getElementById('submitAnswerBtn').insertAdjacentElement('afterend', nextBtn);
      window.showNextBtn = nextBtn;
    } else {
      window.showNextBtn.style.display = 'none';
    }
  }

  loadQuestion();
}

function initExpenseSplitter() {
  const personName = document.getElementById('personName');
  const expenseAmount = document.getElementById('expenseAmount');
  const payerSelect = document.getElementById('payerSelect');
  const expenseResult = document.getElementById('expenseResult');
  if (!personName || !expenseAmount || !payerSelect || !expenseResult) return;

  let people = [];
  let expenses = [];

  window.addPerson = function () {
    const name = personName.value.trim();
    if (!name) return;
    people.push(name);
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    payerSelect.appendChild(option);
    personName.value = '';
  };

  window.addExpense = function () {
    const amount = Number(expenseAmount.value);
    const payer = payerSelect.value;
    if (!amount || !payer) return;
    expenses.push({ amount, payer });
    const total = expenses.reduce((sum, item) => sum + item.amount, 0);
    const share = people.length ? total / people.length : 0;
    expenseResult.innerHTML = `Total Expense: ${total}<br>Each Share: ${share.toFixed(2)}`;
    expenseAmount.value = '';
  };
}

function initThemeGenerator() {
  const bgColor = document.getElementById('bgColor');
  if (!bgColor) return;

  window.changeTheme = function () {
    document.body.style.background = bgColor.value;
  };
}

function initTypingTester() {
  const typingText = document.getElementById('typingText');
  const typingInput = document.getElementById('typingInput');
  const typingResult = document.getElementById('typingResult');
  if (!typingText || !typingInput || !typingResult) return;

  const text = 'Technology improves student productivity and campus efficiency.';
  typingText.innerHTML = text;

  let startTime = null;

  typingInput.addEventListener('focus', () => {
    startTime = new Date().getTime();
  });

  typingInput.addEventListener('input', () => {
    if (!startTime) return;
    const endTime = new Date().getTime();
    const totalTime = (endTime - startTime) / 1000 / 60;
    const words = typingInput.value.trim().split(' ').filter(Boolean).length;
    const wpm = totalTime > 0 ? Math.round(words / totalTime) : 0;
    let mistakes = 0;
    for (let i = 0; i < typingInput.value.length; i++) {
      if (typingInput.value[i] !== text[i]) mistakes++;
    }
    let accuracy = typingInput.value.length ? ((typingInput.value.length - mistakes) / typingInput.value.length) * 100 : 100;
    typingResult.innerHTML = `WPM: ${wpm}<br>Accuracy: ${accuracy.toFixed(2)}%<br>Mistakes: ${mistakes}`;
  });
}

function initializePage() {
  switch (page) {
    case 'attendance': initAttendance(); break;
    case 'cgpa': initCGPA(); break;
    case 'converter': initConverter(); break;
    case 'password': initPasswordAnalyzer(); break;
    case 'quiz': initQuiz(); break;
    case 'expense': initExpenseSplitter(); break;
    case 'theme': initThemeGenerator(); break;
    case 'typing': initTypingTester(); break;
    default: break;
  }
}

initializePage();
