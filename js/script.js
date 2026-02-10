/* ============================================================
       APPLICATION JAVASCRIPT
       ============================================================ */
    (function () {
        'use strict';

        /* --------------------------------------------------------
           WEB AUDIO API — Générateur de sons
           -------------------------------------------------------- */
        let audioCtx = null;

        function getAudioCtx() {
            if (!audioCtx) {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            return audioCtx;
        }

        /**
         * Son de DÉPART (clic) — accord ascendant lumineux
         */
        function playSoundDepart() {
            try {
                const ctx = getAudioCtx();
                const now = ctx.currentTime;

                const freqs = [523.25, 659.25, 783.99]; // Do5, Mi5, Sol5
                freqs.forEach(function (freq, i) {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, now + i * 0.06);
                    gain.gain.setValueAtTime(0, now + i * 0.06);
                    gain.gain.linearRampToValueAtTime(0.18, now + i * 0.06 + 0.03);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.35);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(now + i * 0.06);
                    osc.stop(now + i * 0.06 + 0.4);
                });
            } catch (e) { /* Audio non disponible */ }
        }

        /**
         * Son d'ARRIVÉE (en haut) — accord descendant doux
         */
        function playSoundArrivee() {
            try {
                const ctx = getAudioCtx();
                const now = ctx.currentTime;

                const freqs = [1046.5, 880, 698.46]; // Do6, La5, Fa5
                freqs.forEach(function (freq, i) {
                    var osc = ctx.createOscillator();
                    var gain = ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(freq, now + i * 0.08);
                    gain.gain.setValueAtTime(0, now + i * 0.08);
                    gain.gain.linearRampToValueAtTime(0.15, now + i * 0.08 + 0.04);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.5);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(now + i * 0.08);
                    osc.stop(now + i * 0.08 + 0.55);
                });
            } catch (e) { /* Audio non disponible */ }
        }

        /* --------------------------------------------------------
           THÈME SOMBRE / CLAIR
           -------------------------------------------------------- */
        var themeBtn = document.getElementById('themeToggle');
        var themeIcon = document.getElementById('themeIcon');
        var htmlEl = document.documentElement;

        // Restaurer le thème sauvegardé
        var savedTheme = localStorage.getItem('mode83-theme');
        if (savedTheme) {
            htmlEl.setAttribute('data-theme', savedTheme);
        }
        updateThemeIcon();

        themeBtn.addEventListener('click', function () {
            var current = htmlEl.getAttribute('data-theme');
            var next = current === 'dark' ? 'light' : 'dark';
            htmlEl.setAttribute('data-theme', next);
            localStorage.setItem('mode83-theme', next);
            updateThemeIcon();
        });

        function updateThemeIcon() {
            var isDark = htmlEl.getAttribute('data-theme') === 'dark';
            themeIcon.className = isDark ? 'bi bi-sun-fill' : 'bi bi-moon-fill';
        }

        /* --------------------------------------------------------
           BOUTON RETOUR HAUT DE PAGE
           -------------------------------------------------------- */
        var bttBtn = document.getElementById('backToTop');
        var bttScrolling = false;

        // Afficher / masquer selon le scroll
        window.addEventListener('scroll', function () {
            if (window.scrollY > 400) {
                bttBtn.classList.add('visible');
            } else {
                bttBtn.classList.remove('visible');
            }
        }, { passive: true });

        bttBtn.addEventListener('click', function () {
            if (bttScrolling) return;
            bttScrolling = true;

            // Son de départ
            playSoundDepart();

            // Scroll vers le haut
            window.scrollTo({ top: 0, behavior: 'smooth' });

            // Détecter l'arrivée en haut
            var checkArrival = setInterval(function () {
                if (window.scrollY < 5) {
                    clearInterval(checkArrival);
                    playSoundArrivee();
                    bttScrolling = false;
                }
            }, 80);

            // Sécurité : timeout
            setTimeout(function () {
                clearInterval(checkArrival);
                bttScrolling = false;
            }, 3000);
        });

        /* --------------------------------------------------------
           COMPTEURS ANIMÉS
           -------------------------------------------------------- */
        function animateCounters() {
            var counters = document.querySelectorAll('.counter-number[data-target]');
            counters.forEach(function (el) {
                var target = parseInt(el.getAttribute('data-target'), 10);
                var duration = 1200;
                var start = 0;
                var startTime = null;

                function step(timestamp) {
                    if (!startTime) startTime = timestamp;
                    var progress = Math.min((timestamp - startTime) / duration, 1);
                    var ease = 1 - Math.pow(1 - progress, 3); // easeOutCubic
                    el.textContent = Math.round(start + (target - start) * ease);
                    if (progress < 1) {
                        requestAnimationFrame(step);
                    }
                }
                requestAnimationFrame(step);
            });
        }

        /* --------------------------------------------------------
           SCROLL-TRIGGERED REVEAL (IntersectionObserver)
           -------------------------------------------------------- */
        var revealElements = document.querySelectorAll('.reveal');

        if ('IntersectionObserver' in window) {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

            revealElements.forEach(function (el) {
                observer.observe(el);
            });
        } else {
            // Fallback : tout afficher
            revealElements.forEach(function (el) {
                el.classList.add('visible');
            });
        }

        // Lancer les compteurs dès que visibles
        var counterSection = document.querySelector('.counter-grid');
        if (counterSection && 'IntersectionObserver' in window) {
            var counterObs = new IntersectionObserver(function (entries) {
                if (entries[0].isIntersecting) {
                    animateCounters();
                    counterObs.unobserve(counterSection);
                }
            }, { threshold: 0.3 });
            counterObs.observe(counterSection);
        } else {
            animateCounters();
        }

    })();