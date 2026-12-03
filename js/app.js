// js/app.js

document.addEventListener('DOMContentLoaded', () => {
    // 0. Global page-enter animation
    requestAnimationFrame(() => {
        document.body.classList.add('page-ready');
    });

    // 1. Navigation Scroll Effect
    const navbar = document.querySelector('.navbar');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 2. Mobile Menu Toggle
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileBtn && navLinks) {
        mobileBtn.addEventListener('click', () => {
            navLinks.classList.toggle('show');
            const icon = mobileBtn.querySelector('i');
            if (navLinks.classList.contains('show')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }

    // 3. Global Theme Toggle (shared across pages)
    const themeToggles = document.querySelectorAll('.theme-toggle');
    const root = document.documentElement;
    const themeStorageKey = 'ero_theme';

    function applyTheme(theme) {
        root.setAttribute('data-theme', theme);
        const dark = theme === 'dark';
        themeToggles.forEach((toggle) => {
            const icon = toggle.querySelector('i');
            const label = toggle.querySelector('span');
            if (icon) icon.className = dark ? 'fas fa-sun' : 'fas fa-moon';
            if (label) label.textContent = dark ? 'Day' : 'Night';
        });
    }

    let savedTheme = null;
    try {
        savedTheme = localStorage.getItem(themeStorageKey);
    } catch (error) {
        savedTheme = null;
    }

    if (savedTheme === 'light' || savedTheme === 'dark') {
        applyTheme(savedTheme);
    } else {
        applyTheme('dark');
    }

    themeToggles.forEach((toggle) => {
        toggle.addEventListener('click', () => {
            const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(nextTheme);
            try {
                localStorage.setItem(themeStorageKey, nextTheme);
            } catch (error) {
                // Ignore storage write errors (private mode / blocked storage)
            }
        });
    });

    // 4. Highlight Active Nav Link
    const links = document.querySelectorAll('.nav-links a');
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    links.forEach((link) => {
        link.classList.remove('active');
        const rawHref = (link.getAttribute('href') || '').trim();
        if (!rawHref || rawHref.startsWith('#')) return;

        // Normalize about/home aliases.
        const hrefPage = (rawHref === './' || rawHref === '/' || rawHref === '')
            ? 'index.html'
            : rawHref.split('/').pop();

        if (hrefPage === currentPage) {
            link.classList.add('active');
        }
    });

    // 5. Scroll Reveal with IntersectionObserver
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach(el => observer.observe(el));

    // 6. Hero Particle System
    const particleCanvases = document.querySelectorAll('.hero-particles');
    particleCanvases.forEach((canvas) => {
        const ctx = canvas.getContext('2d');
        let particles = [];
        const getBaseParticleCount = () => {
            const isMobile = window.innerWidth < 768;
            if (particleCanvases.length > 1) return isMobile ? 26 : 48;
            return isMobile ? 70 : 130;
        };
        let numParticles = getBaseParticleCount();

        const mouse = {
            x: null,
            y: null,
            radius: 150
        };

        // Capture mouse over the container that owns this canvas.
        const particleHost = canvas.parentElement;
        particleHost.addEventListener('mousemove', function (event) {
            const rect = canvas.getBoundingClientRect();
            mouse.x = event.clientX - rect.left;
            mouse.y = event.clientY - rect.top;
        });

        particleHost.addEventListener('mouseleave', function () {
            mouse.x = null;
            mouse.y = null;
        });

        // Resize Canvas
        function resize() {
            const parent = canvas.parentElement;
            canvas.width = parent.offsetWidth;
            canvas.height = parent.offsetHeight;
            const base = getBaseParticleCount();
            const areaScale = Math.sqrt((canvas.width * canvas.height) / (1280 * 720));
            const scaled = Math.round(base * Math.max(0.8, Math.min(1.4, areaScale)));
            numParticles = Math.max(22, Math.min(180, scaled));
        }
        window.addEventListener('resize', () => {
            resize();
            init();
        });
        resize();

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.sizeBase = Math.random() * 2.8 + 1.8;
                this.size = this.sizeBase;
                this.sizePhase = Math.random() * Math.PI * 2;
                this.sizeSpeed = 0.01 + Math.random() * 0.02;
                this.sizeAmplitude = 0.2 + Math.random() * 0.55;
                this.baseX = this.x;
                this.baseY = this.y;
                this.density = (Math.random() * 20) + 1;
                this.vx = (Math.random() - 0.5) * 0.5;
                this.vy = (Math.random() - 0.5) * 0.5;
                this.angle = Math.random() * Math.PI * 2;
                this.spin = (Math.random() - 0.5) * 0.04;
                this.shape = this.pickShape();
                this.color = this.pickColor();
            }

            pickShape() {
                const r = Math.random();
                if (r < 0.34) return 'circle';
                if (r < 0.54) return 'diamond';
                if (r < 0.74) return 'triangle';
                if (r < 0.9) return 'plus';
                return 'ring';
            }

            pickColor() {
                const palette = [
                    'rgba(14, 165, 233, 0.55)',
                    'rgba(6, 182, 212, 0.5)',
                    'rgba(56, 189, 248, 0.5)',
                    'rgba(13, 148, 136, 0.48)'
                ];
                return palette[Math.floor(Math.random() * palette.length)];
            }

            draw() {
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate(this.angle);
                ctx.shadowColor = 'rgba(14, 165, 233, 0.35)';
                ctx.shadowBlur = 8;

                if (this.shape === 'circle') {
                    ctx.fillStyle = this.color;
                    ctx.beginPath();
                    ctx.arc(0, 0, this.size, 0, Math.PI * 2);
                    ctx.closePath();
                    ctx.fill();
                } else if (this.shape === 'diamond') {
                    ctx.fillStyle = this.color;
                    ctx.beginPath();
                    ctx.moveTo(0, -this.size * 1.5);
                    ctx.lineTo(this.size * 1.15, 0);
                    ctx.lineTo(0, this.size * 1.5);
                    ctx.lineTo(-this.size * 1.15, 0);
                    ctx.closePath();
                    ctx.fill();
                } else if (this.shape === 'triangle') {
                    ctx.fillStyle = this.color;
                    ctx.beginPath();
                    ctx.moveTo(0, -this.size * 1.7);
                    ctx.lineTo(this.size * 1.45, this.size * 1.3);
                    ctx.lineTo(-this.size * 1.45, this.size * 1.3);
                    ctx.closePath();
                    ctx.fill();
                } else if (this.shape === 'plus') {
                    const w = Math.max(1, this.size * 0.65);
                    const l = this.size * 1.8;
                    ctx.strokeStyle = this.color;
                    ctx.lineWidth = w;
                    ctx.lineCap = 'round';
                    ctx.beginPath();
                    ctx.moveTo(-l, 0);
                    ctx.lineTo(l, 0);
                    ctx.moveTo(0, -l);
                    ctx.lineTo(0, l);
                    ctx.stroke();
                    ctx.closePath();
                } else {
                    ctx.strokeStyle = this.color;
                    ctx.lineWidth = Math.max(1, this.size * 0.5);
                    ctx.beginPath();
                    ctx.arc(0, 0, this.size * 1.5, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.closePath();
                }

                ctx.restore();
            }

            update() {
                // Natural movement
                this.x += this.vx;
                this.y += this.vy;
                this.angle += this.spin;
                this.sizePhase += this.sizeSpeed;
                const smoothPulse = Math.sin(this.sizePhase) * this.sizeAmplitude;
                const randomJitter = (Math.random() - 0.5) * 0.08;
                this.size = Math.max(0.45, this.sizeBase + smoothPulse + randomJitter);

                // Bounce off edges
                if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
                if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

                // Mouse interaction
                if (mouse.x != null) {
                    let dx = mouse.x - this.x;
                    let dy = mouse.y - this.y;
                    let distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance === 0) return;
                    let forceDirectionX = dx / distance;
                    let forceDirectionY = dy / distance;
                    let maxDistance = mouse.radius;
                    let force = (maxDistance - distance) / maxDistance;
                    let directionX = forceDirectionX * force * this.density;
                    let directionY = forceDirectionY * force * this.density;

                    if (distance < mouse.radius) {
                        this.x -= directionX;
                        this.y -= directionY;
                    } else {
                        // Return to natural position slowly
                        if (this.x !== this.baseX) {
                            let dx = this.x - this.baseX;
                            this.x -= dx / 20;
                        }
                        if (this.y !== this.baseY) {
                            let dy = this.y - this.baseY;
                            this.y -= dy / 20;
                        }
                    }
                }

                // Keep base coords updated so they drift
                this.baseX += this.vx;
                this.baseY += this.vy;
            }
        }

        function init() {
            particles = [];
            for (let i = 0; i < numParticles; i++) {
                particles.push(new Particle());
            }
        }

        function animateCanvas() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();

                // Draw lines between particles
                for (let j = i; j < particles.length; j++) {
                    let dx = particles[i].x - particles[j].x;
                    let dy = particles[i].y - particles[j].y;
                    let distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 130) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(14, 165, 233, ${0.2 - distance / 900})`; // Faint but visible connections
                        ctx.lineWidth = 1.8;
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                        ctx.closePath();
                    }
                }
            }
            requestAnimationFrame(animateCanvas);
        }

        init();
        animateCanvas();
    });

    // 7. 3D Tilt Effect on Profile Image
    const profileContainer = document.querySelector('.profile-image-container');
    if (profileContainer) {
        profileContainer.addEventListener('mousemove', (e) => {
            const rect = profileContainer.getBoundingClientRect();
            const x = e.clientX - rect.left; // x position within the element.
            const y = e.clientY - rect.top;  // y position within the element.

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -15; // Max tilt 15deg
            const rotateY = ((x - centerX) / centerX) * 15;

            profileContainer.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;
            profileContainer.style.transition = 'transform 0.1s ease';
        });

        profileContainer.addEventListener('mouseleave', () => {
            profileContainer.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)`;
            profileContainer.style.transition = 'transform 0.5s ease';
        });
    }

    // 8. Looping Typewriter Effect
    const typeWriterElement = document.querySelector('.typewriter-text');
    if (typeWriterElement) {
        const phrases = [
            "World Action Models & Robot Learning",
            "CS Ph.D. Student @ Stony Brook University",
            "Vision & Robotics Researcher",
        ];

        let phraseIndex = 0;
        let charIndex = 0;
        let isDeleting = false;

        function typeWriter() {
            const currentPhrase = phrases[phraseIndex];

            if (isDeleting) {
                // Delete characters
                typeWriterElement.textContent = currentPhrase.substring(0, charIndex - 1);
                charIndex--;
            } else {
                // Type characters
                typeWriterElement.textContent = currentPhrase.substring(0, charIndex + 1);
                charIndex++;
            }

            // Determine typing speed
            let typeSpeed = isDeleting ? 40 : 80;

            // If word is completely typed
            if (!isDeleting && charIndex === currentPhrase.length) {
                // Pause at the end
                typeSpeed = 2000;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                // Move to next word
                isDeleting = false;
                phraseIndex = (phraseIndex + 1) % phrases.length;
                // Pause before typing next word
                typeSpeed = 500;
            }

            setTimeout(typeWriter, typeSpeed);
        }

        // Start the effect
        setTimeout(typeWriter, 1000);
    }

    // 9. Footer Last-Modified Stamp
    const footerParagraph = document.querySelector('footer p');
    if (footerParagraph && document.lastModified) {
        const modifiedDate = new Date(document.lastModified);
        if (!Number.isNaN(modifiedDate.getTime())) {
            const formatted = modifiedDate.toLocaleString([], {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            const stamp = document.createElement('span');
            stamp.innerHTML = `<br>Last updated: ${formatted}`;
            footerParagraph.appendChild(stamp);
        }
    }

    const initVisitorTracking = () => {
        const statusEl = document.getElementById('visitor-status');
        const mapContainer = document.getElementById('visitor-map-container');
        const noteEl = document.getElementById('visitor-note');
        const visitorHost = mapContainer ? mapContainer.closest('[data-mapmyvisitors-token]') : null;
        const clustrToken = visitorHost
            ? (visitorHost.getAttribute('data-mapmyvisitors-token') || '').trim()
            : '';
        const widgetType = visitorHost
            ? ((visitorHost.getAttribute('data-mapmyvisitors-widget') || 'map').trim().toLowerCase())
            : 'map';
        const isGlobe = widgetType === 'globe';

        if (!mapContainer || !statusEl) return;

        if (!clustrToken) {
            statusEl.textContent = isGlobe
                ? 'Visitor globe is not configured yet.'
                : 'Visitor map is not configured yet.';
            if (noteEl) {
                noteEl.innerHTML = 'Add your mapmyvisitors token to <code>data-mapmyvisitors-token</code> on the section containing this widget.';
            }
            return;
        }

        try {
            statusEl.textContent = isGlobe
                ? 'Loading live visitor globe...'
                : 'Loading live global visitor map...';
            mapContainer.innerHTML = '';
            const mapWidth = Math.max(280, Math.min(900, Math.round(mapContainer.clientWidth || 900)));
            const script = document.createElement('script');
            script.id = isGlobe ? 'mmvst_globe' : 'mapmyvisitors';
            script.async = true;
            script.src = isGlobe
                ? `https://mapmyvisitors.com/globe.js?d=${encodeURIComponent(clustrToken)}`
                :`https://mapmyvisitors.com/map.js?d=${encodeURIComponent(clustrToken)}&cl=ffffff&w=${mapWidth}&t=tt&co=0b1220&ct=ffffff&cmo=3acc3a&cmn=ff5353`;
                // : : 
                // `https://cdn.mapmyvisitors.com/map_v2.js?cl=ffffff&w=900&t=tt&d=${encodeURIComponent(clustrToken)}&co=0b1220&ct=ffffff&cmo=3acc3a&cmn=ff5353`;

            script.onload = () => {
                statusEl.textContent = isGlobe
                    ? 'Live visitor globe loaded.'
                    : 'Live global visitor map loaded.';
                if (noteEl) {
                    noteEl.textContent = isGlobe
                        ? 'Globe and visit counts are provided by mapmyvisitors.'
                        : 'Map and visit counts are provided by mapmyvisitors.';
                }
            };
            script.onerror = () => {
                statusEl.textContent = isGlobe
                    ? 'Could not load visitor globe right now.'
                    : 'Could not load visitor map right now.';
                if (noteEl) noteEl.textContent = 'Check your mapmyvisitors token or network settings.';
            };

            mapContainer.appendChild(script);

        } catch (error) {
            statusEl.textContent = isGlobe
                ? 'Could not initialize visitor globe.'
                : 'Could not initialize visitor map.';
            if (noteEl) noteEl.textContent = 'Please verify the widget configuration.';
        }
    };

    // 10. Tracking Page Live Data
    const trackingSection = document.getElementById('tracking');
    if (trackingSection) {
        const githubUser = (trackingSection.getAttribute('data-github-user') || 'nero1342').trim();
        const leetcodeUser = (trackingSection.getAttribute('data-leetcode-user') || 'nero1342').trim();

        const updateText = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.textContent = value;
        };
        const updateWidth = (id, pct) => {
            const el = document.getElementById(id);
            if (!el) return;
            const bounded = Math.max(0, Math.min(100, pct));
            el.style.width = `${bounded}%`;
        };
        const formatNumber = (value) => {
            if (value == null || value === '') return '--';
            const n = Number(value);
            if (!Number.isFinite(n)) return String(value);
            return n.toLocaleString();
        };
        const asNumber = (value) => {
            const n = Number(value);
            return Number.isFinite(n) ? n : 0;
        };
        const nowLabel = () => new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

        const fetchJSON = async (url, timeoutMs = 12000) => {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), timeoutMs);
            try {
                const response = await fetch(url, { signal: controller.signal });
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                return await response.json();
            } finally {
                clearTimeout(timer);
            }
        };

        const initGitHubTracking = async () => {
            const ghProfileLink = document.getElementById('gh-profile-link');
            if (ghProfileLink) ghProfileLink.href = `https://github.com/${githubUser}`;
            updateText('gh-name', `@${githubUser}`);

            // GitHub's public events feed no longer lists commits, so commit
            // numbers come from the commit search API instead.
            const sinceDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
            const searchUrl = `https://api.github.com/search/commits?q=author:${encodeURIComponent(githubUser)}+author-date:%3E%3D${sinceDate}&sort=author-date&order=desc&per_page=100`;

            const [profileRes, reposRes, commitsRes, calendarRes] = await Promise.allSettled([
                fetchJSON(`https://api.github.com/users/${githubUser}`),
                fetchJSON(`https://api.github.com/users/${githubUser}/repos?per_page=100&sort=updated`),
                fetchJSON(searchUrl),
                fetchJSON(`https://github-contributions-api.jogruber.de/v4/${githubUser}?y=last`)
            ]);
            const ok = (r) => r.status === 'fulfilled' ? r.value : null;
            const profile = ok(profileRes);
            const repos = ok(reposRes);
            const commits = ok(commitsRes);
            const calendar = ok(calendarRes);

            if (!profile && !commits && !calendar) {
                updateText('github-status', 'Live data unavailable right now.');
                ['gh-commits-30', 'gh-active-repos', 'gh-public-repos', 'gh-contrib-year', 'gh-followers', 'gh-following'].forEach((id) => updateText(id, '--'));
                const repoListEl = document.getElementById('gh-repo-list');
                if (repoListEl) repoListEl.innerHTML = '<li class="gh-repo-item"><span class="gh-repo-name">Could not load repositories</span><span class="gh-repo-count">--</span></li>';
                return;
            }

            // Profile
            if (profile) {
                updateText('gh-public-repos', formatNumber(profile.public_repos));
                updateText('gh-followers', formatNumber(profile.followers));
                updateText('gh-following', formatNumber(profile.following));
                const avatarEl = document.getElementById('gh-avatar');
                if (avatarEl && profile.avatar_url) avatarEl.src = profile.avatar_url;
            }

            // Top language across public repos
            if (Array.isArray(repos)) {
                const languageCount = {};
                repos.forEach((repo) => {
                    if (repo && repo.language) languageCount[repo.language] = (languageCount[repo.language] || 0) + 1;
                });
                const topLanguage = Object.entries(languageCount).sort((a, b) => b[1] - a[1])[0];
                updateText('gh-language', topLanguage ? topLanguage[0] : '--');
            }

            // Commits in the last 30 days, and per repository
            if (commits && Array.isArray(commits.items)) {
                const total = asNumber(commits.total_count);
                const repoCommitMap = new Map();
                commits.items.forEach((item) => {
                    const name = item.repository && item.repository.full_name;
                    if (name) repoCommitMap.set(name, (repoCommitMap.get(name) || 0) + 1);
                });
                updateText('gh-commits-30', formatNumber(total));
                updateText('gh-active-repos', String(repoCommitMap.size));

                const dailyPace = total / 30;
                const pacePercent = Math.min(100, (dailyPace / 5) * 100);
                updateText('gh-pace-label', `${dailyPace.toFixed(1)} / day`);
                updateText('gh-pace-pct', `${Math.round(pacePercent)}%`);
                updateWidth('gh-pace-bar', pacePercent);

                const repoListEl = document.getElementById('gh-repo-list');
                if (repoListEl) {
                    const topRepos = Array.from(repoCommitMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5);
                    repoListEl.innerHTML = '';
                    if (topRepos.length === 0) {
                        repoListEl.innerHTML = '<li class="gh-repo-item"><span class="gh-repo-name">No public commits in the last 30 days</span><span class="gh-repo-count">0</span></li>';
                    }
                    topRepos.forEach(([fullName, count]) => {
                        const li = document.createElement('li');
                        li.className = 'gh-repo-item';
                        const link = document.createElement('a');
                        link.className = 'gh-repo-name';
                        link.href = `https://github.com/${fullName}`;
                        link.target = '_blank';
                        link.rel = 'noreferrer';
                        link.textContent = fullName.split('/').pop();
                        const val = document.createElement('span');
                        val.className = 'gh-repo-count';
                        val.textContent = `${count} commit${count === 1 ? '' : 's'}`;
                        li.append(link, val);
                        repoListEl.appendChild(li);
                    });
                }
            } else {
                updateText('gh-commits-30', '--');
                updateText('gh-active-repos', '--');
            }

            // Contribution calendar (last 12 months)
            if (calendar && Array.isArray(calendar.contributions)) {
                const yearTotal = calendar.total && calendar.total.lastYear != null ? calendar.total.lastYear : null;
                updateText('gh-contrib-year', formatNumber(yearTotal));
                drawContributionHeatmap(calendar.contributions);
            } else {
                updateText('gh-contrib-year', '--');
                const wrap = document.getElementById('gh-heatmap');
                if (wrap) wrap.innerHTML = '<p class="tracking-note">Contribution calendar unavailable right now.</p>';
            }

            updateText('github-status', `Live public activity for @${githubUser}`);
            updateText('gh-updated', `Updated: ${nowLabel()}`);
        };

        const drawContributionHeatmap = (days) => {
            const wrap = document.getElementById('gh-heatmap');
            if (!wrap || !days.length) return;
            const today = new Date().toISOString().slice(0, 10);
            const list = days.filter((d) => d.date <= today);
            const cell = 11, gap = 3, step = cell + gap, top = 16, left = 26;
            const firstDow = new Date(list[0].date + 'T00:00:00Z').getUTCDay();
            const weeks = Math.ceil((list.length + firstDow) / 7);
            const width = left + weeks * step;
            const height = top + 7 * step;
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            let svg = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="GitHub contributions in the last year">`;
            ['Mon', 'Wed', 'Fri'].forEach((label, i) => {
                svg += `<text class="gh-hm-label" x="0" y="${top + (i * 2 + 1) * step + cell - 2}">${label}</text>`;
            });
            let lastMonth = -1;
            let lastLabelWeek = -99;
            list.forEach((d, i) => {
                const idx = i + firstDow;
                const w = Math.floor(idx / 7), dow = idx % 7;
                const date = new Date(d.date + 'T00:00:00Z');
                if (dow === 0 && date.getUTCMonth() !== lastMonth) {
                    lastMonth = date.getUTCMonth();
                    // Skip a label that would collide with the previous one
                    if (w - lastLabelWeek >= 3 && w < weeks - 1) {
                        lastLabelWeek = w;
                        svg += `<text class="gh-hm-label" x="${left + w * step}" y="10">${months[lastMonth]}</text>`;
                    }
                }
                const level = Math.max(0, Math.min(4, d.level || 0));
                svg += `<rect class="gh-hm-cell lvl-${level}" x="${left + w * step}" y="${top + dow * step}" width="${cell}" height="${cell}" rx="2"><title>${d.count} contribution${d.count === 1 ? '' : 's'} on ${d.date}</title></rect>`;
            });
            svg += '</svg>';
            wrap.innerHTML = svg;
        };

        const initLeetCodeTracking = async () => {
            const lcProfileLink = document.getElementById('lc-profile-link');
            if (lcProfileLink) lcProfileLink.href = `https://leetcode.com/u/${leetcodeUser}/`;
            const base = `https://leetcode-api-pied.vercel.app/user/${encodeURIComponent(leetcodeUser)}`;

            const [userRes, contestRes] = await Promise.allSettled([
                fetchJSON(base),
                fetchJSON(`${base}/contests`)
            ]);
            const user = userRes.status === 'fulfilled' ? userRes.value : null;
            const contest = contestRes.status === 'fulfilled' ? contestRes.value : null;

            if (!user && !contest) {
                updateText('leetcode-status', 'Could not reach LeetCode right now; showing saved numbers.');
                const list = document.getElementById('lc-recent');
                if (list) list.innerHTML = '<li class="gh-repo-item"><span class="gh-repo-name">Open the profile for contest history</span><span class="gh-repo-count">—</span></li>';
                return;
            }

            // Profile + solved counts
            if (user) {
                const profile = user.profile || {};
                const avatar = document.getElementById('lc-avatar');
                if (avatar && profile.userAvatar) avatar.src = profile.userAvatar;
                if (profile.ranking != null) updateText('lc-global-rank', `Problem-solving rank #${formatNumber(profile.ranking)}`);

                const ac = (user.submitStats && user.submitStats.acSubmissionNum) || [];
                const all = (user.submitStats && user.submitStats.totalSubmissionNum) || [];
                const pick = (arr, diff) => (arr.find((x) => x.difficulty === diff) || {});
                const solved = asNumber(pick(ac, 'All').count);
                updateText('lc-solved', formatNumber(solved));

                ['Easy', 'Medium', 'Hard'].forEach((diff) => {
                    const key = diff.toLowerCase();
                    const n = asNumber(pick(ac, diff).count);
                    updateText(`lc-${key}-label`, formatNumber(n));
                    updateWidth(`lc-${key}-bar`, solved > 0 ? (n / solved) * 100 : 0);
                    updateText(`lc-${key}-pct`, solved > 0 ? `${Math.round((n / solved) * 100)}%` : '--');
                });

                const acSubs = asNumber(pick(ac, 'All').submissions);
                const totalSubs = asNumber(pick(all, 'All').submissions);
                if (totalSubs > 0) updateText('lc-acceptance', `${((acSubs / totalSubs) * 100).toFixed(1)}% acceptance`);

                if (user.contestBadge && user.contestBadge.name) updateText('lc-badge', user.contestBadge.name);
            }

            // Contest rating + history
            if (contest && contest.userContestRanking) {
                const r = contest.userContestRanking;
                updateText('lc-rating', r.rating != null ? Math.round(r.rating).toLocaleString() : '--');
                updateText('lc-contests', formatNumber(r.attendedContestsCount));
                if (r.topPercentage != null) {
                    updateText('lc-top', `Top ${r.topPercentage}%`);
                }
                if (r.badge && r.badge.name) updateText('lc-badge', r.badge.name);
                if (r.globalRanking != null) {
                    updateText('lc-contest-rank', `Contest rank #${formatNumber(r.globalRanking)} of ${formatNumber(r.totalParticipants)}`);
                }

                const hist = (contest.userContestRankingHistory || []).filter((h) => h.attended);
                drawLeetCodeChart(hist);

                const list = document.getElementById('lc-recent');
                if (list) {
                    list.innerHTML = '';
                    hist.slice(-4).reverse().forEach((h, i, arr) => {
                        const li = document.createElement('li');
                        li.className = 'gh-repo-item';
                        const name = document.createElement('span');
                        name.className = 'gh-repo-name';
                        name.textContent = h.contest.title;
                        name.title = `${h.contest.title} · rank ${formatNumber(h.ranking)} · ${h.problemsSolved}/${h.totalProblems} solved`;
                        const val = document.createElement('span');
                        val.className = 'gh-repo-count';
                        val.textContent = `#${formatNumber(h.ranking)} · ${h.problemsSolved}/${h.totalProblems}`;
                        li.append(name, val);
                        list.appendChild(li);
                    });
                }
            }

            updateText('leetcode-status', `Live data for @${leetcodeUser}`);
        };

        const drawLeetCodeChart = (hist) => {
            const svg = document.getElementById('lc-chart');
            if (!svg || hist.length < 2) return;
            const W = 600, H = 160, pad = 8;
            const ratings = hist.map((h) => h.rating);
            const lo = Math.floor((Math.min(...ratings) - 100) / 100) * 100;
            const hi = Math.ceil((Math.max(...ratings) + 100) / 100) * 100;
            const y = (v) => H - pad - ((v - lo) / (hi - lo)) * (H - 2 * pad);
            const x = (i) => pad + (i / (hist.length - 1)) * (W - 2 * pad);
            let out = '';
            // LeetCode badge thresholds: Knight (~1850), Guardian (~2200)
            [[1850, 'Knight'], [2200, 'Guardian']].forEach(([v, label]) => {
                if (v <= lo || v >= hi) return;
                out += `<line x1="0" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="lc-threshold" vector-effect="non-scaling-stroke"/>`;
                out += `<text x="${W - 4}" y="${y(v) - 4}" text-anchor="end" class="lc-threshold-label">${label}</text>`;
            });
            const pts = hist.map((h, i) => `${x(i).toFixed(1)},${y(h.rating).toFixed(1)}`).join(' ');
            out += `<polygon points="${x(0)},${H} ${pts} ${x(hist.length - 1)},${H}" class="lc-area"/>`;
            out += `<polyline points="${pts}" fill="none" stroke="#ffa116" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`;
            hist.forEach((h, i) => {
                out += `<circle cx="${x(i)}" cy="${y(h.rating)}" r="3" fill="#ffa116"><title>${h.contest.title}: ${Math.round(h.rating)}</title></circle>`;
            });
            svg.innerHTML = out;
        };

        initGitHubTracking();
        initLeetCodeTracking();
    }

    initVisitorTracking();

});
