// Excel styling utility for marking sheet generator
class ExcelStyles {
    constructor(assignmentCategories = []) {
        this.assignmentCategories = assignmentCategories;

        // Border style constants
        this.BORDERS = {
            MEDIUM: { style: 'medium' },
            THIN: { style: 'thin' },
            NONE: { style: 'none' }
        };

        // Column groups for easier maintenance
        this.COLUMNS = {
            VERTICAL_DIVIDERS: [1, 2, 4, 6, 8, 10], // A|B, B|C, D|E, F|G, H|I, J|K
            VERTICAL_DIVIDERS_LEFT: [2, 3, 5, 7, 9, 11], // Left side of above
            PERCENTAGE_COLS: [4, 6, 8, 10, 12, 13, 14, 15, 16], // D, F, H, J, L, M, N, O, P
            ASSIGNMENT_RANGE: { start: 1, end: 10 }, // A to J
            CALCULATION_RANGE: { start: 11, end: 16 }, // K to P
            MERGED_PERCENTAGE: [4, 6, 8, 10], // D, F, H, J
            INPUT_COLS: [3, 5, 7, 9] // C, E, G, I
        };

        // Fill colors
        this.FILLS = {
            GRAY: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD3D3D3' } },
            BLUE: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F81BD' } },
            HEADER_GRAY: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F0F0' } },
            COURSE_BLUE: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCE6F1' } },
            PURPLE: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF663399' } }
        };
    }

    // Set assignment categories data needed for styling
    setAssignmentCategories(assignmentCategories) {
        this.assignmentCategories = assignmentCategories;
    }

    // Set custom row heights
    setRowHeights(worksheet) {
        // Find the Category row and set its height to 30
        const categoryRow = this.findCategoryRow(worksheet);
        if (categoryRow) {
            worksheet.getRow(categoryRow).height = 30;
        }
    }

    // Main styling method - applies all styling to the worksheet
    applyAllStyling(worksheet) {
        // Get the range of cells
        const rowCount = worksheet.rowCount;
        const colCount = 16; // A to P

        // ⚠️  CRITICAL ORDER: These steps have dependencies - don't reorder without testing!
        //
        // Dependencies:
        // - Steps 3 & 3.5: Vertical borders must be applied before horizontal (conflicts)
        // - Step 5.5: Merged cell fixes need assignment borders to exist first
        // - Step 9: Gray shading must be LAST to preserve structural borders

        // 0. Set row heights (must be done first to avoid being overridden)
        this.setRowHeights(worksheet);

        // 1. Apply basic formatting (alignment, fonts, number formats)
        this.applyBasicFormattingNoBorders(worksheet, rowCount, colCount);

        // 2. Update summary section with X and = symbols
        this.updateSummarySymbols(worksheet);

        // 3. Apply structural medium borders (vertical section dividers)
        this.applyVerticalSectionBorders(worksheet, rowCount);

        // 3.5. Apply specific vertical borders for category/average surrounding context
        this.applyCategoryContextBorders(worksheet);

        // 4. Apply medium horizontal borders at unit boundaries
        this.applyUnitBorders(worksheet);

        // 5. Apply medium horizontal borders at assignment boundaries
        this.applyHorizontalAssignmentBorders(worksheet);

        // 5.5. Fix borders for merged cells (percentage columns)
        this.fixMergedCellBorders(worksheet);

        // 6. Apply thin horizontal borders within assignments
        this.applyThinInternalBorders(worksheet);

        // 7. Apply category and summary borders
        this.applyCategoryBorder(worksheet);
        this.applySummaryBorder(worksheet);

        // 8. Apply final mark styling (borders and shading)
        this.applyFinalMarkStyling(worksheet);

        // 8.5. Apply CCA unit border specifically
        this.applyCCAUnitBorder(worksheet);

        // 8.6. Apply category header styling (purple background, white text)
        this.applyCategoryHeaderStyling(worksheet);

        // 8.7. Apply medium border between Category and Average rows
        this.applyCategoryAverageBorder(worksheet);

        // 8.8. Apply summary box gridlines and font size
        this.applySummaryBoxStyling(worksheet);

        // 9. Apply gray shading LAST, preserving structural borders
        this.applyGrayShadingPreservingStructure(worksheet);
    }

