// Local storage utilities
class Storage {
    static saveCourseData(courseData) {
        try {
            localStorage.setItem(CONFIG.storage.courseData, JSON.stringify(courseData));
            return true;
        } catch (error) {
            console.error('Failed to save course data:', error);
            return false;
        }
    }

    static loadCourseData() {
        try {
            const saved = localStorage.getItem(CONFIG.storage.courseData);
            if (saved) {
                return JSON.parse(saved);
            }
        } catch (error) {
            console.error('Failed to load course data:', error);
        }

        // Return default structure if no saved data or error
        return {
            courseName: '',
            units: [],
            weights: { ...CONFIG.defaultWeights }
        };
    }

    static savePreferences(preferences) {
        try {
            localStorage.setItem(CONFIG.storage.preferences, JSON.stringify(preferences));
            return true;
        } catch (error) {
            console.error('Failed to save preferences:', error);
            return false;
        }
    }

    static loadPreferences() {
        try {
            const saved = localStorage.getItem(CONFIG.storage.preferences);
            if (saved) {
                return JSON.parse(saved);
            }
        } catch (error) {
            console.error('Failed to load preferences:', error);
        }

        // Return default preferences
        return {
            autoSave: true,
            theme: 'light',
            exportFormat: 'xlsx'
        };
    }

    static clearAllData() {
        try {
            localStorage.removeItem(CONFIG.storage.courseData);
            localStorage.removeItem(CONFIG.storage.preferences);
            return true;
        } catch (error) {
            console.error('Failed to clear data:', error);
            return false;
        }
    }

    static exportData() {
        const courseData = this.loadCourseData();
        const preferences = this.loadPreferences();

        const exportData = {
            version: '1.0',
            timestamp: new Date().toISOString(),
            courseData,
            preferences
        };

        return JSON.stringify(exportData, null, 2);
    }

    static importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);

            if (!data.version || !data.courseData) {
                throw new Error('Invalid data format');
            }

            // Validate the structure
            if (!data.courseData.units || !Array.isArray(data.courseData.units)) {
                throw new Error('Invalid course data structure');
            }

            // Save the imported data
            this.saveCourseData(data.courseData);

            if (data.preferences) {
                this.savePreferences(data.preferences);
            }

            return { success: true };

        } catch (error) {
            console.error('Failed to import data:', error);
            return { success: false, error: error.message };
        }
    }

    static getStorageInfo() {
        try {
            const courseData = localStorage.getItem(CONFIG.storage.courseData);
            const preferences = localStorage.getItem(CONFIG.storage.preferences);

            return {
                hasCourseData: !!courseData,
                hasPreferences: !!preferences,
                courseDataSize: courseData ? courseData.length : 0,
                preferencesSize: preferences ? preferences.length : 0,
                totalSize: (courseData?.length || 0) + (preferences?.length || 0)
            };
        } catch (error) {
            console.error('Failed to get storage info:', error);
            return null;
        }
    }
}

// Make available globally
window.Storage = Storage;