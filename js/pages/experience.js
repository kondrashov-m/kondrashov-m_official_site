// Раскрытие блоков опыта/навыков по наведению (десктоп) и по тапу на карточку (мобильные)
    document.addEventListener('DOMContentLoaded', function() {
        const experienceBlocks = document.querySelectorAll('.experience-block');
        // Наведение мышью и тап на телефоне — разная логика, иначе на тач-устройствах
        // синтетический mouseenter от тапа конфликтует с click и ломает закрытие.
        const canHover = window.matchMedia('(hover: hover)').matches;

        experienceBlocks.forEach(block => {
            const content = block.querySelector('.experience-content');

            const expand = () => {
                block.classList.add('active');
                content.style.maxHeight = content.scrollHeight + 'px';
            };
            const collapse = () => {
                block.classList.remove('active');
                content.style.maxHeight = '0';
            };

            if (canHover) {
                block.addEventListener('mouseenter', expand);
                block.addEventListener('mouseleave', collapse);
            } else {
                block.addEventListener('click', () => {
                    if (block.classList.contains('active')) {
                        collapse();
                    } else {
                        expand();
                    }
                });
            }
        });
    });