    // Apply basic formatting to all cells (alignment, fonts, number formats) - NO BORDERS
    applyBasicFormattingNoBorders(worksheet, rowCount, colCount) {
        const defaultAlignment = {
            vertical: 'middle',
            horizontal: 'center',
            wrapText: true
        };

        const percentageCols = this.COLUMNS.PERCENTAGE_COLS;

        // Apply formatting to all cells
        for (let row = 1; row <= rowCount; row++) {
            for (let col = 1; col <= colCount; col++) {
                const cell = worksheet.getCell(row, col);

                // Apply alignment only (no borders yet)
                cell.alignment = defaultAlignment;

                // Apply percentage formatting
                if (percentageCols.includes(col)) {
                    cell.numFmt = '0.0%';
                }

                // Header row formatting (row 2)
                if (row === 2) {
                    cell.font = { bold: true };
                    cell.fill = this.FILLS.HEADER_GRAY;
                }

                // Course name formatting (row 1, column B)
                if (row === 1 && col === 2) {
                    cell.font = { bold: true, size: 14, color: { argb: 'FFFF0000' } }; // Red text
                    // No background fill
                }

                // Unit cell formatting (column A, contains "unit" or "cca")
                if (col === 1 && cell.value) {
                    const cellValue = String(cell.value).toLowerCase();
                    if (cellValue.includes('unit') || cellValue.includes('cca')) {
                        cell.font = { bold: true, size: 18 };
                        cell.alignment = {
                            vertical: 'middle',
                            horizontal: 'center',
                            textRotation: 90
                        };
                    }
                }

            }
        }
    }

    // Apply medium vertical borders between main sections - completely rewritten for deterministic behavior
    applyVerticalSectionBorders(worksheet, rowCount) {
        // Find Category/Average rows for special handling
        const categoryRow = this.findCategoryRow(worksheet);
        const summaryStartRow = this.findSummarySection(worksheet);
        const finalMarkRow = this.findFinalMarkRow(worksheet);

        // Define which rows should have NO vertical borders at all
        const excludedRows = new Set();

        // Exclude rows surrounding Category/Average
        if (categoryRow) {
            excludedRows.add(categoryRow - 1); // Row above Category
            excludedRows.add(categoryRow + 2); // Row below Average
        }

        // Exclude summary section rows (but not Category/Average themselves)
        if (summaryStartRow && finalMarkRow) {
            for (let row = summaryStartRow; row <= finalMarkRow; row++) {
                excludedRows.add(row);
            }
        }

        // Apply vertical borders to all non-excluded rows
        const verticalBorderColumns = this.COLUMNS.VERTICAL_DIVIDERS; // [1, 2, 4, 6, 8, 10]

        for (let row = 1; row <= rowCount; row++) {
            // Skip excluded rows completely
            if (excludedRows.has(row)) {
                continue;
            }

            // Apply vertical borders for this row
            for (let col of verticalBorderColumns) {
                const cell = worksheet.getCell(row, col);
                if (!cell.border) cell.border = {};

                // Apply medium border to the right edge
                cell.border = {
                    ...cell.border,
                    right: this.BORDERS.MEDIUM
                };

                // Apply to left edge of next cell for consistency
                const nextCell = worksheet.getCell(row, col + 1);
                if (!nextCell.border) nextCell.border = {};
                nextCell.border = {
                    ...nextCell.border,
                    left: this.BORDERS.MEDIUM
                };
            }
        }
    }

    // No-op method - vertical borders are now prevented from being applied to surrounding rows
    applyCategoryContextBorders(worksheet) {
        // This method is no longer needed since applyVerticalSectionBorders
        // now skips the rows surrounding Category/Average section entirely
    }

    // Check if a row is in the summary section where vertical borders should be removed
    isInSummarySection(worksheet, row) {
        // Find the category row (contains "Category")
        const categoryRow = this.findCategoryRow(worksheet);
        if (!categoryRow) return false;

        // Find the final mark row (contains "Final mark")
        const finalMarkRow = this.findFinalMarkRow(worksheet);
        if (!finalMarkRow) return false;

        // Summary section includes:
        // - Category/Average rows (categoryRow and categoryRow+1) - but NOT the surrounding rows
        // - All summary rows from "Knowledge Average" to "Final mark"
        const summaryStartRow = this.findSummarySection(worksheet);
        if (!summaryStartRow) return false;

        // Check if row is in any of these ranges:
        // 1. Category/Average section only (2 rows total, not including surrounding rows)
        const isCategorySection = row >= categoryRow && row <= categoryRow + 1;

        // 2. Summary section (from Knowledge Average to Final mark)
        const isSummarySection = row >= summaryStartRow && row <= finalMarkRow;

        return isCategorySection || isSummarySection;
    }

