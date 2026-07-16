function toggleSidebar() {
            const sidebar = document.getElementById('sidebar');
            sidebar.classList.toggle('-translate-x-full');
        }

        // Simple scroll effect for nav
        window.addEventListener('scroll', () => {
            const nav = document.getElementById('top-nav');
            if (window.scrollY > 50) {
                nav.classList.add('py-2', 'editorial-shadow');
            } else {
                nav.classList.remove('py-2', 'editorial-shadow');
            }
        });
