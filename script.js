document.addEventListener('DOMContentLoaded', () => {

    // ===== DATA =====
    let subjects = [
        { id: 1, name: 'Data Structures', attended: 18, total: 24 },
        { id: 2, name: 'Algorithms', attended: 22, total: 25 },
        { id: 3, name: 'Database Mgmt', attended: 15, total: 20 },
        { id: 4, name: 'Operating Systems', attended: 19, total: 22 },
    ];

    let attendanceGoal = 75;
    let activeSubjectId = subjects.length > 0 ? subjects[0].id : null;

    // ===== DOM ELEMENTS =====
    const goalText = document.getElementById('goal-text');
    const changeGoalBtn = document.getElementById('change-goal-btn');
    const overallProgressCircle = document.getElementById('overall-progress-circle');
    const overallPercentage = document.getElementById('overall-percentage');
    const subjectList = document.getElementById('subject-list');
    const detailName = document.getElementById('detail-name');
    const detailFraction = document.getElementById('detail-fraction');
    const detailPercentage = document.getElementById('detail-percentage');
    const detailProgressFill = document.getElementById('detail-progress-fill');
    const markPresentBtn = document.getElementById('mark-present-btn');
    const markAbsentBtn = document.getElementById('mark-absent-btn');
    const addSubjectBtn = document.getElementById('add-subject-btn');
    const modal = document.getElementById('add-subject-modal');
    const cancelBtn = document.getElementById('cancel-add-btn');
    const saveSubjectBtn = document.getElementById('save-subject-btn');
    const newSubjectNameInput = document.getElementById('new-subject-name');
    const subjectDetailView = document.getElementById('subject-detail');

    // ===== FUNCTIONS =====
    const calculatePercentage = (attended, total) => {
        if (total === 0) return 0;
        return Math.round((attended / total) * 100);
    };

    const updateOverallProgress = () => {
        const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
        const totalClasses = subjects.reduce((sum, s) => sum + s.total, 0);
        const percentage = calculatePercentage(totalAttended, totalClasses);

        overallPercentage.textContent = `${percentage}%`;
        overallProgressCircle.style.background = `conic-gradient(#4a90e2 ${percentage * 3.6}deg, #e0e0e0 0deg)`;
    };

    const updateSubjectDetails = () => {
        if (!activeSubjectId) {
            subjectDetailView.innerHTML = '<p>No subjects available. Add one to start!</p>';
            return;
        }

        const subject = subjects.find(s => s.id === activeSubjectId);
        if (!subject) return;

        const percentage = calculatePercentage(subject.attended, subject.total);
        detailName.textContent = subject.name;
        detailFraction.textContent = `${subject.attended}/${subject.total}`;
        detailPercentage.textContent = `${percentage}%`;
        detailProgressFill.style.width = `${percentage}%`;
    };

    const renderSubjectList = () => {
        subjectList.innerHTML = '';
        if (subjects.length === 0) {
            subjectList.innerHTML = '<p>No subjects yet...</p>';
            activeSubjectId = null;
            updateSubjectDetails();
            return;
        }

        subjects.forEach(subject => {
            const item = document.createElement('div');
            item.className = 'subject-item';
            item.textContent = subject.name;
            item.dataset.id = subject.id;
            if (subject.id === activeSubjectId) {
                item.classList.add('active');
            }
            subjectList.appendChild(item);
        });
    };

    const updateGoalText = () => {
        goalText.textContent = `Goal: ${attendanceGoal}%`;
    };

    // ===== EVENT LISTENERS =====
    subjectList.addEventListener('click', (e) => {
        if (e.target && e.target.classList.contains('subject-item')) {
            activeSubjectId = parseInt(e.target.dataset.id);
            // Remove active class from all items
            document.querySelectorAll('.subject-item').forEach(item => item.classList.remove('active'));
            // Add active class to the clicked one
            e.target.classList.add('active');
            updateSubjectDetails();
        }
    });

    markPresentBtn.addEventListener('click', () => {
        if (!activeSubjectId) return;
        const subject = subjects.find(s => s.id === activeSubjectId);
        subject.attended++;
        subject.total++;
        updateAll();
    });

    markAbsentBtn.addEventListener('click', () => {
        if (!activeSubjectId) return;
        const subject = subjects.find(s => s.id === activeSubjectId);
        subject.total++;
        updateAll();
    });

    changeGoalBtn.addEventListener('click', () => {
        const newGoal = prompt('Enter your new attendance goal:', attendanceGoal);
        if (newGoal && !isNaN(newGoal) && newGoal >= 0 && newGoal <= 100) {
            attendanceGoal = parseInt(newGoal);
            updateGoalText();
        } else if (newGoal) {
            alert('Please enter a valid number between 0 and 100.');
        }
    });

    // --- Modal Logic ---
    addSubjectBtn.addEventListener('click', () => modal.classList.remove('hidden'));
    cancelBtn.addEventListener('click', () => modal.classList.add('hidden'));

    saveSubjectBtn.addEventListener('click', () => {
        const name = newSubjectNameInput.value.trim();
        if (name) {
            const newSubject = {
                id: subjects.length > 0 ? Math.max(...subjects.map(s => s.id)) + 1 : 1,
                name: name,
                attended: 0,
                total: 0
            };
            subjects.push(newSubject);
            newSubjectNameInput.value = '';
            modal.classList.add('hidden');
            if (!activeSubjectId) activeSubjectId = newSubject.id;
            updateAll();
        } else {
            alert('Please enter a subject name.');
        }
    });


    // ===== INITIALIZATION =====
    const updateAll = () => {
        renderSubjectList();
        updateSubjectDetails();
        updateOverallProgress();
    };

    const initializeApp = () => {
        updateGoalText();
        updateAll();
    };

    initializeApp();
});