    // Apply medium horizontal borders at unit boundaries
    applyUnitBorders(worksheet) {
        // Find unit boundaries by looking for cells in column A that contain unit names
        const rowCount = worksheet.rowCount;
        const unitRows = [];

        // Find all rows that start units (column A contains "Unit" or "CCA")
        for (let row = 1; row <= rowCount; row++) {
            const cell = worksheet.getCell(row, 1); // Column A
            if (cell.value) {
                const cellValue = String(cell.value).toLowerCase();
                if (cellValue.includes('unit') || cellValue.includes('cca') || cellValue.includes('culminating')) {
                    unitRows.push(row);
                }
            }
        }

        // Apply medium borders at the start and end of each unit
        unitRows.forEach((unitStartRow, index) => {
            // Apply medium border at the top of the unit (start of unit) - only up to column J
            for (let col = 1; col <= 10; col++) { // A to J (removed K-P)
                const cell = worksheet.getCell(unitStartRow, col);
                if (!cell.border) cell.border = {};
                cell.border = {
                    ...cell.border,
                    top: { style: 'medium' }
                };
            }

            // Find the end of this unit (start of next unit minus 1, or last assignment row)
            const nextUnitRow = index < unitRows.length - 1 ? unitRows[index + 1] : null;

            // Find the last assignment row for this unit
            let unitEndRow = nextUnitRow ? nextUnitRow - 1 : null;

            // If we don't have a next unit, find the last assignment row
            if (!unitEndRow) {
                // Find the last assignment row before summary section
                // Look for blank row followed by "Category" or look for assignment rows
                for (let row = unitStartRow + 1; row <= rowCount; row++) {
                    const cellB = worksheet.getCell(row, 2); // Column B
                    const cellBValue = cellB.value ? String(cellB.value) : '';

                    // Look for summary section indicators
                    if (cellBValue.includes('Category') ||
                        cellBValue.includes('Average') ||
                        cellBValue.includes('Knowledge Average') ||
                        cellBValue.includes('Application Average')) {

                        // Go back to find the last non-empty assignment row
                        let lastAssignmentRow = row - 1;
                        while (lastAssignmentRow > unitStartRow) {
                            const checkCell = worksheet.getCell(lastAssignmentRow, 2);
                            if (checkCell.value && checkCell.value !== '') {
                                unitEndRow = lastAssignmentRow;
                                break;
                            }
                            lastAssignmentRow--;
                        }
                        break;
                    }
                }

                // Fallback: if still no end row found, use the last assignment category row
                if (!unitEndRow && this.assignmentCategories.length > 0) {
                    // Find the last assignment in this unit
                    const lastAssignmentInUnit = this.assignmentCategories
                        .filter(info => info.row >= unitStartRow)
                        .reduce((latest, current) => current.row > latest.row ? current : latest, {row: 0});

                    if (lastAssignmentInUnit.row > 0) {
                        unitEndRow = lastAssignmentInUnit.row + 1; // +1 for the "out of" row
                    }
                }
            }

            // Apply medium border at the bottom of the unit (end of unit) - only up to column J
            if (unitEndRow) {
                for (let col = 1; col <= 10; col++) { // A to J (removed K-P)
                    const cell = worksheet.getCell(unitEndRow, col);
                    if (!cell.border) cell.border = {};
                    cell.border = {
                        ...cell.border,
                        bottom: { style: 'medium' }
                    };
                }

            }
        });
    }

