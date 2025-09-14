// Main application entry point
class App {
    constructor() {
        this.markingSheet = null;
        this.isInitialized = false;
    }

    init() {
        if (this.isInitialized) return;

        try {
            // Initialize the main marking sheet component
            this.markingSheet = new MarkingSheet();

            // Render the application
            this.render();

            // Set up global event listeners
            this.setupGlobalEvents();

            // Load any saved data
            this.loadInitialData();

            this.isInitialized = true;

            console.log('📊 Marking Sheet Generator initialized successfully');

        } catch (error) {
            console.error('Failed to initialize application:', error);
            this.showError('Failed to initialize the application. Please refresh and try again.');
        }
    }

    render() {
        // The main rendering is handled by the MarkingSheet component
        this.markingSheet.render();
    }

    setupGlobalEvents() {
        // Setup dropdown functionality
        this.setupDropdown();

        // Setup clear data functionality
        this.setupClearData();

        // Auto-save functionality
        let saveTimeout;
        const autoSave = () => {
            clearTimeout(saveTimeout);
            saveTimeout = setTimeout(() => {
                if (this.markingSheet) {
                    this.markingSheet.saveToStorage();
                }
            }, 1000); // Auto-save after 1 second of inactivity
        };

        // Listen for any input changes in the app
        document.addEventListener('input', autoSave);
        document.addEventListener('change', autoSave);

        // Handle browser tab closing (warn if unsaved changes)
        window.addEventListener('beforeunload', (e) => {
            // Could add logic here to check for unsaved changes
            // For now, we auto-save so this is not needed
        });

        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + S to export
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                this.quickExport();
            }

            // Ctrl/Cmd + N to add new unit
            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                e.preventDefault();
                if (this.markingSheet) {
                    this.markingSheet.addUnit();
                }
            }
        });

        // Handle window resize for responsive behavior
        window.addEventListener('resize', this.debounce(() => {
            this.handleResize();
        }, 250));
    }

    loadInitialData() {
        // Data loading is handled by the MarkingSheet component
        // We could add welcome screen or tutorial logic here
        this.showWelcomeMessage();
    }

    showWelcomeMessage() {
        // Only show welcome message if no course data exists
        const hasData = this.markingSheet && this.markingSheet.courseData.courseName;
        if (!hasData) {
            setTimeout(() => {
                console.log('👋 Welcome to the Marking Sheet Generator!');
                console.log('💡 Tip: Use Ctrl+S to quickly export your marking sheet');
                console.log('💡 Tip: Use Ctrl+N to add a new unit');
            }, 1000);
        }
    }

    quickExport() {
        if (this.markingSheet) {
            // Validate before export
            const validation = Validation.validateCourseData(this.markingSheet.courseData);
            if (validation.valid) {
                const excelExport = new ExcelExport(this.markingSheet.courseData);
                excelExport.generateAndDownload();
            } else {
                Validation.showValidationErrors(validation.errors);
            }
        }
    }

    handleResize() {
        // Handle any resize-specific logic
        // Most responsive behavior is handled by CSS
        // Could add dynamic layout adjustments here if needed
    }

    showError(message) {
        // Simple error display - could be enhanced with a proper notification system
        alert(`❌ Error: ${message}`);
    }

    showSuccess(message) {
        // Simple success display - could be enhanced with a proper notification system
        console.log(`✅ Success: ${message}`);
    }

    // Utility function for debouncing events
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    setupDropdown() {
        const dropdownBtn = document.getElementById('settingsDropdown');
        const dropdownMenu = document.querySelector('.dropdown-menu');

        if (dropdownBtn && dropdownMenu) {
            // Toggle dropdown on button click
            dropdownBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                dropdownMenu.classList.toggle('show');
            });

            // Close dropdown when clicking outside
            document.addEventListener('click', (e) => {
                if (!e.target.closest('.dropdown')) {
                    dropdownMenu.classList.remove('show');
                }
            });

            // Close dropdown on escape key
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    dropdownMenu.classList.remove('show');
                }
            });
        }
    }

    setupClearData() {
        const clearDataBtn = document.getElementById('clearAllData');
        if (clearDataBtn) {
            clearDataBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.resetApp();
            });
        }
    }

    // Method to reset the application
    resetApp() {
        if (confirm('⚠️ Are you sure you want to clear all data?\n\nThis will remove:\n• Course name and weights\n• All units and assignments\n• All saved data\n\nThis action cannot be undone.')) {
            // Clear localStorage
            localStorage.removeItem(CONFIG.storage.courseData);
            localStorage.removeItem(CONFIG.storage.preferences);

            // Reload the page to start fresh
            location.reload();
        }
    }

    // Method to export app data for backup
    exportAppData() {
        try {
            const data = Storage.exportData();
            const blob = new Blob([data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'marking-sheet-backup.json';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            this.showSuccess('App data exported successfully');
        } catch (error) {
            console.error('Export failed:', error);
            this.showError('Failed to export app data');
        }
    }

    // Method to import app data from backup
    importAppData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const result = Storage.importData(e.target.result);
                if (result.success) {
                    this.showSuccess('Data imported successfully');
                    location.reload();
                } else {
                    this.showError(`Import failed: ${result.error}`);
                }
            } catch (error) {
                console.error('Import failed:', error);
                this.showError('Invalid backup file format');
            }
        };
        reader.readAsText(file);
    }
}

// Initialize the application when the DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
    app.init();

    // Make app instance globally available for debugging
    window.MarkingSheetApp = app;
});

// Make App class globally available
window.App = App;