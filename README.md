# 📊 Marking Sheet Generator

A web-based tool for creating Excel marking sheets for Ontario curriculum using the KTCA framework (Knowledge, Thinking, Communication, Application).

## 🚀 Features

- **📚 Course Setup**: Enter course name and customize category weights
- **📖 Unit Management**: Create multiple units with custom assignments
- **🧮 Grade Calculator**: "Calculate Up To" feature for current grade tracking
- **📤 Excel Export**: Generate Excel files matching your existing format
- **💾 Auto-Save**: Automatically saves your work locally
- **📱 Responsive**: Works on desktop, tablet, and mobile devices
- **🔄 Single File**: Builds into a standalone HTML file for easy sharing

## 🏁 Quick Start

### Development Mode
1. Open `index.html` directly in your browser
2. Start creating your marking sheet template

### Build for Distribution
```bash
node build.js
```
This creates `dist/marking-sheet.html` - a single file you can share with other teachers.

## 🎯 How to Use

### 1. Course Setup
- Enter your course name (e.g., "MDM4U")
- Adjust KTCA category weights (default: 25% each)

### 2. Create Units & Assignments
- Click "Add Unit" to create course units
- Add assignments to each unit
- Set "out of" values for each KTCA category per assignment

### 3. Calculate Current Grades
- Use the "Calculate Up To" dropdown to select any assignment
- See point distribution for completed work up to that point
- Perfect for answering "What's my current grade?" questions

### 4. Export to Excel
- Click "Export to Excel" to generate your marking sheet
- The Excel file includes:
  - All units and assignments with proper structure
  - Empty mark entry fields
  - Automatic percentage calculations
  - Current grade calculator section

## 📋 Excel Sheet Structure

The generated Excel file matches your original format:

```
Course Name: MDM4U
================================

Task        | K mark | K % | A mark | A % | T mark | T % | C mark | C % | Total
------------|--------|-----|--------|-----|--------|-----|--------|-----|------
Unit 1      |        |     |        |     |        |     |        |     |
Assignment 1|   10   |     |   15   |     |    8   |     |    5   |     |
            |        |     |        |     |        |     |        |     |
Quiz 1      |    5   |     |    0   |     |    3   |     |    2   |     |
            |        |     |        |     |        |     |        |     |

Calculate Up To: [Dropdown]    Current K%: __  Current A%: __  etc.
```

## 🛠️ Technical Details

### Architecture
- **Modular Development**: Separate components, utilities, and styles
- **Vanilla JavaScript**: No framework dependencies
- **Local Storage**: Automatic data persistence
- **Single File Build**: Self-contained distribution

### File Structure
```
marking_sheet_generator/
├── index.html              # Development entry point
├── build.js                # Single-file builder
├── dist/marking-sheet.html # Built single file
└── src/
    ├── components/         # UI components
    ├── utils/             # Utilities & calculations
    ├── styles/            # CSS files
    └── data/              # Configuration
```

### Key Components
- **MarkingSheet**: Main application logic
- **ExportTools**: Excel generation and grade calculator
- **ExcelExport**: Excel file creation using SheetJS
- **Storage**: Local data persistence
- **Validation**: Input validation and error handling

## 🎓 For Teachers

### Benefits
- **Time Saving**: Quick template creation vs. manual Excel setup
- **Consistency**: Same structure across all your courses
- **Portability**: Share templates with colleagues easily
- **Current Grades**: Instant "what if" calculations for students

### Workflow
1. Create template once per course
2. Export to Excel for grade entry
3. Use "Calculate Up To" for progress reports
4. Share template with other teachers

## 🔧 Customization

### Adding Categories
Currently supports KTCA framework. To modify categories, update `src/data/config.js`:

```javascript
categories: [
    { key: 'knowledge', label: 'Knowledge', shortLabel: 'K' },
    { key: 'thinking', label: 'Thinking', shortLabel: 'T' },
    // Add your custom categories here
]
```

### Styling
Modify CSS files in `src/styles/` for custom appearance.

## 📦 Dependencies

- **Runtime**: Modern web browser with JavaScript enabled
- **Build**: Node.js (for building single file)
- **Export**: SheetJS library (included via CDN)

## 🤝 Contributing

This is a teacher-focused tool. Suggestions for improvements welcome:
- Additional export formats
- More calculation options
- Enhanced UI features
- Better mobile experience

## 📄 License

Open source - feel free to modify and share with other educators.

---

**Built for teachers, by teachers.** 🍎

Need help? Check the console for debug information or create an issue in the repository.