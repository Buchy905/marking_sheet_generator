// Main marking sheet component
class MarkingSheet {
    constructor() {
        this.courseData = {
            courseName: '',
            units: [],
            weights: { ...CONFIG.defaultWeights }
        };
        this.loadFromStorage();
    }

    render() {
        this.renderCourseSetup();
        this.renderUnits();
        this.renderExportTools();
    }

    renderCourseSetup() {
        const container = document.getElementById('course-setup');
        container.innerHTML = `
            <h2>📚 Course Setup</h2>
            <div class="row">
                <div class="col-4">
                    <div class="form-group">
                        <label for="course-name" style="display: block; text-align: center; margin-bottom: 0.5rem;">Course Name</label>
                        <input type="text" id="course-name" class="form-control"
                               value="${this.courseData.courseName}"
                               placeholder="e.g., MDM4U">
                    </div>
                </div>
                <div class="col-8">
                    <div class="form-group">
                        <label style="display: block; text-align: center; margin-bottom: 0.5rem;">Category Weights (%)</label>
                        <div style="display: flex; justify-content: center; align-items: center; gap: 1rem;">
                            <div class="weights-container" style="display: flex; gap: 1rem;">
                                ${CONFIG.categories.map(cat => `
                                    <div style="text-align: center;">
                                        <input type="number" class="form-control weight-input"
                                               data-category="${cat.key}"
                                               value="${this.courseData.weights[cat.key]}"
                                               min="0" max="100" style="width: 60px;">
                                        <div style="font-size: 0.9rem; margin-top: 0.25rem;">${cat.shortLabel}</div>
                                    </div>
                                `).join('')}
                                <div style="text-align: center;">
                                    <input type="number" class="form-control weight-input"
                                           data-category="cca"
                                           value="${this.courseData.weights.cca}"
                                           min="0" max="100" style="width: 60px;">
                                    <div style="font-size: 0.9rem; margin-top: 0.25rem;">CCA</div>
                                </div>
                            </div>
                            <div style="margin-left: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <span style="font-size: 0.9rem; color: #6c757d;">Total:</span>
                                <span id="weight-total" style="font-size: 1.1rem; font-weight: bold; min-width: 40px; text-align: center;">100</span>
                                <span style="font-size: 0.9rem; color: #6c757d;">%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.bindCourseEvents();
        this.updateWeightTotal();
    }

    renderUnits() {
        const container = document.getElementById('units-container');
        container.innerHTML = `
            <h2>📖 Units & Assignments</h2>
            <div id="units-list">
                ${this.courseData.units.map((unit, index) => this.renderUnit(unit, index)).join('')}
            </div>
            <button class="btn btn-primary" id="add-unit">+ Add Unit</button>
        `;

        this.bindUnitEvents();
    }


    renderUnit(unit, unitIndex) {
        const isCCAUnit = unit.name === 'CCA';
        return `
            <div class="unit-card" data-unit-index="${unitIndex}">
                <div class="unit-header d-flex justify-content-between align-items-center">
                    <input type="text" class="form-control unit-name"
                           value="${unit.name}" placeholder="Unit name"
                           style="max-width: 300px;" ${isCCAUnit ? 'readonly' : ''}>
                    ${!isCCAUnit ? '<button class="btn btn-danger btn-sm delete-unit">Delete Unit</button>' : ''}
                </div>

                <div class="assignments-container mt-3">
                    <!-- Assignment Headers (only once per unit) -->
                    <div class="assignment-headers">
                        <div class="row">
                            <div class="col-3"><strong>Activity Name</strong></div>
                            ${CONFIG.categories.map(cat => `
                                <div class="col-2 text-center"><strong>${cat.shortLabel} (out of)</strong></div>
                            `).join('')}
                            <div class="col-1"></div>
                        </div>
                    </div>

                    <div class="assignments-list">
                        ${unit.assignments.map((assignment, assignmentIndex) =>
                            this.renderAssignment(assignment, unitIndex, assignmentIndex)
                        ).join('')}
                    </div>
                    ${!isCCAUnit ? '<button class="btn btn-secondary btn-sm add-assignment">+ Add Assignment</button>' : ''}
                </div>
            </div>
        `;
    }

    renderAssignment(assignment, unitIndex, assignmentIndex) {
        return `
            <div class="assignment-row" data-unit-index="${unitIndex}" data-assignment-index="${assignmentIndex}">
                <div class="row align-items-center">
                    <div class="col-3">
                        <input type="text" class="form-control assignment-name"
                               value="${assignment.name}" placeholder="Assignment name">
                    </div>
                    ${CONFIG.categories.map(cat => `
                        <div class="col-2">
                            <input type="number" class="form-control assignment-mark"
                                   data-category="${cat.key}"
                                   value="${assignment[cat.key] || ''}"
                                   placeholder="0" min="0">
                        </div>
                    `).join('')}
                    <div class="col-1">
                        <button class="btn btn-danger btn-sm delete-assignment">×</button>
                    </div>
                </div>
            </div>
        `;
    }

    renderExportTools() {
        const container = document.getElementById('export-section');
        const exportTools = new ExportTools(this.courseData);
        container.innerHTML = exportTools.render();
        exportTools.bindEvents();
    }

    bindCourseEvents() {
        // Course name change
        document.getElementById('course-name').addEventListener('input', (e) => {
            this.courseData.courseName = e.target.value;
            this.saveToStorage();
        });

        // Weight changes
        document.querySelectorAll('.weight-input').forEach(input => {
            input.addEventListener('input', (e) => {
                const category = e.target.dataset.category;
                this.courseData.weights[category] = parseInt(e.target.value) || 0;
                this.updateWeightTotal();
                this.saveToStorage();
            });
        });
    }

    bindUnitEvents() {
        // Add unit
        document.getElementById('add-unit').addEventListener('click', () => {
            this.addUnit();
        });

        // Unit name changes
        document.querySelectorAll('.unit-name').forEach(input => {
            input.addEventListener('input', (e) => {
                const unitIndex = parseInt(e.target.closest('.unit-card').dataset.unitIndex);
                this.courseData.units[unitIndex].name = e.target.value;
                this.saveToStorage();
            });
        });

        // Delete unit
        document.querySelectorAll('.delete-unit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const unitIndex = parseInt(e.target.closest('.unit-card').dataset.unitIndex);
                this.deleteUnit(unitIndex);
            });
        });

        // Add assignment
        document.querySelectorAll('.add-assignment').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const unitIndex = parseInt(e.target.closest('.unit-card').dataset.unitIndex);
                this.addAssignment(unitIndex);
            });
        });

        // Assignment name changes
        document.querySelectorAll('.assignment-name').forEach(input => {
            input.addEventListener('input', (e) => {
                const row = e.target.closest('.assignment-row');
                const unitIndex = parseInt(row.dataset.unitIndex);
                const assignmentIndex = parseInt(row.dataset.assignmentIndex);
                this.courseData.units[unitIndex].assignments[assignmentIndex].name = e.target.value;
                this.saveToStorage();
            });
        });

        // Assignment mark changes
        document.querySelectorAll('.assignment-mark').forEach(input => {
            input.addEventListener('input', (e) => {
                const row = e.target.closest('.assignment-row');
                const unitIndex = parseInt(row.dataset.unitIndex);
                const assignmentIndex = parseInt(row.dataset.assignmentIndex);
                const category = e.target.dataset.category;
                const value = parseInt(e.target.value) || 0;

                this.courseData.units[unitIndex].assignments[assignmentIndex][category] = value;
                this.saveToStorage();
            });
        });

        // Delete assignment
        document.querySelectorAll('.delete-assignment').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const row = e.target.closest('.assignment-row');
                const unitIndex = parseInt(row.dataset.unitIndex);
                const assignmentIndex = parseInt(row.dataset.assignmentIndex);
                this.deleteAssignment(unitIndex, assignmentIndex);
            });
        });
    }

    ensureCCAUnit() {
        // Check if CCA unit already exists
        const ccaExists = this.courseData.units.some(unit => unit.name === 'CCA');

        if (!ccaExists) {
            // Add CCA unit with Culminating Activity assignment
            const ccaUnit = {
                name: 'CCA',
                assignments: [{
                    name: 'Culminating Activity',
                    knowledge: 0,
                    thinking: 0,
                    communication: 0,
                    application: 0
                }]
            };
            this.courseData.units.push(ccaUnit);
            this.saveToStorage();
        }
    }

    addUnit() {
        // Find the CCA unit index to insert before it
        const ccaIndex = this.courseData.units.findIndex(unit => unit.name === 'CCA');
        const insertIndex = ccaIndex >= 0 ? ccaIndex : this.courseData.units.length;

        const newUnit = {
            name: `Unit ${this.courseData.units.length}`,
            assignments: []
        };

        this.courseData.units.splice(insertIndex, 0, newUnit);
        this.saveToStorage();
        this.renderUnits();
    }

    deleteUnit(unitIndex) {
        const unit = this.courseData.units[unitIndex];

        // Prevent deleting CCA unit
        if (unit && unit.name === 'CCA') {
            alert('Cannot delete the CCA unit. It is required for every course.');
            return;
        }

        this.courseData.units.splice(unitIndex, 1);
        this.saveToStorage();
        this.renderUnits();
    }

    addAssignment(unitIndex) {
        const newAssignment = {
            name: `Assignment ${this.courseData.units[unitIndex].assignments.length + 1}`,
            knowledge: 0,
            thinking: 0,
            communication: 0,
            application: 0
        };
        this.courseData.units[unitIndex].assignments.push(newAssignment);
        this.saveToStorage();
        this.renderUnits();
    }

    deleteAssignment(unitIndex, assignmentIndex) {
        this.courseData.units[unitIndex].assignments.splice(assignmentIndex, 1);
        this.saveToStorage();
        this.renderUnits();
    }

    saveToStorage() {
        localStorage.setItem(CONFIG.storage.courseData, JSON.stringify(this.courseData));
    }

    loadFromStorage() {
        const saved = localStorage.getItem(CONFIG.storage.courseData);
        if (saved) {
            const savedData = JSON.parse(saved);
            // Check if weights need updating to new defaults
            const hasOldWeights = savedData.weights &&
                (savedData.weights.knowledge === 25 || !savedData.weights.cca);

            this.courseData = {
                ...savedData,
                // Use new defaults if old equal weights detected or CCA missing
                weights: hasOldWeights ? { ...CONFIG.defaultWeights } : { ...CONFIG.defaultWeights, ...savedData.weights }
            };
        }
        // Ensure CCA unit exists after loading
        this.ensureCCAUnit();
    }

    updateWeightTotal() {
        // Calculate total of all weights
        const total = Object.values(this.courseData.weights).reduce((sum, weight) => sum + (weight || 0), 0);

        // Get the total display element
        const totalElement = document.getElementById('weight-total');
        if (totalElement) {
            // Update the text
            totalElement.textContent = total;

            // Update styling based on whether it equals 100
            if (total === 100) {
                totalElement.style.color = '#6c757d'; // Grey when correct
            } else {
                totalElement.style.color = '#dc3545'; // Red when incorrect
            }
        }
    }
}

// Make available globally
window.MarkingSheet = MarkingSheet;