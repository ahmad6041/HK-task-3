document.addEventListener('DOMContentLoaded', () => {
            // Set dynamic copyright year
            document.getElementById('year').textContent = new Date().getFullYear();

            // DOM References
            const form = document.getElementById('contact-form');
            const submitBtn = document.getElementById('submit-btn');
            const submitBtnText = document.getElementById('submit-btn-text');
            const successBanner = document.getElementById('success-banner');
            const dismissSuccessBtn = document.getElementById('dismiss-success');
            const charCounter = document.getElementById('char-counter');

            // Field Configurations & Regular Expressions
            const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
            const PHONE_ALLOWED_CHARS_REGEX = /^[+]?[\d\s().-]+$/;
            const MIN_MESSAGE_LENGTH = 10;
            const MAX_MESSAGE_LENGTH = 500;

            const fields = {
                name: {
                    input: document.getElementById('name'),
                    errorEl: document.getElementById('name-error'),
                    touched: false,
                    validate(value) {
                        const trimmed = value.trim();
                        if (!trimmed) {
                            return 'Full name is required.';
                        }
                        if (trimmed.length < 2) {
                            return 'Please enter at least 2 characters.';
                        }
                        return '';
                    }
                },
                email: {
                    input: document.getElementById('email'),
                    errorEl: document.getElementById('email-error'),
                    touched: false,
                    validate(value) {
                        const trimmed = value.trim();
                        if (!trimmed) {
                            return 'Email address is required.';
                        }
                        if (!EMAIL_REGEX.test(trimmed)) {
                            return 'Please enter a valid email address (e.g., name@domain.com).';
                        }
                        return '';
                    }
                },
                phone: {
                    input: document.getElementById('phone'),
                    errorEl: document.getElementById('phone-error'),
                    touched: false,
                    validate(value) {
                        const trimmed = value.trim();
                        if (!trimmed) {
                            return 'Phone number is required.';
                        }
                        if (!PHONE_ALLOWED_CHARS_REGEX.test(trimmed)) {
                            return 'Use only digits, spaces, +, -, or parentheses.';
                        }
                        // Extract only numeric digits to verify length (7 to 15 digits)
                        const digitsOnly = trimmed.replace(/\D/g, '');
                        if (digitsOnly.length < 7 || digitsOnly.length > 15) {
                            return 'Phone number must contain between 7 and 15 digits.';
                        }
                        return '';
                    }
                },
                message: {
                    input: document.getElementById('message'),
                    errorEl: document.getElementById('message-error'),
                    touched: false,
                    validate(value) {
                        const trimmed = value.trim();
                        if (!trimmed) {
                            return 'Please enter your message.';
                        }
                        if (trimmed.length < MIN_MESSAGE_LENGTH) {
                            const remaining = MIN_MESSAGE_LENGTH - trimmed.length;
                            return `Message must be at least ${MIN_MESSAGE_LENGTH} characters (${remaining} more needed).`;
                        }
                        return '';
                    }
                }
            };

            /**
             * Updates the visual state and ARIA attributes of a form field.
             * @param {Object} field - Field configuration object
             * @param {string} errorMessage - Empty string if valid, otherwise error text
             */
            function applyFieldUI(field, errorMessage) {
                const { input, errorEl } = field;

                if (errorMessage) {
                    input.classList.remove('is-valid');
                    input.classList.add('is-invalid');
                    input.setAttribute('aria-invalid', 'true');
                    errorEl.textContent = errorMessage;
                    errorEl.classList.add('is-visible');
                } else {
                    input.classList.remove('is-invalid');
                    input.classList.add('is-valid');
                    input.setAttribute('aria-invalid', 'false');
                    errorEl.textContent = '';
                    errorEl.classList.remove('is-visible');
                }
            }

            /**
             * Validates a single field and updates its UI.
             * @param {string} key - Field key ('name', 'email', 'phone', 'message')
             * @returns {boolean} True if valid
             */
            function validateField(key) {
                const field = fields[key];
                const errorMessage = field.validate(field.input.value);
                applyFieldUI(field, errorMessage);
                return errorMessage === '';
            }

            /**
             * Updates the live character counter beneath the Message textarea.
             */
            function updateCharacterCounter() {
                const rawLength = fields.message.input.value.length;
                const trimmedLength = fields.message.input.value.trim().length;

                charCounter.textContent = `${rawLength} / ${MAX_MESSAGE_LENGTH} characters — minimum ${MIN_MESSAGE_LENGTH}`;

                charCounter.classList.remove('is-met', 'is-limit');
                if (rawLength >= MAX_MESSAGE_LENGTH) {
                    charCounter.classList.add('is-limit');
                } else if (trimmedLength >= MIN_MESSAGE_LENGTH) {
                    charCounter.classList.add('is-met');
                }
            }

            /**
             * Resets all fields, validation states, and character counter after successful submission.
             */
            function resetFormState() {
                form.reset();
                Object.values(fields).forEach((field) => {
                    field.touched = false;
                    field.input.classList.remove('is-valid', 'is-invalid');
                    field.input.setAttribute('aria-invalid', 'false');
                    field.errorEl.textContent = '';
                    field.errorEl.classList.remove('is-visible');
                });
                updateCharacterCounter();
            }

            /**
             * Toggles the Submit button loading/disabled state.
             * @param {boolean} isLoading
             */
            function setSubmittingState(isLoading) {
                submitBtn.disabled = isLoading;
                if (isLoading) {
                    submitBtn.classList.add('is-loading');
                    submitBtnText.textContent = 'Validating & Sending...';
                } else {
                    submitBtn.classList.remove('is-loading');
                    submitBtnText.textContent = 'Send Message';
                }
            }

            // Attach Real-Time Event Listeners (blur & input) to All Fields
            Object.keys(fields).forEach((key) => {
                const field = fields[key];

                field.input.addEventListener('blur', () => {
                    field.touched = true;
                    validateField(key);
                });

                field.input.addEventListener('input', () => {
                    if (key === 'message') {
                        updateCharacterCounter();
                    }
                    // Live re-validation once field has been touched or already marked invalid
                    if (field.touched || field.input.classList.contains('is-invalid')) {
                        validateField(key);
                    }
                });
            });

            // Dismiss Success Banner Handler
            dismissSuccessBtn.addEventListener('click', () => {
                successBanner.classList.remove('is-visible');
            });

            // Form Submit Handler with Loading State & Validation
            form.addEventListener('submit', (event) => {
                event.preventDefault();

                // Prevent duplicate clicks while already processing
                if (submitBtn.disabled) return;

                // Hide any previous success notification
                successBanner.classList.remove('is-visible');

                // Engage loading/disabled state on submit button
                setSubmittingState(true);

                // Brief async delay to demonstrate button disabled/validating state cleanly
                setTimeout(() => {
                    let firstInvalidInput = null;
                    let allValid = true;

                    Object.keys(fields).forEach((key) => {
                        fields[key].touched = true;
                        const isValid = validateField(key);
                        if (!isValid) {
                            allValid = false;
                            if (!firstInvalidInput) {
                                firstInvalidInput = fields[key].input;
                            }
                        }
                    });

                    setSubmittingState(false);

                    if (!allValid) {
                        // Focus first invalid field and keep user entries intact
                        if (firstInvalidInput) {
                            firstInvalidInput.focus();
                        }
                        return;
                    }

                    // All fields valid: reset form, display success banner, and scroll smoothly into view
                    resetFormState();
                    successBanner.classList.add('is-visible');
                    successBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }, 450);
            });

            // Initialize character counter on page load
            updateCharacterCounter();
        });