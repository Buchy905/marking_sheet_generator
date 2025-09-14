// Grade input component (placeholder for future enhancements)
class GradeInput {
    constructor(value, category, onChange) {
        this.value = value || '';
        this.category = category;
        this.onChange = onChange || (() => {});
    }

    render() {
        return `
            <input type="number"
                   class="form-control grade-input"
                   data-category="${this.category}"
                   value="${this.value}"
                   placeholder="0"
                   min="0"
                   step="1">
        `;
    }

    bindEvents(element) {
        element.addEventListener('input', (e) => {
            const validation = Validation.validateMarkValue(e.target.value);

            if (validation.valid) {
                this.value = validation.value || '';
                this.onChange(this.value);
                e.target.style.borderColor = '';
            } else {
                Validation.highlightInvalidField(e.target);
            }
        });

        element.addEventListener('blur', (e) => {
            if (e.target.value === '') {
                this.value = '';
                this.onChange(this.value);
            }
        });
    }

    setValue(newValue) {
        this.value = newValue;
    }

    getValue() {
        return this.value;
    }
}

// Make available globally
window.GradeInput = GradeInput;