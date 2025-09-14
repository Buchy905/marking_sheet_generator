// Grade calculation utilities
class GradeCalculations {
    static calculateCategoryPercentage(marks, outOf) {
        const totalMarks = marks.reduce((sum, mark) => sum + (mark || 0), 0);
        const totalPossible = outOf.reduce((sum, possible) => sum + (possible || 0), 0);

        if (totalPossible === 0) return 0;
        return (totalMarks / totalPossible) * 100;
    }

    static calculateWeightedGrade(categoryPercentages, weights) {
        let totalWeightedScore = 0;
        let totalWeight = 0;

        Object.keys(categoryPercentages).forEach(category => {
            if (categoryPercentages[category] > 0) {
                totalWeightedScore += categoryPercentages[category] * (weights[category] / 100);
                totalWeight += weights[category];
            }
        });

        if (totalWeight === 0) return 0;
        return (totalWeightedScore / totalWeight) * 100;
    }

    static getAssignmentsUpTo(courseData, assignmentIndex) {
        const allAssignments = [];
        let currentIndex = 0;

        for (const unit of courseData.units) {
            for (const assignment of unit.assignments) {
                if (currentIndex <= assignmentIndex) {
                    allAssignments.push({
                        ...assignment,
                        unitName: unit.name,
                        globalIndex: currentIndex
                    });
                }
                currentIndex++;
            }
        }

        return allAssignments;
    }

    static calculateCurrentGrade(courseData, upToAssignmentIndex) {
        const includedAssignments = this.getAssignmentsUpTo(courseData, upToAssignmentIndex);

        const categoryTotals = {
            knowledge: { possible: 0, earned: 0 },
            thinking: { possible: 0, earned: 0 },
            communication: { possible: 0, earned: 0 },
            application: { possible: 0, earned: 0 }
        };

        // Sum up all possible points for each category
        includedAssignments.forEach(assignment => {
            Object.keys(categoryTotals).forEach(category => {
                categoryTotals[category].possible += assignment[category] || 0;
            });
        });

        // Calculate percentages (marks would come from Excel, so this is just structure)
        const categoryPercentages = {};
        Object.keys(categoryTotals).forEach(category => {
            categoryPercentages[category] = categoryTotals[category].possible > 0 ? null : 0;
        });

        return {
            categoryTotals,
            categoryPercentages,
            overallGrade: null, // Would be calculated from actual marks
            includedAssignments: includedAssignments.length
        };
    }

    static validateWeights(weights) {
        const total = Object.values(weights).reduce((sum, weight) => sum + weight, 0);
        return Math.abs(total - 100) < 0.01; // Allow for floating point precision
    }

    static normalizeWeights(weights) {
        const total = Object.values(weights).reduce((sum, weight) => sum + weight, 0);
        if (total === 0) return weights;

        const normalized = {};
        Object.keys(weights).forEach(category => {
            normalized[category] = (weights[category] / total) * 100;
        });
        return normalized;
    }
}

// Make available globally
window.GradeCalculations = GradeCalculations;