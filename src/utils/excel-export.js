// Excel export utility using SheetJS
class ExcelExport {
    constructor(courseData) {
        this.courseData = courseData;
    }

    generateAndDownload() {
        if (!window.ExcelJS) {
            alert('Excel export library not loaded. Please refresh the page and try again.');
            return;
        }

        try {
            this.generateExcelJSFile();
        } catch (error) {
            console.error('❌ Excel export failed:', error);
            alert('Failed to export Excel file. Please try again.');
        }
    }

    async generateExcelJSFile() {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Sheet1');

        // Build the data structure
        const data = this.buildExcelData();

        // Add data to worksheet
        data.forEach((row, rowIndex) => {
            const excelRow = worksheet.getRow(rowIndex + 1);
            row.forEach((cell, colIndex) => {
                const excelCell = excelRow.getCell(colIndex + 1);

                if (cell && typeof cell === 'object' && cell.f) {
                    // Formula cell
                    excelCell.value = { formula: cell.f.substring(1) }; // Remove = from formula
                } else {
                    // Regular value
                    excelCell.value = cell || '';
                }
            });
        });

        // Apply styling with ExcelJS using separate styling module
        const excelStyles = new ExcelStyles(this.assignmentCategories);
        excelStyles.applyAllStyling(worksheet);

        // Add merged cells
        this.addExcelJSMergedCells(worksheet);

        // Set column widths
        worksheet.columns = [
            { width: 12 }, // A: Units
            { width: 45 }, // B: Assignment names
            { width: 13 }, // C: K mark
            { width: 13 }, // D: K %
            { width: 13 }, // E: A mark
            { width: 13 }, // F: A %
            { width: 13 }, // G: T mark
            { width: 13 }, // H: T %
            { width: 13 }, // I: C mark
            { width: 13 }, // J: C %
            { width: 4 },  // K: space
            { width: 8 },  // L: K avg
            { width: 8 },  // M: A avg
            { width: 8 },  // N: T avg
            { width: 8 },  // O: C avg
            { width: 10 }  // P: Total
        ];

        // Freeze the top 2 rows (course name and headers)
        worksheet.views = [{
            state: 'frozen',
            ySplit: 2,    // Freeze first 2 rows
            topLeftCell: 'A3'  // First unfrozen cell
        }];

        // Generate and download file
        const filename = `${this.courseData.courseName || 'marking-sheet'}.xlsx`;
        const buffer = await workbook.xlsx.writeBuffer();

        // Download the file
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(url);

        console.log('✅ Excel file generated successfully with ExcelJS');
    }

