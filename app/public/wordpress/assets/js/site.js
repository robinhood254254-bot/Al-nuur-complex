(function () {
    'use strict';

    var WHATSAPP_NUMBER = '254710837083';

    function openWhatsApp(message) {
        var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
        var win = window.open(url, '_blank', 'noopener,noreferrer');
        if (win) {
            win.opener = null;
        } else {
            window.location.href = url;
        }
    }

    function initNav() {
        var toggle = document.querySelector('.menu-toggle');
        var wrapper = document.querySelector('.nav-menu-wrapper');
        if (!toggle || !wrapper) return;

        var overlay = document.createElement('div');
        overlay.className = 'nav-overlay';
        document.body.appendChild(overlay);

        var closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'menu-close';
        closeBtn.setAttribute('aria-label', 'Close menu');
        closeBtn.innerHTML = '&times;';
        wrapper.appendChild(closeBtn);

        function setOpen(open) {
            wrapper.classList.toggle('open', open);
            overlay.classList.toggle('open', open);
            toggle.classList.toggle('active', open);
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            document.body.classList.toggle('nav-open', open);
        }

        toggle.addEventListener('click', function () {
            setOpen(!wrapper.classList.contains('open'));
        });
        overlay.addEventListener('click', function () { setOpen(false); });
        closeBtn.addEventListener('click', function () { setOpen(false); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') setOpen(false);
        });

        wrapper.querySelectorAll('.menu-item-has-children > a').forEach(function (link) {
            link.addEventListener('click', function (e) {
                if (window.innerWidth <= 992) {
                    e.preventDefault();
                    link.parentElement.classList.toggle('open');
                }
            });
        });

        wrapper.querySelectorAll('a[href]').forEach(function (link) {
            link.addEventListener('click', function () {
                if (window.innerWidth <= 992 && !link.parentElement.classList.contains('menu-item-has-children')) {
                    setOpen(false);
                }
            });
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth > 992) setOpen(false);
        });
    }

    function initHero() {
        var slides = document.querySelectorAll('.hero-slide');
        var dots = document.querySelectorAll('.hero-dot');
        if (slides.length < 2) return;

        var current = 0;
        var timer = null;
        var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        function showSlide(index) {
            slides.forEach(function (slide) { slide.classList.remove('active'); });
            dots.forEach(function (dot) { dot.classList.remove('active'); });
            slides[index].classList.add('active');
            if (dots[index]) dots[index].classList.add('active');
            current = index;
        }

        function next() {
            showSlide((current + 1) % slides.length);
        }

        function start() {
            if (reduceMotion || timer) return;
            timer = window.setInterval(next, 6000);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        dots.forEach(function (dot, i) {
            dot.addEventListener('click', function () {
                showSlide(i);
                stop();
                start();
            });
        });

        var section = document.querySelector('.hero-section');
        if (section) {
            section.addEventListener('mouseenter', stop);
            section.addEventListener('mouseleave', start);
            section.addEventListener('focusin', stop);
            section.addEventListener('focusout', start);
        }

        start();
    }

    function initCategoryFilter() {
        var tabs = document.querySelectorAll('.category-tab');
        var cards = document.querySelectorAll('#products-grid .product-card');
        if (!tabs.length || !cards.length) return;

        function apply(category, updateUrl) {
            tabs.forEach(function (tab) {
                tab.classList.toggle('active', tab.dataset.category === category);
            });
            cards.forEach(function (card) {
                var visible = category === 'all' || card.dataset.category === category;
                card.style.display = visible ? '' : 'none';
            });

            if (updateUrl && window.history && window.history.replaceState) {
                var url = new URL(window.location.href);
                if (category === 'all') {
                    url.searchParams.delete('cat');
                } else {
                    url.searchParams.set('cat', category);
                }
                window.history.replaceState({}, '', url.pathname + url.search);
            }
        }

        tabs.forEach(function (tab) {
            tab.addEventListener('click', function () {
                apply(tab.dataset.category, true);
            });
        });

        var requested = new URLSearchParams(window.location.search).get('cat');
        var valid = false;
        if (requested) {
            tabs.forEach(function (tab) {
                if (tab.dataset.category === requested) valid = true;
            });
        }
        apply(valid ? requested : 'all', false);
    }

    function todayISO() {
        var now = new Date();
        var month = String(now.getMonth() + 1).padStart(2, '0');
        var day = String(now.getDate()).padStart(2, '0');
        return now.getFullYear() + '-' + month + '-' + day;
    }

    function initBooking() {
        var form = document.getElementById('booking-form');
        if (!form) return;

        var dateInput = form.querySelector('#date');
        if (dateInput) dateInput.setAttribute('min', todayISO());

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            var service = form.querySelector('#service');
            var name = form.querySelector('#name');
            var phone = form.querySelector('#phone');
            var email = form.querySelector('#email');
            var address = form.querySelector('#address');
            var date = form.querySelector('#date');
            var message = form.querySelector('#message');

            if (!service || !service.value || !name.value.trim() || !phone.value.trim() || !address.value.trim() || !date.value) {
                showFormMessage('Please fill in all required fields.', 'error');
                return;
            }

            var serviceLabel = service.options[service.selectedIndex].textContent;
            var text = '*New Booking Request*\n\n' +
                '*Service:* ' + serviceLabel + '\n' +
                '*Name:* ' + name.value.trim() + '\n' +
                '*Phone:* ' + phone.value.trim() + '\n' +
                '*Email:* ' + (email.value.trim() || 'Not provided') + '\n' +
                '*Address:* ' + address.value.trim() + '\n' +
                '*Preferred Date:* ' + date.value + '\n' +
                '*Message:* ' + (message.value.trim() || 'No additional details');

            openWhatsApp(text);
            showFormMessage('Thank you! Complete your booking in the WhatsApp window that just opened.', 'success');
            form.reset();
            if (dateInput) dateInput.setAttribute('min', todayISO());
        });
    }

    function showFormMessage(text, type) {
        var el = document.getElementById('form-message');
        if (!el) {
            window.alert(text);
            return;
        }
        el.textContent = text;
        el.className = 'form-message ' + type;
        el.style.display = 'block';
        window.setTimeout(function () { el.style.display = 'none'; }, 8000);
    }

    function initContact() {
        var form = document.getElementById('contact-form');
        if (!form) return;

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            var name = form.querySelector('#name');
            var phone = form.querySelector('#phone');
            var email = form.querySelector('#email');
            var subject = form.querySelector('#subject');
            var message = form.querySelector('#message');

            if (!name.value.trim() || !phone.value.trim() || !subject.value || !message.value.trim()) {
                window.alert('Please fill in your name, phone number, subject and message.');
                return;
            }

            var subjectLabel = subject.options[subject.selectedIndex].textContent;
            var text = '*New Contact Message*\n\n' +
                '*Subject:* ' + subjectLabel + '\n' +
                '*Name:* ' + name.value.trim() + '\n' +
                '*Phone:* ' + phone.value.trim() + '\n' +
                '*Email:* ' + (email.value.trim() || 'Not provided') + '\n' +
                '*Message:* ' + message.value.trim();

            openWhatsApp(text);
            window.alert('Thank you! Complete your message in the WhatsApp window that just opened.');
            form.reset();
        });
    }

    function initScrollTop() {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'scroll-top';
        btn.setAttribute('aria-label', 'Scroll back to top');
        btn.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"></polyline></svg>';
        document.body.appendChild(btn);

        function update() {
            btn.classList.toggle('visible', window.pageYOffset > 400);
        }

        btn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        window.addEventListener('scroll', update, { passive: true });
        update();
    }

    function init() {
        initNav();
        initHero();
        initCategoryFilter();
        initBooking();
        initContact();
        initScrollTop();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
