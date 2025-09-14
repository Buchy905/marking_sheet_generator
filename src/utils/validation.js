// Input validation utilities
class Validation {
    static validateCourseName(courseName) {
        if (!courseName || courseName.trim().length === 0) {
            return { valid: false, message: 'Course name is required' };
        }
        if (courseName.length > 50) {
            return { valid: false, message: 'Course name must be 50 characters or less' };
        }
        return { valid: true };
    }

    static validateUnitName(unitName) {
        if (!unitName || unitName.trim().length === 0) {
            return { valid: false, message: 'Unit name is required' };
        }
        if (unitName.length > 100) {
            return { valid: false, message: 'Unit name must be 100 characters or less' };
        }
        return { valid: true };
    }

    static validateAssignmentName(assignmentName) {
        if (!assignmentName || assignmentName.trim().length === 0) {
            return { valid: false, message: 'Assignment name is required' };
        }
        if (assignmentName.length > 100) {
            return { valid: false, message: 'Assignment name must be 100 characters or less' };
        }
        return { valid: true };
    }

    static validateMarkValue(value) {
        if (value === '' || value === null || value === undefined) {
            return { valid: true }; // Empty values are allowed
        }

        const numValue = parseInt(value);
        if (isNaN(numValue)) {
            return { valid: false, message: 'Mark must be a number' };
        }
        if (numValue < 0) {
            return { valid: false, message: 'Mark cannot be negative' };
        }
        if (numValue > 1000) {
            return { valid: false, message: 'Mark cannot exceed 1000' };
        }
        return { valid: true, value: numValue };
    }

    static validateWeight(weight) {
        const numWeight = parseInt(weight);
        if (isNaN(numWeight)) {
            return { valid: false, message: 'Weight must be a number' };
        }
        if (numWeight < 0) {
            return { valid: false, message: 'Weight cannot be negative' };
        }
        if (numWeight > 100) {
            return { valid: false, message: 'Weight cannot exceed 100%' };
        }
        return { valid: true, value: numWeight };
    }

    static validateCourseData(courseData) {
        const errors = [];

        // Validate course name
        const courseNameValidation = this.validateCourseName(courseData.courseName);
        if (!courseNameValidation.valid) {
            errors.push(`Course: ${courseNameValidation.message}`);
        }

        // Validate weights sum to 100%
        const totalWeight = Object.values(courseData.weights).reduce((sum, weight) => sum + weight, 0);
        if (Math.abs(totalWeight - 100) > 0.01) {
            errors.push(`Weights must sum to 100% (currently ${totalWeight}%). Check K + A + T + C + CCA = 100%`);
        }

        // Validate units
        if (courseData.units.length === 0) {
            errors.push('At least one unit is required');
        }

        courseData.units.forEach((unit, unitIndex) => {
            const unitValidation = this.validateUnitName(unit.name);
            if (!unitValidation.valid) {
                errors.push(`Unit ${unitIndex + 1}: ${unitValidation.message}`);
            }

            if (unit.assignments.length === 0) {
                errors.push(`Unit "${unit.name}" must have at least one assignment`);
            }

            unit.assignments.forEach((assignment, assignmentIndex) => {
                const assignmentValidation = this.validateAssignmentName(assignment.name);
                if (!assignmentValidation.valid) {
                    errors.push(`Unit "${unit.name}", Assignment ${assignmentIndex + 1}: ${assignmentValidation.message}`);
                }

                // Check that at least one category has a value
                const hasAnyValue = Object.keys(assignment).some(key =>
                    key !== 'name' && (assignment[key] && assignment[key] > 0)
                );
                if (!hasAnyValue) {
                    errors.push(`Unit "${unit.name}", Assignment "${assignment.name}": Must have at least one category with a mark value`);
                }

                // Validate individual mark values
                ['knowledge', 'thinking', 'communication', 'application'].forEach(category => {
                    if (assignment[category] !== undefined && assignment[category] !== '') {
                        const markValidation = this.validateMarkValue(assignment[category]);
                        if (!markValidation.valid) {
                            errors.push(`Unit "${unit.name}", Assignment "${assignment.name}", ${category}: ${markValidation.message}`);
                        }
                    }
                });
            });
        });

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }

    static showValidationErrors(errors) {
        const errorMessage = `Please fix the following issues:\n\n${errors.join('\n')}`;
        alert(errorMessage);
    }

    static highlightInvalidField(fieldElement) {
        fieldElement.style.borderColor = '#dc3545';
        fieldElement.style.boxShadow = '0 0 0 0.2rem rgba(220, 53, 69, 0.25)';

        // Remove highlight after 3 seconds
        setTimeout(() => {
            fieldElement.style.borderColor = '';
            fieldElement.style.boxShadow = '';
        }, 3000);
    }
}

// Make available globally
window.Validation = Validation;