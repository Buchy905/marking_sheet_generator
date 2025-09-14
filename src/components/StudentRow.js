// Student row component (placeholder for future enhancements)
class StudentRow {
    constructor(studentData) {
        this.studentData = studentData || {
            name: '',
            marks: {}
        };
    }

    render() {
        // This component is not used in the current implementation
        // since we're only generating Excel templates, not managing student data
        // Keeping it as placeholder for potential future features
        return '';
    }

    // Future functionality could include:
    // - Student name management
    // - Grade entry and calculation
    // - Progress tracking per student
    // - Individual student reports
}

// Make available globally
window.StudentRow = StudentRow;