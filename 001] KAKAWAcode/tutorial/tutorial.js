// Micro-interactions
        document.querySelectorAll('a, button').forEach(el => {
            el.addEventListener('mouseenter', () => {
                if(!el.classList.contains('no-hover-scale')) {
                    el.style.transform = 'translateY(-1px)';
                }
            });
            el.addEventListener('mouseleave', () => {
                el.style.transform = 'translateY(0)';
            });
        });

        // Simple scroll reveal
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('opacity-100');
                    entry.target.classList.remove('opacity-0', 'translate-y-10');
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('section').forEach(section => {
            section.classList.add('opacity-0', 'translate-y-10', 'transition-all', 'duration-700');
            observer.observe(section);
        });