    // Apply medium horizontal borders at assignment boundaries (but respect unit borders)
    applyHorizontalAssignmentBorders(worksheet) {
        // Apply medium border around each complete assignment (from B to P - including calculations)
        this.assignmentCategories.forEach(assignmentInfo => {
            const row1 = assignmentInfo.row;     // Formula row (percentages and running averages)
            const row2 = assignmentInfo.row + 1; // "Out of" row (totals)

            // Apply medium border on top of assignment (row1, columns B to J)
            // But only if it's not already a unit border (don't override unit borders)
            for (let col = 2; col <= 10; col++) { // B to J (removed K-P columns)
                const cell = worksheet.getCell(row1, col);
                if (!cell.border) cell.border = {};

                // Only apply if there's no existing medium border (unit borders take precedence)
                if (!cell.border.top || cell.border.top.style !== 'medium') {
                    cell.border = {
                        ...cell.border,
                        top: { style: 'medium' }
                    };
                }

                // For merged cells (especially in column B), we need to apply to both cells
                if (col === 2) { // Column B - assignment names (merged)
                    const cellBelow = worksheet.getCell(row2, col); // Bottom cell of merge
                    if (!cellBelow.border) cellBelow.border = {};
                    if (!cellBelow.border.top || cellBelow.border.top.style !== 'medium') {
                        cellBelow.border = {
                            ...cellBelow.border,
                            top: { style: 'medium' }
                        };
                    }
                }
            }

            // Apply medium border on bottom of assignment (row2, columns B to J)
            // But only if it's not already a unit border (don't override unit borders)
            for (let col = 2; col <= 10; col++) { // B to J (removed K-P columns)
                const cell = worksheet.getCell(row2, col);
                if (!cell.border) cell.border = {};

                // Only apply if there's no existing medium border (unit borders take precedence)
                if (!cell.border.bottom || cell.border.bottom.style !== 'medium') {
                    cell.border = {
                        ...cell.border,
                        bottom: { style: 'medium' }
                    };
                }

                // For merged cells (especially in column B), we also need to apply to top cell
                if (col === 2) { // Column B - assignment names (merged)
                    const cellAbove = worksheet.getCell(row1, col); // Top cell of merge
                    if (!cellAbove.border) cellAbove.border = {};
                    if (!cellAbove.border.bottom || cellAbove.border.bottom.style !== 'medium') {
                        cellAbove.border = {
                            ...cellAbove.border,
                            bottom: { style: 'medium' }
                        };
                    }
                }
            }
        });
    }

    // Fix borders for merged cells (especially percentage columns D, F, H, J)
    fixMergedCellBorders(worksheet) {
        this.assignmentCategories.forEach(assignmentInfo => {
            const row1 = assignmentInfo.row;     // Formula row
            const row2 = assignmentInfo.row + 1; // "Out of" row

            // Percentage columns that are merged: D(4), F(6), H(8), J(10)
            const mergedPercentageCols = [4, 6, 8, 10]; // D, F, H, J

            mergedPercentageCols.forEach(col => {
                // Check if this category is used for this assignment
                const isUsed = (col === 4 && assignmentInfo.knowledge) ||
                              (col === 6 && assignmentInfo.application) ||
                              (col === 8 && assignmentInfo.thinking) ||
                              (col === 10 && assignmentInfo.communication);

                if (isUsed) {
                    // For merged percentage columns, copy the border from the data cell to the merged cell
                    const topCell = worksheet.getCell(row1, col);    // Formula/percentage cell (master of merge)
                    const bottomCell = worksheet.getCell(row2, col); // "out of" cell (merged with top)
                    const dataCell = worksheet.getCell(row1, col - 1); // The data input cell (C, E, G, I)

                    // Copy top and bottom borders from data cell to the merged percentage cell
                    if (dataCell.border) {
                        if (!topCell.border) topCell.border = {};

                        // Copy top border
                        if (dataCell.border.top) {
                            topCell.border.top = dataCell.border.top;
                        }

                        // Copy bottom border from the data cell's bottom row equivalent
                        const dataBottomCell = worksheet.getCell(row2, col - 1);
                        if (dataBottomCell.border && dataBottomCell.border.bottom) {
                            topCell.border.bottom = dataBottomCell.border.bottom;
                        }
                    }
                }
            });
        });
    }

