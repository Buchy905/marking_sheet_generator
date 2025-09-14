// Export tools component for Excel generation and current grade calculation
class ExportTools {
    constructor(courseData) {
        this.courseData = courseData;
        this.currentCalculateUpTo = null;
    }

    render() {
        return `
            <h2>📤 Export Excel Marking Sheet</h2>

            <div class="export-options">
                <button id="export-excel" class="btn btn-success">
                    📊 Export to Excel
                </button>
            </div>
        `;
    }

    bindEvents() {
        // Export to Excel
        document.getElementById('export-excel').addEventListener('click', () => {
            this.exportToExcel();
        });
    }

    exportToExcel() {
        if (!this.courseData.courseName) {
            alert('Please enter a course name before exporting.');
            return;
        }

        if (this.courseData.units.length === 0) {
            alert('Please add at least one unit with assignments before exporting.');
            return;
        }

        // Use the ExcelExport utility
        const excelExport = new ExcelExport(this.courseData);
        excelExport.generateAndDownload();
    }
}

// Make available globally
window.ExportTools = ExportTools;