    buildExcelData() {
        const data = [];
        this.mergeRanges = [];
        this.assignmentCategories = []; // Track which categories each assignment uses
        this.ccaAssignmentRows = []; // Track CCA assignment rows for CCA Average calculation
        this.firstCCARow = null; // Track the first CCA assignment row

        // Row 1: Course name in B1 (will be merged B1:J1)
        data.push(['', this.courseData.courseName]);

        // Row 2: Headers exactly like original (K, A, T, C order)
        data.push([
            '', 'Task', 'K mark', 'K %', 'A mark', 'A %', 'T mark', 'T %', 'C mark', 'C %',
            '', 'K', 'A', 'T', 'C', 'Total'
        ]);

        let currentRow = 3;

        // Build units and assignments exactly like original structure
        this.courseData.units.forEach((unit, unitIndex) => {
            const unitStartRow = currentRow;
            const isCCAUnit = unit.name.toLowerCase().includes('cca') || unit.name.toLowerCase().includes('culminating');

            unit.assignments.forEach((assignment) => {
                // Track which categories this assignment uses
                const assignmentCategoryInfo = {
                    row: currentRow,
                    knowledge: assignment.knowledge > 0,
                    application: assignment.application > 0,
                    thinking: assignment.thinking > 0,
                    communication: assignment.communication > 0
                };
                this.assignmentCategories.push(assignmentCategoryInfo);

                // Track CCA assignment rows for CCA Average calculation
                if (isCCAUnit) {
                    this.ccaAssignmentRows.push(currentRow);
                    // Track the first CCA row for category average calculations
                    if (this.firstCCARow === null) {
                        this.firstCCARow = currentRow;
                    }
                }

                // First row: formulas and running averages
                const formulaRow = ['', assignment.name]; // A empty, B has assignment name

                // Add percentage formulas (current row / next row) - hide if no mark entered
                if (assignment.knowledge > 0) {
                    formulaRow[3] = { f: `=IF(C${currentRow}="","",C${currentRow}/C${currentRow + 1})` };
                    // Track percentage column merge for D column
                    this.mergeRanges.push(`D${currentRow}:D${currentRow + 1}`);
                }
                if (assignment.application > 0) {
                    formulaRow[5] = { f: `=IF(E${currentRow}="","",E${currentRow}/E${currentRow + 1})` };
                    // Track percentage column merge for F column
                    this.mergeRanges.push(`F${currentRow}:F${currentRow + 1}`);
                }
                if (assignment.thinking > 0) {
                    formulaRow[7] = { f: `=IF(G${currentRow}="","",G${currentRow}/G${currentRow + 1})` };
                    // Track percentage column merge for H column
                    this.mergeRanges.push(`H${currentRow}:H${currentRow + 1}`);
                }
                if (assignment.communication > 0) {
                    formulaRow[9] = { f: `=IF(I${currentRow}="","",I${currentRow}/I${currentRow + 1})` };
                    // Track percentage column merge for J column
                    this.mergeRanges.push(`J${currentRow}:J${currentRow + 1}`);
                }

                // Add running averages (L-P) - use IFERROR to handle #DIV/0 (K, A, T, C order)
                formulaRow[11] = { f: `=IFERROR(AVERAGE($D$3:D${currentRow}),"")` }; // K avg
                formulaRow[12] = { f: `=IFERROR(AVERAGE($F$3:F${currentRow}),"")` }; // A avg
                formulaRow[13] = { f: `=IFERROR(AVERAGE($H$3:H${currentRow}),"")` }; // T avg
                formulaRow[14] = { f: `=IFERROR(AVERAGE($J$3:J${currentRow}),"")` }; // C avg
                // Total formula will be updated after we know weights positions
                formulaRow[15] = ''; // Placeholder, will be updated later

                data.push(formulaRow);
                currentRow++;

                // Second row: "out of" values
                const outOfRow = ['', ''];
                if (assignment.knowledge > 0) outOfRow[2] = assignment.knowledge;
                if (assignment.application > 0) outOfRow[4] = assignment.application;
                if (assignment.thinking > 0) outOfRow[6] = assignment.thinking;
                if (assignment.communication > 0) outOfRow[8] = assignment.communication;

                data.push(outOfRow);

                // Track B column merges for assignment names (pairs of rows)
                this.mergeRanges.push(`B${currentRow-1}:B${currentRow}`);

                currentRow++;
            });

            // Add unit name to first assignment row and track unit merge
            const unitEndRow = currentRow - 1;
            data[unitStartRow - 1][0] = unit.name; // A column
            this.mergeRanges.push(`A${unitStartRow}:A${unitEndRow}`);
        });

        // Add summary section right after assignments with a blank row
        data.push(['']); // Blank row
        const summaryStartRow = data.length + 1; // Track where summary starts (1-indexed)
        const lastAssignmentRow = currentRow - 1; // Last assignment row (before CCA section)
        this.weightsRowStart = summaryStartRow + 3; // Store for formula references (reduced by 1 since we removed CCA AVG row)
        this.addSummarySection(data, summaryStartRow, lastAssignmentRow, this.ccaAssignmentRows, this.firstCCARow);

        // Update all Total formulas now that we know the weights positions
        this.updateTotalFormulas(data);

        return data;
    }

