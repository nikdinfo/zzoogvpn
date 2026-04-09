document.addEventListener("DOMContentLoaded", () => {
    
    // 1. Progress Bar
    const progressBar = document.querySelector('.reading-progress');
    window.addEventListener('scroll', () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        if(progressBar) progressBar.style.width = scrolled + '%';
    });

    // 2. Scroll Reveal
    const revealElements = document.querySelectorAll('.scroll-reveal');
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });
    
    revealElements.forEach(el => revealObserver.observe(el));

    // 3. Speed Ticker Fluctuations
    const connectionsEl = document.getElementById('ticker-connections');
    const trafficEl = document.getElementById('ticker-traffic');
    
    if(connectionsEl && trafficEl) {
        let baseConnections = 47283;
        let baseTraffic = 2.10;

        setInterval(() => {
            // Fluctuate connections by -50 to +50
            const diffC = Math.floor(Math.random() * 100) - 50;
            const newC = baseConnections + diffC;
            connectionsEl.innerText = newC.toLocaleString('ru-RU');
            
            // Fluctuate traffic by -0.05 to +0.05
            const diffT = (Math.random() * 0.1) - 0.05;
            const newT = (baseTraffic + diffT).toFixed(2);
            trafficEl.innerText = newT;
            
        }, 3000);
    }

    // 4. Counter animations
    const counters = document.querySelectorAll('.counter-number');
    const countObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = +entry.target.getAttribute('data-target');
                const duration = 2000;
                const increment = target / (duration / 30);
                let current = 0;
                
                const updateCounter = () => {
                    current += increment;
                    if (current < target) {
                        entry.target.innerText = Math.ceil(current).toLocaleString('ru-RU');
                        setTimeout(updateCounter, 30);
                    } else {
                        entry.target.innerText = target.toLocaleString('ru-RU');
                    }
                };
                updateCounter();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    counters.forEach(c => countObserver.observe(c));

    // 5. Calculator Logic
    const calcTabs = document.querySelectorAll('.calc-tab');
    const calcValBase = document.getElementById('calcValBase');
    const calcBarBase = document.getElementById('calcBarBase');
    const calcValDiscount = document.getElementById('calcValDiscount');
    const calcBarDiscount = document.getElementById('calcBarDiscount');
    const calcSavings = document.getElementById('calcSavings');

    const rates = {
        1: { base: 349, disc: 349 },
        3: { base: 1047, disc: 780 },
        6: { base: 2094, disc: 1350 },
        12: { base: 4188, disc: 2100 }
    };

    if(calcTabs.length) {
        calcTabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                calcTabs.forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                
                const months = parseInt(e.target.getAttribute('data-months'));
                const { base, disc } = rates[months];
                const savings = base - disc;
                
                calcValBase.innerText = base + ' ₽';
                calcValDiscount.innerText = disc + ' ₽';
                calcSavings.innerText = savings + ' ₽';
                
                // Animate bars
                const percent = (disc / base) * 100;
                calcBarDiscount.style.width = percent + '%';
            });
        });
    }

    // 6. Streaming Check
    const streamTabs = document.querySelectorAll('.stream-tab');
    const streamResults = document.querySelectorAll('.stream-result');

    if(streamTabs.length) {
        streamTabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                streamTabs.forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                
                const platform = e.target.getAttribute('data-platform');
                streamResults.forEach(res => {
                    res.classList.remove('active');
                    if(res.id === 'stream-' + platform) {
                        res.classList.add('active');
                    }
                });
            });
        });
    }

    // 7. ZoogScore Logic
    const quizOptions = document.querySelectorAll('.quiz-options input');
    const btnNextQuiz = document.getElementById('btnNextQuiz');
    const btnResultQuiz = document.getElementById('btnResultQuiz');
    const quizSteps = document.querySelectorAll('.quiz-step');
    const quizContainer = document.getElementById('quizContainer');
    const quizResult = document.getElementById('quizResult');
    
    let currentStep = 1;
    let quizScore = 0;

    if(quizOptions.length) {
        quizOptions.forEach(opt => {
            opt.addEventListener('change', () => {
                btnNextQuiz.disabled = false;
            });
        });

        btnNextQuiz.addEventListener('click', () => {
            // Calculate current step score
            const selected = document.querySelector(`.quiz-step[data-step="${currentStep}"] input:checked`);
            if(!selected) return;

            if(currentStep === 1) {
                if(selected.value === 'yes') quizScore += 25;
                else if(selected.value === 'sometimes') quizScore += 10;
            } else if (currentStep === 2) {
                if(selected.value === 'no') quizScore += 25;
            } else if (currentStep === 3) {
                if(selected.value === 'never') quizScore += 25;
                else if(selected.value === 'rarely') quizScore += 15;
            } else if (currentStep === 4) {
                quizScore += 25; // All answers mean need for VPN anyway
            }

            // Hide cur, show next
            document.querySelector(`.quiz-step[data-step="${currentStep}"]`).style.display = 'none';
            currentStep++;
            
            if(currentStep <= 4) {
                document.querySelector(`.quiz-step[data-step="${currentStep}"]`).style.display = 'block';
                btnNextQuiz.disabled = true;
                if(currentStep === 4) {
                    btnNextQuiz.classList.add('d-none');
                    btnResultQuiz.classList.remove('d-none');
                }
            }
        });

        btnResultQuiz.addEventListener('click', () => {
            const selected = document.querySelector(`.quiz-step[data-step="4"] input:checked`);
            if(!selected) return;

            quizContainer.style.display = 'none';
            quizResult.style.display = 'block';
            
            // Animate Score
            animateScoreResult(quizScore);
        });
    }

    function animateScoreResult(finalScore) {
        const scoreVal = document.getElementById('scoreValue');
        const scoreBar = document.getElementById('scoreBar');
        const scoreStatus = document.getElementById('scoreStatus');
        const scoreText = document.getElementById('scoreText');
        
        let c = 0;
        const int = setInterval(() => {
            c++;
            scoreVal.innerText = c;
            scoreBar.style.width = c + '%';
            
            if(c >= finalScore) {
                clearInterval(int);
                
                // 0-30 Red, 31-55 Orange, 56-75 Yellow, 76-100 Green
                if(finalScore <= 30) {
                    scoreBar.style.backgroundColor = 'var(--danger)';
                    scoreStatus.innerText = 'КРИТИЧЕСКИЙ УРОВЕНЬ 🔴';
                    scoreStatus.style.color = 'var(--danger)';
                    scoreText.innerText = 'Провайдер видит весь твой трафик. Публичный Wi-Fi — открытая дверь для атак. Без VPN ты в зоне риска.';
                } else if(finalScore <= 55) {
                    scoreBar.style.backgroundColor = 'var(--warning)';
                    scoreStatus.innerText = 'УЯЗВИМЫЙ УРОВЕНЬ 🟠';
                    scoreStatus.style.color = 'var(--warning)';
                    scoreText.innerText = 'Часть данных защищена, но ты всё ещё открыт для слежки при определённых условиях.';
                } else if(finalScore <= 75) {
                    scoreBar.style.backgroundColor = '#fbbf24'; // yellow
                    scoreStatus.innerText = 'УДОВЛЕТВОРИТЕЛЬНО 🟡';
                    scoreStatus.style.color = '#fbbf24';
                    scoreText.innerText = 'Неплохо, но есть зоны риска. Стриминг и обход сложных блокировок могут быть недоступны.';
                } else {
                    scoreBar.style.backgroundColor = 'var(--success)';
                    scoreStatus.innerText = 'ХОРОШАЯ ЗАЩИТА 🟢';
                    scoreStatus.style.color = 'var(--success)';
                    scoreText.innerText = 'Отличный уровень, но с Zoog VPN премиум он будет 100/100, плюс все заблокированные ресурсы.';
                }
            }
        }, 20);
    }

});
