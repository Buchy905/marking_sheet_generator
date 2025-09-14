// Application configuration
const CONFIG = {
    // KATC Categories (matching Excel order)
    categories: [
        { key: 'knowledge', label: 'Knowledge', shortLabel: 'K' },
        { key: 'application', label: 'Application', shortLabel: 'A' },
        { key: 'thinking', label: 'Thinking', shortLabel: 'T' },
        { key: 'communication', label: 'Communication', shortLabel: 'C' }
    ],

    // Default weights matching Ontario curriculum standards (K, A, T, C order)
    defaultWeights: {
        knowledge: 15,
        application: 25,
        thinking: 20,
        communication: 10,
        cca: 30
    },

    // Excel export settings
    excel: {
        fileName: 'marking-sheet',
        sheetName: 'Sheet1',
        startRow: 1,
        startCol: 1
    },

    // Local storage keys
    storage: {
        courseData: 'marking-sheet-course-data',
        preferences: 'marking-sheet-preferences'
    }
};

// Make config globally available
window.CONFIG = CONFIG;