    addSummarySection(data, summaryStartRow, lastAssignmentRow, ccaAssignmentRows, firstCCARow) {
        // Add summary starting from current position (one row less since we removed CCA AVG row)
        const weightsRowStart = summaryStartRow + 3; // Weights start 3 rows after summary starts
        const categoryAveragesRow = summaryStartRow + 1; // Row with category averages (2nd row of summary)

        // Build CCA Average formula - sum of D, F, H, J cells from CCA assignments
        let ccaFormula = '';
        if (ccaAssignmentRows && ccaAssignmentRows.length > 0) {
            const ccaCells = [];
            ccaAssignmentRows.forEach(row => {
                ccaCells.push(`D${row}`, `F${row}`, `H${row}`, `J${row}`);
            });
            ccaFormula = `=IFERROR(AVERAGE(${ccaCells.join(',')}),"")`;
        } else {
            // Fallback if no CCA assignments found
            ccaFormula = `=IFERROR(AVERAGE(D${categoryAveragesRow},F${categoryAveragesRow},H${categoryAveragesRow},J${categoryAveragesRow}),"")`;
        }

        // Row 1: Category headers (K, A, T, C order) - text in master cells of merges (leftmost cell)
        const categoryRow = ['', 'Category', 'Knowledge and Understanding', '', 'Application', '', 'Thinking', '', 'Communication', ''];
        data.push(categoryRow);

        // Add merge ranges for category headers (merge with left cells)
        this.mergeRanges.push(`C${summaryStartRow}:D${summaryStartRow}`); // Knowledge and Understanding
        this.mergeRanges.push(`E${summaryStartRow}:F${summaryStartRow}`); // Application
        this.mergeRanges.push(`G${summaryStartRow}:H${summaryStartRow}`); // Thinking
        this.mergeRanges.push(`I${summaryStartRow}:J${summaryStartRow}`); // Communication

        // Add merge ranges for Average row cells under category headers
        const averageRow = summaryStartRow + 1;
        this.mergeRanges.push(`C${averageRow}:D${averageRow}`); // Knowledge and Understanding average
        this.mergeRanges.push(`E${averageRow}:F${averageRow}`); // Application average
        this.mergeRanges.push(`G${averageRow}:H${averageRow}`); // Thinking average
        this.mergeRanges.push(`I${averageRow}:J${averageRow}`); // Communication average

        // Row 2: Category averages with formula objects (K, A, T, C order) - use dynamic range ending BEFORE CCA
        // Calculate end row for category averages (stop before CCA, fallback to lastAssignmentRow)
        const categoryEndRow = firstCCARow ? firstCCARow - 1 : lastAssignmentRow;
        // Move formulas to master cells (C, E, G, I) since we're merging with the right cells (D, F, H, J)
        const avgRow = ['', 'Average', { f: `=IFERROR(AVERAGE(D3:D${categoryEndRow}),"")` }, '', { f: `=IFERROR(AVERAGE(F3:F${categoryEndRow}),"")` }, '', { f: `=IFERROR(AVERAGE(H3:H${categoryEndRow}),"")` }, '', { f: `=IFERROR(AVERAGE(J3:J${categoryEndRow}),"")` }, ''];
        data.push(avgRow);

        // Row 3: Empty
        data.push(['']);

        // Weights section (K, A, T, C order) - convert percentages to decimals and reference dynamic category averages
        // Each row multiplies its own C column (average) by its own E column (weight)
        // Reference C, E, G, I instead of D, F, H, J since formulas moved to master cells of merged ranges
        data.push(['', 'Knowledge Average', { f: `=IFERROR(C${categoryAveragesRow},"")` }, '✓', this.courseData.weights.knowledge / 100, '', { f: `=IFERROR(C${weightsRowStart}*E${weightsRowStart},"")` }]);
        data.push(['', 'Application Average', { f: `=IFERROR(E${categoryAveragesRow},"")` }, '✓', this.courseData.weights.application / 100, '', { f: `=IFERROR(C${weightsRowStart + 1}*E${weightsRowStart + 1},"")` }]);
        data.push(['', 'Thinking Average', { f: `=IFERROR(G${categoryAveragesRow},"")` }, '✓', this.courseData.weights.thinking / 100, '', { f: `=IFERROR(C${weightsRowStart + 2}*E${weightsRowStart + 2},"")` }]);
        data.push(['', 'Communication Average', { f: `=IFERROR(I${categoryAveragesRow},"")` }, '✓', this.courseData.weights.communication / 100, '', { f: `=IFERROR(C${weightsRowStart + 3}*E${weightsRowStart + 3},"")` }]);
        data.push(['', 'CCA Average', { f: ccaFormula }, 'x', this.courseData.weights.cca / 100, '', { f: `=IFERROR(C${weightsRowStart + 4}*E${weightsRowStart + 4},"")` }]);

        // Final mark row - sum of the 5 calculated values above (merge E and F columns)
        const finalMarkRow = weightsRowStart + 5; // Row after the 5 weight calculations
        data.push(['', '', '', '', 'Final mark', '', { f: `=IFERROR(SUM(G${weightsRowStart}:G${weightsRowStart + 4}),"")` }]);

        // Add merge range for final mark cell (E and F)
        this.mergeRanges.push(`E${finalMarkRow}:F${finalMarkRow}`);
    }

    updateTotalFormulas(data) {
        // Update all Total column formulas to use dynamic weight references
        // Weights are in column E at positions: weightsRowStart, weightsRowStart+1, weightsRowStart+2, weightsRowStart+3
        const kWeightRow = this.weightsRowStart;
        const aWeightRow = this.weightsRowStart + 1;
        const tWeightRow = this.weightsRowStart + 2;
        const cWeightRow = this.weightsRowStart + 3;

        // Find all rows that have Total formulas (column index 15, which is P)
        for (let i = 0; i < data.length; i++) {
            if (data[i] && data[i][15] === '') { // Our placeholder
                const currentRow = i + 1; // Convert to 1-indexed Excel row
                // Use IFERROR to handle cases where some categories have no values
                data[i][15] = { f: `=IFERROR((IFERROR(L${currentRow},0)*$E$${kWeightRow}+IFERROR(M${currentRow},0)*$E$${aWeightRow}+IFERROR(N${currentRow},0)*$E$${tWeightRow}+IFERROR(O${currentRow},0)*$E$${cWeightRow})/SUM($E$${kWeightRow}:$E$${cWeightRow}),"")` };
            }
        }
    }

    addMergedCells(worksheet) {
        if (!worksheet['!merges']) {
            worksheet['!merges'] = [];
        }

        // Merge course name B1:J1
        worksheet['!merges'].push(XLSX.utils.decode_range('B1:J1'));

        // Add all the tracked merge ranges
        this.mergeRanges.forEach(range => {
            worksheet['!merges'].push(XLSX.utils.decode_range(range));
        });
    }












    addExcelJSMergedCells(worksheet) {
        // Merge course name B1:J1
        worksheet.mergeCells('B1:J1');

        // Add all tracked merge ranges
        this.mergeRanges.forEach(range => {
            worksheet.mergeCells(range);
        });
    }

}

// Make available globally
window.ExcelExport = ExcelExport;