    // Apply thin borders within assignments (between input and total rows, and between input/percentage)
    applyThinInternalBorders(worksheet) {
        this.assignmentCategories.forEach(assignmentInfo => {
            const row1 = assignmentInfo.row;     // Formula row
            const row2 = assignmentInfo.row + 1; // "Out of" row

            // Apply thin horizontal border between the two rows (bottom of row1, top of row2)
            for (let col = 2; col <= 10; col++) { // B to J
                const topCell = worksheet.getCell(row1, col);
                const bottomCell = worksheet.getCell(row2, col);

                if (!topCell.border) topCell.border = {};
                if (!bottomCell.border) bottomCell.border = {};

                // Only apply thin border if it's not already a medium border
                if (!topCell.border.bottom || topCell.border.bottom.style !== 'medium') {
                    topCell.border = {
                        ...topCell.border,
                        bottom: { style: 'thin' }
                    };
                }

                if (!bottomCell.border.top || bottomCell.border.top.style !== 'medium') {
                    bottomCell.border = {
                        ...bottomCell.border,
                        top: { style: 'thin' }
                    };
                }
            }

            // Apply thin vertical borders between input values and percentage cells
            // C|D (Knowledge), E|F (Application), G|H (Thinking), I|J (Communication)
            const inputPercentagePairs = [
                { input: 3, percentage: 4, used: assignmentInfo.knowledge },     // C|D
                { input: 5, percentage: 6, used: assignmentInfo.application },  // E|F
                { input: 7, percentage: 8, used: assignmentInfo.thinking },     // G|H
                { input: 9, percentage: 10, used: assignmentInfo.communication } // I|J
            ];

            inputPercentagePairs.forEach(pair => {
                if (pair.used) {
                    // Apply thin border between input and percentage columns for both rows
                    [row1, row2].forEach(row => {
                        const inputCell = worksheet.getCell(row, pair.input);
                        const percentageCell = worksheet.getCell(row, pair.percentage);

                        if (!inputCell.border) inputCell.border = {};
                        if (!percentageCell.border) percentageCell.border = {};

                        // Add thin right border to input cell (only if not already medium)
                        if (!inputCell.border.right || inputCell.border.right.style !== 'medium') {
                            inputCell.border = {
                                ...inputCell.border,
                                right: { style: 'thin' }
                            };
                        }

                        // Add thin left border to percentage cell (only if not already medium)
                        if (!percentageCell.border.left || percentageCell.border.left.style !== 'medium') {
                            percentageCell.border = {
                                ...percentageCell.border,
                                left: { style: 'thin' }
                            };
                        }
                    });
                }
            });
        });
    }

    // Apply gray shading to unused category columns while preserving structural borders
    applyGrayShadingPreservingStructure(worksheet) {
        const grayFill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFD3D3D3' } // Light gray
        };

