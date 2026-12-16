document.addEventListener('DOMContentLoaded', function() {
    const mode_toggles = document.getElementsByClassName("light-toggle");
    for (const mode_toggle of mode_toggles) {
        mode_toggle.addEventListener("click", function() {
            const currentTheme = document.documentElement.getAttribute("data-theme") || localStorage.getItem("theme");
            toggleTheme(currentTheme);
        });
    }
});

