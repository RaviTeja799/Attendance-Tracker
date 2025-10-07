document.addEventListener('DOMContentLoaded', () => {

    //local storage
    const loadData = () => {
        const savedSubjects = localStorage.getItem('attendanceSubjects');
        const savedGoal = localStorage.getItem('attendanceGoal');

        return { //return as js object
            subjects: savedSubjects ? JSON.parse(savedSubjects) : [
                // { id: 1, name: 'Data Structures', attended: 0, total: 0 },
                // { id: 2, name: 'Algorithms', attended: 0, total: 0 },
                // { id: 3, name: 'Database Mgmt', attended: 0, total: 0 },
                // { id: 4, name: 'Operating Systems', attended: 0, total: 0 }
            ],
            goal: savedGoal ? parseInt(savedGoal) : 75
        };
    };

    const data = loadData();
    let subjects = data.subjects;
    let goal = data.goal;

    const saveData = () => {
        localStorage.setItem('attendanceSubjects', JSON.stringify(subjects));
        localStorage.setItem('attendanceGoal', goal.toString());
    };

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
    const addSubjectModal = document.getElementById('add-subject-modal');
    const cancelBtn = document.getElementById('cancel-add-btn');
    const saveSubjectBtn = document.getElementById('save-subject-btn');
    const newSubjectNameInput = document.getElementById('new-subject-name');
    const newSubjectClassesInput = document.getElementById('new-subject-classes');
    const newSubjectAttendedInput = document.getElementById('new-subject-attended');
    const subjectDetailView = document.getElementById('subject-detail');
    const changeGoalModal = document.getElementById('change-goal-modal');
    const currentGoalDisplay = document.getElementById('current-goal-display');
    const newGoalInput = document.getElementById('new-goal-input');
    const saveGoalBtn = document.getElementById('save-goal-btn');
    const cancelGoalBtn = document.getElementById('cancel-goal-btn');

    // ===== FUNCTIONS =====

    const calculatePercentage = (attended, total) => {
        if (total == 0) return 0;
        return Math.round((attended / total) * 10000) / 100;
    }

    const updateGoalText = () => {
        goalText.textContent = `Goal: ${goal}%`;
    }

    const updateOverallProgress = () => {
        const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
        const totalClasses = subjects.reduce((sum, s) => sum + s.total, 0);
        const percentage = calculatePercentage(totalAttended, totalClasses);

        overallPercentage.textContent = `${percentage}%`;
        overallProgressCircle.style.background = `conic-gradient(#4a90e2 ${percentage * 3.6}deg, #e0e0e0 0deg)`;
    }

    // Make functions globally accessible
    window.toggleMenu = (id) => {
        console.log("toggle menu called");
        //close other menus:
        document.querySelectorAll('.dropdown-menu').forEach(menu => {
            if (menu.id !== `menu-${id}`) menu.classList.add('hidden');
        })

        //make this visible
        const menu = document.getElementById(`menu-${id}`);
        menu.classList.toggle('hidden');
    }

    window.editSubject = (id) => {
        const subject = subjects.find(s => s.id === id);

        // Pre-fill the modal with existing data
        newSubjectNameInput.value = subject.name;
        newSubjectClassesInput.value = subject.total;
        newSubjectAttendedInput.value = subject.attended;

        // Change modal title and button text for editing
        const modalTitle = addSubjectModal.querySelector('h3');
        modalTitle.textContent = 'Edit Subject';
        saveSubjectBtn.textContent = 'Update Subject';

        // Store the subject ID being edited
        addSubjectModal.dataset.editingId = id;

        addSubjectModal.classList.remove("hidden");
    }

    window.deleteSubject = (id) => {
        const subject = subjects.find(s => s.id === id);

        if (confirm(`Delete "${subject.name}"?`)) {
            subjects = subjects.filter(s => s.id !== id);
        }
        console.log("delete works!");

        if (activeSubjectId === id) activeSubjectId = subjects.length > 0 ? subjects[0].id : null;

        saveData();
        updateAll();
    }

    window.resetSubject = (id) => {
        const subject = subjects.find(s => s.id === id);
        if (confirm(`Reset attendance for "${subject.name}"?`)) {
            subject.attended = 0;
            subject.total = 0;
            saveData();
            updateAll();
        }
        const menu = document.getElementById(`menu-${id}`);
        if (menu) menu.classList.add('hidden');
    }

    //reset modal helper function:
    const resetModal = () => {
        newSubjectNameInput.value = '';
        newSubjectClassesInput.value = '';   // Clear total classes
        newSubjectAttendedInput.value = '';   // Clear attended classes

        // Reset modal title and button text for adding
        const modalTitle = addSubjectModal.querySelector('h3');
        modalTitle.textContent = 'Add New Subject';
        saveSubjectBtn.textContent = 'Save';

        //reset editing id
        delete addSubjectModal.dataset.editingId;
    }

    //display subjects added or removed at once
    const renderSubjectList = () => {
        console.log('rendersubject called');
        subjectList.innerHTML = '';
        if (subjects.length === 0) {
            subjectList.innerHTML = '<p> No subjects to show... </p>';
            activeSubjectId = null;
            updateSubjectDetails();
            return;
        }

        subjects.forEach(subject => {
            const item = document.createElement('div');
            item.classList.add('subject-item');
            item.textContent = subject.name;

            item.innerHTML = `
                <span class='subject-name'>${subject.name}</span>
                <div class='menu-container'>
                    <button class="menu-btn" onclick="toggleMenu(${subject.id})">⋮</button>
                    <div id="menu-${subject.id}" class="dropdown-menu hidden">
                        <button onclick="editSubject(${subject.id})">✏️ Edit</button>
                        <button onclick="deleteSubject(${subject.id})">🗑️ Delete</button>
                        <button onclick="resetSubject(${subject.id})">🔄 Reset</button>
                    </div>
                </div>
            `;

            item.dataset.id = subject.id;
            if (parseInt(item.dataset.id) === activeSubjectId) {
                item.classList.add('active');
            }
            subjectList.appendChild(item);
        })
    }

    //update the active subject details percentage, fraction etc.
    const updateSubjectDetails = () => {
        console.log("updatedetails called");

        if (!activeSubjectId) {
            console.log('no id');
            return;
        }

        const sub = subjects.find(s => s.id === activeSubjectId);
        if (!sub) {
            console.log('no sub');
            return;
        }
        console.log("Updating with subject:", sub);

        const percentage = calculatePercentage(sub.attended, sub.total);
        detailName.textContent = sub.name;
        detailFraction.textContent = `${sub.attended}/${sub.total}`;
        detailPercentage.textContent = `${percentage}%`;
        detailProgressFill.style.width = `${percentage}%`;

        console.log("Updated subject details successfully");
    }

    // Close menus when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.menu-container')) {
            document.querySelectorAll('.dropdown-menu').forEach(menu => {
                menu.classList.add('hidden');
            });
        }
    });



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
        saveData();
        updateAll();
    })

    markAbsentBtn.addEventListener('click', () => {
        if (!activeSubjectId) return;
        const subject = subjects.find(s => s.id === activeSubjectId);
        subject.total++;
        saveData();
        updateAll();
    })

    //modal logic (adding new subject)
    addSubjectBtn.addEventListener('click', () => {
        resetModal();
        addSubjectModal.classList.remove('hidden')
    });
    cancelBtn.addEventListener('click', () => {
        resetModal();
        addSubjectModal.classList.add('hidden')
    });

    saveSubjectBtn.addEventListener('click', () => {
        const name = newSubjectNameInput.value.trim();
        const total = parseInt(newSubjectClassesInput.value.trim());
        const attended = parseInt(newSubjectAttendedInput.value.trim());

        const editingId = addSubjectModal.dataset.editingId;

        if (name && total >= 0 && attended >= 0) {
            if (editingId) {
                //edit
                const subject = subjects.find(s => s.id == editingId);
                subject.name = name;
                subject.total = total;
                subject.attended = attended;
            }
            else {
                //new subject
                const newSubject = {
                    id: subjects.length > 0 ? Math.max(...subjects.map((s) => s.id)) + 1 : 1,
                    name: name,
                    total: total,
                    attended: attended
                }
                subjects.push(newSubject);

                if (!activeSubjectId) activeSubjectId = newSubject.id;
            }
            saveData();
            resetModal();
            addSubjectModal.classList.add('hidden');
            updateAll();
        }
        else {
            alert('Please enter all required inputs');
        }
    })

    //changing goal
    changeGoalBtn.addEventListener('click', () => {
        currentGoalDisplay.textContent = `${goal}%`;
        changeGoalModal.classList.remove('hidden');
        newGoalInput.focus();
    });

    // Close modal on Escape key
    changeGoalModal.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            changeGoalModal.classList.add('hidden');
        }
    });

    saveGoalBtn.addEventListener('click', () => {
        const newGoal = parseFloat(newGoalInput.value);
        if (newGoal && newGoal >= 0 && newGoal <= 100) {
            goal = newGoal;
            saveData();
            updateGoalText();
            changeGoalModal.classList.add('hidden');
            newGoalInput.value = '';
        } else {
            alert('Please enter a valid number between 0 and 100.');
            newGoalInput.focus();
        }

    });

    cancelGoalBtn.addEventListener('click', () => {
        changeGoalModal.classList.add('hidden');
    });

    // ===== INITIALIZATION =====
    const updateAll = () => {
        renderSubjectList();
        updateSubjectDetails();
        updateOverallProgress();
    }

    const initializeApp = () => {
        updateGoalText();
        updateAll();
    }

    initializeApp();
})

