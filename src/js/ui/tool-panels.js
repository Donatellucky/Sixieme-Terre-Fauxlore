
import { openProvincePanel } from '../map/panel.js';

export function initToolPanels() {
    // =========================================
    // МОБИЛЬНАЯ НАВИГАЦИЯ
    // =========================================

    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebarClose = document.getElementById('sidebar-close');

    function closeSidebar() {
        sidebar?.classList.remove('open');
    }

    function toggleSidebar() {
        sidebar?.classList.toggle('open');
    }

    sidebarToggle?.addEventListener('click', toggleSidebar);
    sidebarClose?.addEventListener('click', closeSidebar);

    sidebar?.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeSidebar);
    });


    // =========================================
    // ПАНЕЛИ ИНСТРУМЕНТОВ
    // =========================================

    const panels = [
        {
            button: document.getElementById('markers-toggle'),
            panel: document.getElementById('markers-panel')
        },
        {
            button: document.getElementById('info-toggle'),
            panel: document.getElementById('legend-panel')
        },
        {
            button: document.getElementById('coords-toggle'),
            panel: document.getElementById('coords-panel'),
            externalControl: true
        },
        {
            button: document.getElementById('measurement-toggle'),
            panel: document.getElementById('measurement-panel'),
            externalControl: true
        },
        {
            button: document.getElementById('chronology-toggle'),
            panel: document.getElementById('chronology-panel')
        },
        {
            button: document.getElementById('map-modes-toggle'),
            panel: document.getElementById('map-modes-panel')
        }
    ].filter(item => item.panel);

    // Координаты и измерения переключаются собственными модулями.
    // Остальные панели управляются здесь.
    const managedPanels = panels.filter(
        item => !item.externalControl
    );

    function updateButtonState(button, isOpen) {
        if (!button) return;

        button.classList.toggle('active', isOpen);
        button.setAttribute('aria-expanded', String(isOpen));
    }

    function closeToolPanels(except = null) {
        panels.forEach(({ button, panel }) => {
            if (panel === except) return;

            panel.classList.remove('open');
            panel.setAttribute('aria-hidden', 'true');

            updateButtonState(button, false);
        });
    }

    function toggleToolPanel(button, panel) {
        if (!panel) return;

        const shouldOpen = !panel.classList.contains('open');

        closeToolPanels(panel);

        panel.classList.toggle('open', shouldOpen);
        panel.setAttribute('aria-hidden', String(!shouldOpen));

        updateButtonState(button, shouldOpen);
    }

    // Не добавляем второй обработчик координатам и измерениям.
    managedPanels.forEach(({ button, panel }) => {
        if (!button) return;

        button.addEventListener('click', event => {
            event.stopPropagation();
            toggleToolPanel(button, panel);
        });
    });

    // Синхронизируем кнопки, в том числе для панелей,
    // которыми управляют отдельные модули.
    if (typeof MutationObserver !== 'undefined') {
        const observer = new MutationObserver(mutations => {
            mutations.forEach(mutation => {
                const panel = mutation.target;
                const item = panels.find(entry => entry.panel === panel);

                if (item) {
                    updateButtonState(
                        item.button,
                        panel.classList.contains('open')
                    );
                }
            });
        });

        panels.forEach(({ panel }) => {
            observer.observe(panel, {
                attributes: true,
                attributeFilter: ['class']
            });
        });
    }


    // =========================================
    // ЗАКРЫТИЕ ПРИ КЛИКЕ СНАРУЖИ
    // =========================================

    document.addEventListener('click', event => {
        const clickedInsidePanel = panels.some(({ panel }) =>
            panel.contains(event.target)
        );

        const clickedToolButton = panels.some(({ button }) =>
            button?.contains(event.target)
        );

        if (!clickedInsidePanel && !clickedToolButton) {
            closeToolPanels();
        }
    });


    // =========================================
    // ESCAPE
    // =========================================

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            closeToolPanels();
            closeSidebar();
        }
    });


    // =========================================
    // СПИСОК ПРОВИНЦИЙ
    // =========================================

    const provinceButton =
        document.getElementById('open-province-panel');

    provinceButton?.addEventListener('click', openProvincePanel);
}