        // For each assignment, check which categories are unused and shade them gray
        this.assignmentCategories.forEach(assignmentInfo => {
            const row1 = assignmentInfo.row;     // Formula row
            const row2 = assignmentInfo.row + 1; // "Out of" row

            // Knowledge columns (C, D) - columns 3, 4
            if (!assignmentInfo.knowledge) {
                this.applyGrayBlockPreservingStructure(worksheet, row1, row2, 3, 4, grayFill);
            }

            // Application columns (E, F) - columns 5, 6
            if (!assignmentInfo.application) {
                this.applyGrayBlockPreservingStructure(worksheet, row1, row2, 5, 6, grayFill);
            }

            // Thinking columns (G, H) - columns 7, 8
            if (!assignmentInfo.thinking) {
                this.applyGrayBlockPreservingStructure(worksheet, row1, row2, 7, 8, grayFill);
            }

            // Communication columns (I, J) - columns 9, 10
            if (!assignmentInfo.communication) {
                this.applyGrayBlockPreservingStructure(worksheet, row1, row2, 9, 10, grayFill);
            }
        });
    }

    // Apply gray fill to a 2x2 block while preserving structural medium borders
    applyGrayBlockPreservingStructure(worksheet, row1, row2, col1, col2, grayFill) {
        // Get all 4 cells in the 2x2 block
        const topLeft = worksheet.getCell(row1, col1);
        const topRight = worksheet.getCell(row1, col2);
        const bottomLeft = worksheet.getCell(row2, col1);
        const bottomRight = worksheet.getCell(row2, col2);

        // Apply gray fill to all cells
        [topLeft, topRight, bottomLeft, bottomRight].forEach(cell => {
            cell.fill = grayFill;
        });

        // Remove only thin internal borders, preserving medium structural borders
        [topLeft, topRight, bottomLeft, bottomRight].forEach(cell => {
            if (!cell.border) cell.border = {};

            // For each border direction, remove thin borders but preserve medium borders
            const currentBorder = cell.border;

            // Only remove thin borders, keep medium/thick borders
            if (currentBorder.top && currentBorder.top.style === 'thin') {
                currentBorder.top = { style: 'none' };
            }
            if (currentBorder.bottom && currentBorder.bottom.style === 'thin') {
                currentBorder.bottom = { style: 'none' };
            }
            if (currentBorder.left && currentBorder.left.style === 'thin') {
                currentBorder.left = { style: 'none' };
            }
            if (currentBorder.right && currentBorder.right.style === 'thin') {
                currentBorder.right = { style: 'none' };
            }

            // If no borders are set, set all to none to create clean gray blocks
            if (!currentBorder.top) currentBorder.top = { style: 'none' };
            if (!currentBorder.bottom) currentBorder.bottom = { style: 'none' };
            if (!currentBorder.left) currentBorder.left = { style: 'none' };
            if (!currentBorder.right) currentBorder.right = { style: 'none' };
        });
    }

    // Check if row is the first row of an assignment
    isTopOfAssignment(row) {
        return this.assignmentCategories.some(info => info.row === row);
    }

    // Check if row is the second row of an assignment
    isBottomOfAssignment(row) {
        return this.assignmentCategories.some(info => info.row + 1 === row);
    }


    // Apply border around category headers section
    applyCategoryBorder(worksheet) {
        // Find the category headers row (contains "Knowledge and Understanding", "Application", etc.)
        const categoryRow = this.findCategoryRow(worksheet);
        if (categoryRow) {
            // Apply medium horizontal borders above Category and below Average
            // AND ensure vertical borders are present within the Category/Average rows
            const verticalBorderColumns = this.COLUMNS.VERTICAL_DIVIDERS; // [1, 2, 4, 6, 8, 10]

            for (let col = 2; col <= 10; col++) {
                const categoryCell = worksheet.getCell(categoryRow, col);
                const averageCell = worksheet.getCell(categoryRow + 1, col);

                // Apply horizontal borders
                categoryCell.border = {
                    ...categoryCell.border,
                    top: this.BORDERS.MEDIUM
                };

                averageCell.border = {
                    ...averageCell.border,
                    bottom: this.BORDERS.MEDIUM
                };

                // Add vertical borders for Category/Average rows (since they're skipped by applyVerticalSectionBorders)
                if (verticalBorderColumns.includes(col)) {
                    // Apply medium border to the right edge of this cell
                    categoryCell.border = {
                        ...categoryCell.border,
                        right: this.BORDERS.MEDIUM
                    };
                    averageCell.border = {
                        ...averageCell.border,
                        right: this.BORDERS.MEDIUM
                    };

                    // Also apply medium border to the left edge of the next cell
                    const nextCategoryCell = worksheet.getCell(categoryRow, col + 1);
                    const nextAverageCell = worksheet.getCell(categoryRow + 1, col + 1);

                    nextCategoryCell.border = {
                        ...nextCategoryCell.border,
                        left: this.BORDERS.MEDIUM
                    };
                    nextAverageCell.border = {
                        ...nextAverageCell.border,
                        left: this.BORDERS.MEDIUM
                    };
                }
            }
        }
    }

    // Apply border around summary section
    applySummaryBorder(worksheet) {
        // Find the summary section (Knowledge Average, Application Average, etc.)
        const summaryStartRow = this.findSummarySection(worksheet);
        if (summaryStartRow) {
            // Apply medium border around perimeter and thin borders internally for columns B to G for 5 rows
            for (let row = summaryStartRow; row < summaryStartRow + 5; row++) {
                for (let col = 2; col <= 7; col++) {
                    const cell = worksheet.getCell(row, col);

                    // Determine border styles
                    const isTopEdge = row === summaryStartRow;
                    const isBottomEdge = row === summaryStartRow + 4;
                    const isLeftEdge = col === 2;
                    const isRightEdge = col === 7;

                    cell.border = {
                        ...cell.border,
                        top: isTopEdge ? { style: 'medium' } : { style: 'thin' },
                        bottom: isBottomEdge ? { style: 'medium' } : { style: 'thin' },
                        left: isLeftEdge ? { style: 'medium' } : { style: 'thin' },
                        right: isRightEdge ? { style: 'medium' } : { style: 'thin' }
                    };
                }
            }
        }
    }

    // Update summary section symbols and formatting
    updateSummarySymbols(worksheet) {
        // Find and update the summary section
        const summaryStartRow = this.findSummarySection(worksheet);
        if (summaryStartRow) {
            // Update checkmarks to X (multiplication) and add = signs
            for (let row = summaryStartRow; row < summaryStartRow + 5; row++) {
                // Column D: Change ✓ to X
                const checkCell = worksheet.getCell(row, 4);
                if (checkCell.value === '✓') {
                    checkCell.value = 'X';
                }
                if (checkCell.value === 'x') {
                    checkCell.value = 'X';
                }

                // Column F: Add = sign
                const equalsCell = worksheet.getCell(row, 6);
                equalsCell.value = '=';

                // Column G: This should contain the calculation (average * weight)
                const calcCell = worksheet.getCell(row, 7);

                // Set up formula for C * E with IFERROR handling
                if (row < summaryStartRow + 4) { // First 4 rows are categories
                    calcCell.value = { formula: `IFERROR(C${row}*E${row},"")` };
                } else { // Last row is CCA
                    calcCell.value = { formula: `IFERROR(C${row}*E${row},"")` };
                }

                // Format column G cells as percentages for the summary section
                calcCell.numFmt = '0.0%';

                // Also format column C cells (category averages) as percentages
                const avgCellCol = worksheet.getCell(row, 3); // Column C
                if (avgCellCol && avgCellCol.value) {
                    avgCellCol.numFmt = '0.0%';
                }
            }

            // Also format the final mark cell (row after the summary section)
            const finalMarkRow = summaryStartRow + 5;
            const finalMarkCell = worksheet.getCell(finalMarkRow, 7); // Column G
            if (finalMarkCell && finalMarkCell.value) {
                finalMarkCell.numFmt = '0.0%';
            }
        }
    }

    // Apply styling to final mark section
    applyFinalMarkStyling(worksheet) {
        // Find the final mark row by looking for "Final mark" text
        const finalMarkRow = this.findFinalMarkRow(worksheet);
        if (!finalMarkRow) return;

        // Apply medium blue shading to final mark percentage cell (column G)
        const finalPercentageCell = worksheet.getCell(finalMarkRow, 7); // Column G (the percentage)
        finalPercentageCell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF4F81BD' } // Medium blue
        };

        // Apply medium border underneath final mark merged cell (E:F) and left side of E
        const mergedCellE = worksheet.getCell(finalMarkRow, 5); // Column E
        const mergedCellF = worksheet.getCell(finalMarkRow, 6); // Column F

        // Column E: bottom and left medium borders
        if (!mergedCellE.border) mergedCellE.border = {};
        mergedCellE.border = {
            ...mergedCellE.border,
            bottom: this.BORDERS.MEDIUM,
            left: this.BORDERS.MEDIUM
        };

        // Column F: only bottom medium border
        if (!mergedCellF.border) mergedCellF.border = {};
        mergedCellF.border = {
            ...mergedCellF.border,
            bottom: this.BORDERS.MEDIUM
        };

        // Apply medium border all around final percentage section (column G)
        // But remove vertical borders from the row below CCA Average as requested
        const percentageCell = worksheet.getCell(finalMarkRow, 7); // Column G
        if (!percentageCell.border) percentageCell.border = {};
        percentageCell.border = {
            top: { style: 'medium' },
            bottom: { style: 'medium' },
            left: { style: 'medium' },
            right: { style: 'medium' }
        };

        // Remove vertical borders from columns A, B, C below CCA Average cell (final mark row)
        // but keep the borders around the final mark and percentage area (columns E, F, G)
        for (let col = 1; col <= 3; col++) { // Columns A, B, C - remove vertical borders
            const cell = worksheet.getCell(finalMarkRow, col);
            if (cell.border) {
                // Remove vertical borders completely (set to none)
                if (cell.border.left) {
                    cell.border.left = this.BORDERS.NONE;
                }
                if (cell.border.right) {
                    cell.border.right = this.BORDERS.NONE;
                }
            }
        }
    }

    // Universal method to find a row containing specific text in a specific column
    findRowContaining(worksheet, searchText, columnIndex) {
        for (let row = 1; row <= worksheet.rowCount; row++) {
            const cell = worksheet.getCell(row, columnIndex);
            if (cell.value && String(cell.value).includes(searchText)) {
                return row;
            }
        }
        return null;
    }

    // Convenience methods using the universal finder
    findFinalMarkRow(worksheet) {
        return this.findRowContaining(worksheet, 'Final mark', 5); // Column E
    }

    findCategoryRow(worksheet) {
        return this.findRowContaining(worksheet, 'Knowledge and Understanding', 3); // Column C
    }

    findSummarySection(worksheet) {
        return this.findRowContaining(worksheet, 'Knowledge Average', 2); // Column B
    }

    // Apply specific medium border under CCA unit in column A
    applyCCAUnitBorder(worksheet) {
        // Find CCA unit row
        let ccaRow = null;
        for (let row = 1; row <= worksheet.rowCount; row++) {
            const cell = worksheet.getCell(row, 1);
            if (cell.value) {
                const cellValue = String(cell.value).toLowerCase();
                if (cellValue.includes('cca') || cellValue.includes('culminating')) {
                    ccaRow = row;
                    break;
                }
            }
        }

        if (!ccaRow) return;

        // Find the row after CCA unit ends (next unit or summary section)
        let rowAfterCCA = null;
        for (let row = ccaRow + 1; row <= worksheet.rowCount; row++) {
            const cellA = worksheet.getCell(row, 1);
            const cellB = worksheet.getCell(row, 2);

            // Check if we hit another unit in column A
            if (cellA.value && String(cellA.value).toLowerCase().includes('unit')) {
                rowAfterCCA = row;
                break;
            }

            // Check if we hit summary section in column B
            if (cellB.value && (String(cellB.value).includes('Category') || String(cellB.value).includes('Knowledge Average'))) {
                rowAfterCCA = row;
                break;
            }
        }

        if (!rowAfterCCA) return;

        // Apply medium TOP border one row higher than where we found the next section
        const targetRow = rowAfterCCA - 1;
        const cellBelowCCA = worksheet.getCell(targetRow, 1);
        if (!cellBelowCCA.border) cellBelowCCA.border = {};
        cellBelowCCA.border = {
            ...cellBelowCCA.border,
            top: this.BORDERS.MEDIUM
        };
    }

    // Apply purple background and white text to category headers
    applyCategoryHeaderStyling(worksheet) {
        const categoryRow = this.findCategoryRow(worksheet);
        if (!categoryRow) return;

        // Apply font size 13 to all cells in Category and Average rows (B to J)
        for (let row = categoryRow; row <= categoryRow + 1; row++) {
            for (let col = 2; col <= 10; col++) { // B to J
                const cell = worksheet.getCell(row, col);
                cell.font = {
                    ...cell.font,
                    size: 13
                };
            }
        }

        // Apply percentage formatting to Average row formula cells (C, E, G, I)
        const averageRow = categoryRow + 1;
        const averageFormulaCols = [3, 5, 7, 9]; // C, E, G, I - master cells of merged ranges
        averageFormulaCols.forEach(col => {
            const cell = worksheet.getCell(averageRow, col);
            cell.numFmt = '0.0%'; // Percentage format
        });

        // Apply purple background and white text to category header cells
        const categoryHeaders = [
            { col: 3, text: 'Knowledge and Understanding' }, // Column C
            { col: 5, text: 'Application' },                 // Column E
            { col: 7, text: 'Thinking' },                   // Column G
            { col: 9, text: 'Communication' }               // Column I
        ];

        categoryHeaders.forEach(header => {
            const cell = worksheet.getCell(categoryRow, header.col);
            cell.fill = this.FILLS.PURPLE;
            cell.font = {
                ...cell.font,
                color: { argb: 'FFFFFFFF' }, // White text
                bold: true,
                size: 13 // Ensure size 13 is maintained for purple headers
            };
        });
    }

    // Apply medium border between Category and Average rows (B to J)
    applyCategoryAverageBorder(worksheet) {
        const categoryRow = this.findCategoryRow(worksheet);
        if (!categoryRow) return;

        // Apply medium border between Category row and Average row (B to J)
        for (let col = 2; col <= 10; col++) { // B to J
            const categoryCell = worksheet.getCell(categoryRow, col);
            const averageCell = worksheet.getCell(categoryRow + 1, col);

            // Add medium border to bottom of Category row
            if (!categoryCell.border) categoryCell.border = {};
            categoryCell.border = {
                ...categoryCell.border,
                bottom: this.BORDERS.MEDIUM
            };

            // Add medium border to top of Average row
            if (!averageCell.border) averageCell.border = {};
            averageCell.border = {
                ...averageCell.border,
                top: this.BORDERS.MEDIUM
            };
        }
    }

    // Apply summary box styling (gridlines and font size 13)
    applySummaryBoxStyling(worksheet) {
        const summaryStartRow = this.findSummarySection(worksheet);
        if (!summaryStartRow) return;

        // Apply to 5 rows of summary section (Knowledge, Application, Thinking, Communication, CCA)
        for (let row = summaryStartRow; row < summaryStartRow + 5; row++) {
            for (let col = 2; col <= 7; col++) { // B to G
                const cell = worksheet.getCell(row, col);

                // Set font size to 13
                cell.font = {
                    ...cell.font,
                    size: 13
                };

                // Apply thin gridlines (borders) to all sides
                if (!cell.border) cell.border = {};
                cell.border = {
                    top: cell.border.top || { style: 'thin' },
                    bottom: cell.border.bottom || { style: 'thin' },
                    left: cell.border.left || { style: 'thin' },
                    right: cell.border.right || { style: 'thin' }
                };
            }
        }
    }
}

// Make available globally
window.ExcelStyles = ExcelStyles;