// Обработка формы контактов
    document.getElementById('contactForm').addEventListener('submit', function(e) {
        e.preventDefault();

        // Валидация формы
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const subject = document.getElementById('subject').value.trim();
        const message = document.getElementById('message').value.trim();
        const privacyPolicy = document.getElementById('privacyPolicy').checked;

        if (!name || !email || !subject || !message) {
            alert('Пожалуйста, заполните все обязательные поля');
            return;
        }

        if (!privacyPolicy) {
            alert('Пожалуйста, согласитесь с политикой конфиденциальности');
            return;
        }

        // Здесь можно добавить код для отправки формы
        // Например, через AJAX или подключение к сервису форм

        // Показать уведомление об успешной отправке
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;

        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Отправка...';
        submitBtn.disabled = true;

        // Имитация отправки
        setTimeout(() => {
            alert('Сообщение отправлено успешно! Я свяжусь с вами в ближайшее время.');
            this.reset();
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;

            // Плавная прокрутка к верху формы
            document.getElementById('contact-form-section').scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }, 1500);
    });

    // Добавляем маску для email
    document.getElementById('email').addEventListener('blur', function() {
        const email = this.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (email && !emailRegex.test(email)) {
            this.classList.add('is-invalid');
            this.nextElementSibling.style.color = '#dc3545';
        } else {
            this.classList.remove('is-invalid');
            this.nextElementSibling.style.color = '';
        }
    });
