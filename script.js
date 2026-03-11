// ========================================================
// Smart Urban Travel Optimization — Script
// ========================================================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons
    lucide.createIcons();

    // ===== MOCK DATA =====
    const FUEL_PRICE = 38; // THB per liter
    const MOCK_DISTANCE = 22; // km
    const CAR_TIME = 30;   // minutes
    const BUS_TIME = 55;
    const TRAIN_TIME = 45;
    const BUS_COST = 25;
    const TRAIN_COST = 60;

    const carData = {
        toyota: { name: 'Toyota', efficiency: 17 },
        honda:  { name: 'Honda',  efficiency: 18 },
        nissan: { name: 'Nissan', efficiency: 16 },
    };

    // ===== STATE =====
    let calculatedData = null;
    let costChart = null;
    let timeChart = null;

    // ===== DOM REFS =====
    const carBrandSelect = document.getElementById('carBrand');
    const fuelEffInput = document.getElementById('fuelEfficiency');
    const originInput = document.getElementById('origin');
    const destInput = document.getElementById('destination');
    const travelForm = document.getElementById('travelForm');
    const resultsArea = document.getElementById('resultsArea');

    // ===== AUTO-FILL FUEL EFFICIENCY =====
    carBrandSelect.addEventListener('change', (e) => {
        const brand = e.target.value;
        if (carData[brand]) {
            fuelEffInput.value = carData[brand].efficiency;
            fuelEffInput.classList.add('ring-2', 'ring-emerald-500/30');
            setTimeout(() => fuelEffInput.classList.remove('ring-2', 'ring-emerald-500/30'), 1000);
        }
    });

    // ===== FORM SUBMIT =====
    travelForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const fuelEff = parseFloat(fuelEffInput.value);
        const origin = originInput.value.trim();
        const dest = destInput.value.trim();

        if (!fuelEff || fuelEff <= 0) {
            shakeElement(fuelEffInput);
            return;
        }
        if (!origin) {
            shakeElement(originInput);
            return;
        }
        if (!dest) {
            shakeElement(destInput);
            return;
        }

        // Calculate
        const distance = MOCK_DISTANCE;
        const carCost = Math.round((distance / fuelEff) * FUEL_PRICE);
        const fuelUsed = parseFloat((distance / fuelEff).toFixed(2));

        calculatedData = {
            distance,
            fuelEff,
            carCost,
            fuelUsed,
            busCost: BUS_COST,
            trainCost: TRAIN_COST,
            carTime: CAR_TIME,
            busTime: BUS_TIME,
            trainTime: TRAIN_TIME,
            origin,
            dest,
        };

        updateResults(calculatedData);
        resultsArea.classList.remove('hidden');

        // Scroll to map
        setTimeout(() => {
            document.getElementById('mobility-map').scrollIntoView({ behavior: 'smooth' });
        }, 200);
    });

    // ===== UPDATE ALL RESULTS =====
    function updateResults(data) {
        // Map labels
        document.getElementById('mapOrigin').textContent = data.origin;
        document.getElementById('mapDest').textContent = data.dest;
        document.getElementById('mapDistance').textContent = `${data.distance} กิโลเมตร`;
        document.getElementById('mapTime').textContent = `${data.carTime} นาที`;

        // Transport cards
        document.getElementById('costCar').textContent = `${data.carCost} บาท`;
        document.getElementById('timeCar').textContent = `${data.carTime} นาที`;
        document.getElementById('costBus').textContent = `${data.busCost} บาท`;
        document.getElementById('timeBus').textContent = `${data.busTime} นาที`;
        document.getElementById('costTrain').textContent = `${data.trainCost} บาท`;
        document.getElementById('timeTrain').textContent = `${data.trainTime} นาที`;

        // Tags - cheapest & fastest
        const costs = [
            { id: 'Car', cost: data.carCost, time: data.carTime },
            { id: 'Bus', cost: data.busCost, time: data.busTime },
            { id: 'Train', cost: data.trainCost, time: data.trainTime },
        ];

        const cheapest = costs.reduce((a, b) => a.cost < b.cost ? a : b);
        const fastest = costs.reduce((a, b) => a.time < b.time ? a : b);

        // Reset all cards
        document.querySelectorAll('.transport-card').forEach(c => {
            c.classList.remove('cheapest', 'fastest');
        });
        ['Car', 'Bus', 'Train'].forEach(id => {
            document.getElementById(`tag${id}`).innerHTML = '';
            document.getElementById(`tag${id}`).className = 'hidden';
        });

        // Set cheapest
        document.getElementById(`card${cheapest.id}`).classList.add('cheapest');
        const cheapTag = document.getElementById(`tag${cheapest.id}`);
        cheapTag.className = 'tag-badge tag-cheapest';
        cheapTag.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg> ถูกที่สุด';

        // Set fastest
        document.getElementById(`card${fastest.id}`).classList.add('fastest');
        const fastTag = document.getElementById(`tag${fastest.id}`);
        if (fastest.id === cheapest.id) {
            fastTag.className = 'tag-badge tag-fastest ml-2';
            cheapTag.insertAdjacentElement('afterend', fastTag);
            fastTag.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg> เร็วที่สุด';
        } else {
            fastTag.className = 'tag-badge tag-fastest';
            fastTag.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg> เร็วที่สุด';
        }

        // Cost calculation section
        document.getElementById('formulaDist').textContent = data.distance;
        document.getElementById('formulaEff').textContent = data.fuelEff;
        document.getElementById('calcDist').textContent = `${data.distance} กม.`;
        document.getElementById('calcEff').textContent = `${data.fuelEff} km/l`;
        document.getElementById('costResult').textContent = data.carCost;

        // Economy dashboard
        const savingPerTrip = Math.max(0, data.carCost - data.busCost);
        const savingPerMonth = savingPerTrip * 20; // 20 working days
        const timeDiff = data.busTime - data.carTime;

        document.getElementById('savingPerTrip').innerHTML = `${savingPerTrip} <span class="text-lg text-slate-400">บาทต่อเที่ยว</span>`;
        document.getElementById('savingPerMonth').innerHTML = `${savingPerMonth} <span class="text-lg text-slate-400">บาทต่อเดือน</span>`;
        document.getElementById('timeTradeoff').innerHTML = `${timeDiff} <span class="text-lg text-slate-400">นาที</span>`;

        // Energy impact
        const fuelSaved = data.fuelUsed;
        const carbonReduced = parseFloat((data.fuelUsed * 2.31).toFixed(1)); // ~2.31 kg CO2 per liter

        document.getElementById('fuelSaved').innerHTML = `${fuelSaved} <span class="text-xl text-slate-400">ลิตร</span>`;
        document.getElementById('carbonReduced').innerHTML = `${carbonReduced} <span class="text-xl text-slate-400">kg CO₂</span>`;

        // Charts
        renderCharts(data);

        // Recommendations
        const cheapestName = { Car: 'รถยนต์', Bus: 'รถเมล์', Train: 'รถไฟฟ้า' }[cheapest.id];
        const fastestName = { Car: 'รถยนต์', Bus: 'รถเมล์', Train: 'รถไฟฟ้า' }[fastest.id];

        document.getElementById('recCheap').textContent = `แนะนำให้ใช้${cheapestName}`;
        document.getElementById('recFast').textContent = `แนะนำให้ใช้${fastestName}`;
    }

    // ===== CHARTS =====
    function renderCharts(data) {
        const chartColors = {
            blue: 'rgba(59, 130, 246, 0.8)',
            amber: 'rgba(245, 158, 11, 0.8)',
            emerald: 'rgba(34, 197, 94, 0.8)',
            blueBg: 'rgba(59, 130, 246, 0.15)',
            amberBg: 'rgba(245, 158, 11, 0.15)',
            emeraldBg: 'rgba(34, 197, 94, 0.15)',
        };

        const chartDefaults = {
            color: 'rgba(255, 255, 255, 0.5)',
            borderColor: 'rgba(255, 255, 255, 0.05)',
            font: { family: "'Noto Sans Thai', 'Inter', sans-serif" },
        };

        Chart.defaults.color = chartDefaults.color;
        Chart.defaults.font.family = chartDefaults.font.family;

        // Destroy existing
        if (costChart) costChart.destroy();
        if (timeChart) timeChart.destroy();

        // Cost Chart
        const costCtx = document.getElementById('costChart').getContext('2d');
        costChart = new Chart(costCtx, {
            type: 'bar',
            data: {
                labels: ['รถยนต์', 'รถเมล์', 'รถไฟฟ้า'],
                datasets: [{
                    label: 'ค่าใช้จ่าย (บาท)',
                    data: [data.carCost, data.busCost, data.trainCost],
                    backgroundColor: [chartColors.blue, chartColors.amber, chartColors.emerald],
                    borderColor: [chartColors.blue, chartColors.amber, chartColors.emerald],
                    borderWidth: 1,
                    borderRadius: 8,
                    barPercentage: 0.5,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(15, 16, 25, 0.9)',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 12,
                        titleFont: { size: 14, weight: '600' },
                        bodyFont: { size: 13 },
                        callbacks: {
                            label: ctx => `${ctx.parsed.y} บาท`
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: chartDefaults.borderColor },
                        ticks: { callback: v => `${v} ฿` }
                    },
                    x: {
                        grid: { display: false }
                    }
                },
                animation: {
                    duration: 1200,
                    easing: 'easeOutQuart'
                }
            }
        });

        // Time Chart
        const timeCtx = document.getElementById('timeChart').getContext('2d');
        timeChart = new Chart(timeCtx, {
            type: 'bar',
            data: {
                labels: ['รถยนต์', 'รถเมล์', 'รถไฟฟ้า'],
                datasets: [{
                    label: 'เวลา (นาที)',
                    data: [data.carTime, data.busTime, data.trainTime],
                    backgroundColor: [
                        'rgba(99, 102, 241, 0.8)',
                        'rgba(236, 72, 153, 0.8)',
                        'rgba(20, 184, 166, 0.8)',
                    ],
                    borderColor: [
                        'rgba(99, 102, 241, 1)',
                        'rgba(236, 72, 153, 1)',
                        'rgba(20, 184, 166, 1)',
                    ],
                    borderWidth: 1,
                    borderRadius: 8,
                    barPercentage: 0.5,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(15, 16, 25, 0.9)',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 12,
                        titleFont: { size: 14, weight: '600' },
                        bodyFont: { size: 13 },
                        callbacks: {
                            label: ctx => `${ctx.parsed.y} นาที`
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: chartDefaults.borderColor },
                        ticks: { callback: v => `${v} นาที` }
                    },
                    x: {
                        grid: { display: false }
                    }
                },
                animation: {
                    duration: 1200,
                    easing: 'easeOutQuart',
                    delay: 300,
                }
            }
        });
    }

    // ===== AI TRAVEL ADVISOR =====
    const chatMessages = document.getElementById('chatMessages');
    const chatInput = document.getElementById('chatInput');
    const chatSend = document.getElementById('chatSend');

    // Quick reply buttons
    document.querySelectorAll('.quick-reply').forEach(btn => {
        btn.addEventListener('click', () => {
            const question = btn.dataset.question;
            chatInput.value = question;
            handleChat();
        });
    });

    chatSend.addEventListener('click', handleChat);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleChat();
    });

    function handleChat() {
        const question = chatInput.value.trim();
        if (!question) return;

        // Add user message
        appendMessage('user', question);
        chatInput.value = '';

        // Show typing
        const typingEl = showTyping();

        // Generate response after delay
        setTimeout(() => {
            typingEl.remove();
            const response = generateAIResponse(question);
            appendMessage('ai', response);
        }, 800 + Math.random() * 600);
    }

    function appendMessage(type, text) {
        const wrapper = document.createElement('div');
        wrapper.className = 'chat-message flex gap-3';

        if (type === 'user') {
            wrapper.classList.add('justify-end');
            wrapper.innerHTML = `
                <div class="bg-blue-600/20 border border-blue-500/20 rounded-2xl rounded-tr-sm px-5 py-3 max-w-[80%]">
                    <p class="text-sm text-blue-100">${escapeHtml(text)}</p>
                </div>
                <div class="flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </div>
            `;
        } else {
            wrapper.innerHTML = `
                <div class="flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>
                </div>
                <div class="bg-white/5 rounded-2xl rounded-tl-sm px-5 py-3 max-w-[80%]">
                    <p class="text-sm text-slate-300">${text}</p>
                </div>
            `;
        }

        chatMessages.appendChild(wrapper);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function showTyping() {
        const wrapper = document.createElement('div');
        wrapper.className = 'chat-message flex gap-3';
        wrapper.id = 'typingIndicator';
        wrapper.innerHTML = `
            <div class="flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>
            </div>
            <div class="bg-white/5 rounded-2xl rounded-tl-sm px-5 py-3">
                <div class="typing-indicator">
                    <span></span><span></span><span></span>
                </div>
            </div>
        `;
        chatMessages.appendChild(wrapper);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return wrapper;
    }

    function generateAIResponse(question) {
        const q = question.toLowerCase();

        if (!calculatedData) {
            return 'กรุณากรอกข้อมูลและคำนวณการเดินทางก่อนนะครับ จากนั้นผมจะช่วยวิเคราะห์ให้ได้เลยครับ';
        }

        const d = calculatedData;

        // Cheapest
        if (q.includes('ประหยัด') || q.includes('ถูก') || q.includes('คุ้ม')) {
            const options = [
                { name: 'รถยนต์', cost: d.carCost },
                { name: 'รถเมล์', cost: d.busCost },
                { name: 'รถไฟฟ้า', cost: d.trainCost },
            ];
            const cheapest = options.reduce((a, b) => a.cost < b.cost ? a : b);
            return `${cheapest.name}เป็นตัวเลือกที่ประหยัดที่สุดครับ ค่าใช้จ่ายเพียง ${cheapest.cost} บาท เทียบกับรถยนต์ที่ ${d.carCost} บาท คุณประหยัดได้ ${d.carCost - cheapest.cost} บาทต่อเที่ยวเลยครับ`;
        }

        // Fastest
        if (q.includes('เร็ว') || q.includes('ไว')) {
            return `รถยนต์เป็นตัวเลือกที่เร็วที่สุดครับ ใช้เวลาเพียง ${d.carTime} นาที เทียบกับรถไฟฟ้า ${d.trainTime} นาที และรถเมล์ ${d.busTime} นาทีครับ`;
        }

        // Fuel efficiency question
        if (q.includes('km/l') || q.includes('กินน้ำมัน') || q.includes('สิ้นเปลือง')) {
            const match = q.match(/(\d+)\s*km\/l/);
            if (match) {
                const eff = parseFloat(match[1]);
                const cost = Math.round((d.distance / eff) * FUEL_PRICE);
                return `ถ้ารถคุณกินน้ำมัน ${eff} km/l ระยะทาง ${d.distance} กม. จะต้องจ่ายประมาณ ${cost} บาทครับ (ราคาน้ำมัน ${FUEL_PRICE} บาท/ลิตร)`;
            }
            return `อัตราสิ้นเปลืองปัจจุบัน ${d.fuelEff} km/l ค่าใช้จ่ายรถยนต์ประมาณ ${d.carCost} บาทครับ ลองบอกอัตราสิ้นเปลืองใหม่มาได้เลยครับ เช่น "ถ้ารถกินน้ำมัน 15 km/l"`;
        }

        // Car vs public transport
        if (q.includes('ส่วนตัว') || q.includes('สาธารณะ') || q.includes('เทียบ')) {
            const saving = d.carCost - d.busCost;
            if (saving > 0) {
                return `ถ้าต้องการประหยัดเงิน แนะนำขนส่งสาธารณะครับ รถเมล์ ${d.busCost} บาท ประหยัดกว่ารถยนต์ ${saving} บาท/เที่ยว แต่ถ้าเน้นความสะดวกและเวลา รถยนต์เร็วกว่า ${d.busTime - d.carTime} นาทีครับ`;
            }
            return `ในกรณีนี้ รถยนต์มีค่าใช้จ่ายใกล้เคียงกับขนส่งสาธารณะ แต่เร็วกว่ามาก แนะนำรถยนต์ครับ`;
        }

        // Cost related
        if (q.includes('ค่าใช้จ่าย') || q.includes('ราคา') || q.includes('จ่าย') || q.includes('บาท')) {
            return `ค่าเดินทางโดยรถยนต์ประมาณ ${d.carCost} บาท, รถเมล์ ${d.busCost} บาท, รถไฟฟ้า ${d.trainCost} บาทครับ`;
        }

        // Distance
        if (q.includes('ระยะทาง') || q.includes('ไกล') || q.includes('กิโล')) {
            return `ระยะทางจาก ${d.origin} ไป ${d.dest} ประมาณ ${d.distance} กิโลเมตรครับ`;
        }

        // Time
        if (q.includes('เวลา') || q.includes('นาน') || q.includes('นาที')) {
            return `เวลาเดินทาง: รถยนต์ ${d.carTime} นาที, รถไฟฟ้า ${d.trainTime} นาที, รถเมล์ ${d.busTime} นาทีครับ`;
        }

        // Environment
        if (q.includes('สิ่งแวดล้อม') || q.includes('co2') || q.includes('คาร์บอน') || q.includes('พลังงาน') || q.includes('เขียว')) {
            const carbon = (d.fuelUsed * 2.31).toFixed(1);
            return `การเปลี่ยนไปใช้ขนส่งสาธารณะช่วยลด CO₂ ได้ประมาณ ${carbon} kg ต่อเที่ยว และประหยัดน้ำมัน ${d.fuelUsed} ลิตรครับ ดีต่อโลกและกระเป๋าเงินครับ`;
        }

        // Default
        return `จากข้อมูลของคุณ: เส้นทาง ${d.origin} → ${d.dest} (${d.distance} กม.) รถยนต์ ${d.carCost} บาท/${d.carTime} นาที, รถเมล์ ${d.busCost} บาท/${d.busTime} นาที, รถไฟฟ้า ${d.trainCost} บาท/${d.trainTime} นาที ถามเพิ่มเติมได้เลยครับ`;
    }

    // ===== INTERSECTION OBSERVER FOR SECTION HEADERS =====
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.2 });

    document.querySelectorAll('.section-header').forEach(el => {
        observer.observe(el);
    });

    // ===== UTILITIES =====
    function shakeElement(el) {
        el.classList.add('ring-2', 'ring-red-500/50');
        el.style.animation = 'shake 0.5s ease-out';
        setTimeout(() => {
            el.classList.remove('ring-2', 'ring-red-500/50');
            el.style.animation = '';
        }, 600);
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // Add shake keyframe dynamically
    const shakeStyle = document.createElement('style');
    shakeStyle.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            20% { transform: translateX(-6px); }
            40% { transform: translateX(6px); }
            60% { transform: translateX(-4px); }
            80% { transform: translateX(4px); }
        }
    `;
    document.head.appendChild(shakeStyle);
});
