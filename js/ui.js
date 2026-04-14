document.addEventListener('DOMContentLoaded', () => {
    // 1. Check Session
    const studentName = SessionManager.getStudentName();
    if (!studentName) {
        window.location.href = 'index.html';
        return;
    }

    // 2. Setup UI
    document.getElementById('student-display').textContent = studentName;
    document.getElementById('sim-title').textContent = t('sim_title');
    document.getElementById('logout-btn').textContent = t('logout');
    document.getElementById('controls-title').textContent = t('controls_title');
    document.getElementById('lbl-angle').textContent = t('angle_label');
    document.getElementById('lbl-velocity').textContent = t('velocity_label');
    document.getElementById('lbl-gravity').textContent = t('gravity_label');
    document.getElementById('lbl-g-moon').textContent = t('g_moon');
    document.getElementById('lbl-g-mars').textContent = t('g_mars');
    document.getElementById('lbl-g-earth').textContent = t('g_earth');
    document.getElementById('lbl-g-jupiter').textContent = t('g_jupiter');
    document.getElementById('lbl-hypothesis').textContent = t('hypothesis_label');
    document.getElementById('launch-btn').textContent = t('launch_btn');
    document.getElementById('results-title').textContent = t('results_title');
    document.getElementById('res-range').textContent = t('res_range');
    document.getElementById('res-height').textContent = t('res_height');
    document.getElementById('res-time').textContent = t('res_time');
    document.getElementById('res-vimpact').textContent = t('res_vimpact');
    document.getElementById('history-title').textContent = t('history_title');

    // 3. Elements
    const sAngle = document.getElementById('angle-slider');
    const iAngle = document.getElementById('angle-input');
    const sVel = document.getElementById('velocity-slider');
    const iVel = document.getElementById('velocity-input');
    const rGrav = document.querySelectorAll('input[name="gravity"]');
    const hypInput = document.getElementById('hypothesis-input');
    const btnLaunch = document.getElementById('launch-btn');
    const btnExport = document.getElementById('export-btn');
    const btnLogout = document.getElementById('logout-btn');
    const hypResult = document.getElementById('hypothesis-result');

    // Result elements
    const vRange = document.getElementById('val-range');
    const vHeight = document.getElementById('val-height');
    const vTime = document.getElementById('val-time');
    const vImpact = document.getElementById('val-vimpact');
    const historyList = document.getElementById('history-list');

    const btnFreeMode = document.getElementById('btn-free-mode');
    const btnChallengeMode = document.getElementById('btn-challenge-mode');
    const challengeInfo = document.getElementById('challenge-info');
    const txtTargetDist = document.getElementById('target-distance');
    const btnNewTarget = document.getElementById('btn-new-target');
    const challengeInstructions = document.getElementById('challenge-instructions');

    let isChallengeMode = false;
    let currentTargetDist = null;

    // Hide instructions by default
    if (challengeInstructions) challengeInstructions.style.display = 'none';

    function generateNewTarget() {
        // Random distance between 50 and 800 meters
        currentTargetDist = Math.floor(Math.random() * 550) + 50;
        txtTargetDist.textContent = currentTargetDist.toFixed(2);
        updateStaticRender();
    }

    btnFreeMode.addEventListener('click', () => {
        isChallengeMode = false;
        btnFreeMode.className = 'btn primary-btn';
        btnChallengeMode.className = 'btn secondary-btn';
        btnChallengeMode.style.background = 'var(--surface-light)';
        btnFreeMode.style.background = '';
        challengeInfo.classList.add('hidden');
        if (challengeInstructions) challengeInstructions.style.display = 'none';
        currentTargetDist = null;
        updateStaticRender();
    });

    btnChallengeMode.addEventListener('click', () => {
        isChallengeMode = true;
        btnChallengeMode.className = 'btn primary-btn';
        btnFreeMode.className = 'btn secondary-btn';
        btnFreeMode.style.background = 'var(--surface-light)';
        btnChallengeMode.style.background = '';
        challengeInfo.classList.remove('hidden');
        if (challengeInstructions) challengeInstructions.style.display = 'block';
        if (!currentTargetDist) generateNewTarget();
        updateStaticRender();
    });

    btnNewTarget.addEventListener('click', generateNewTarget);

    const renderer = new Renderer('sim-canvas');

    // Sync sliders and inputs
    const syncInput = (slider, input) => {
        slider.addEventListener('input', () => {
            input.value = slider.value;
            updateStaticRender();
        });
        input.addEventListener('input', () => {
            slider.value = input.value;
            updateStaticRender();
        });
    };

    syncInput(sAngle, iAngle);
    syncInput(sVel, iVel);

    rGrav.forEach(r => r.addEventListener('change', updateStaticRender));

    function getSimState() {
        return {
            angle: parseFloat(iAngle.value),
            velocity: parseFloat(iVel.value),
            gravity: parseFloat(document.querySelector('input[name="gravity"]:checked').value),
            hypothesis: hypInput.value ? parseFloat(hypInput.value) : null
        };
    }

    function updateStaticRender() {
        const state = getSimState();
        const v0 = state.velocity;
        const g = state.gravity;
        const angle = state.angle;

        const xMax = Physics.calculateRange(v0, angle, g);
        const yMax = Physics.calculateMaxHeight(v0, angle, g);
        const tMax = Physics.calculateFlightTime(v0, angle, g);

        renderer.renderStatic(v0, angle, g, xMax, yMax, tMax, currentTargetDist);
    }

    function refreshHistoryUI() {
        const history = SessionManager.getRecentLaunches(5);
        historyList.innerHTML = '';
        if (history.length === 0) {
            historyList.innerHTML = `<li><span style="color:var(--text-secondary)">${t('history_none')}</span></li>`;
            return;
        }

        history.forEach((launch, i) => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>Lanzamiento ${i + 1}</span>
                <span style="color:var(--accent-color)">${launch.range.toFixed(2)} m</span>
            `;
            historyList.appendChild(li);
        });
    }

    function launch() {
        btnLaunch.disabled = true;
        hypResult.classList.add('hidden');

        const state = getSimState();
        const v0 = state.velocity;
        const g = state.gravity;
        const angle = state.angle;

        const r = Physics.calculateRange(v0, angle, g);
        const hm = Physics.calculateMaxHeight(v0, angle, g);
        const tf = Physics.calculateFlightTime(v0, angle, g);
        const vf = Physics.calculateImpactVelocity(v0);

        // Animate
        renderer.animateLaunch(v0, angle, g, r, hm, tf, currentTargetDist, () => {
            btnLaunch.disabled = false;

            // Show stats dynamically
            vRange.textContent = r.toFixed(2);
            vHeight.textContent = hm.toFixed(2);
            vTime.textContent = tf.toFixed(2);
            vImpact.textContent = vf.toFixed(2);

            // Hypothesis / Game logic
            if (isChallengeMode && currentTargetDist !== null) {
                const diff = Math.abs(currentTargetDist - r);
                const isSuccess = diff <= 10; // 10 meters tolerance for the target since you might not get it perfect due to slider steps

                hypResult.className = `hypothesis-feedback ${isSuccess ? 'success' : 'error'}`;
                hypResult.innerHTML = isSuccess
                    ? `¡Misión Cumplida! Acertaste a la torre con ${r.toFixed(2)}m.`
                    : `¡Fallaste! Alcanzaste ${r.toFixed(2)}m (Faltaron/Sobraron ${diff.toFixed(2)}m).`;
                hypResult.classList.remove('hidden');
            } else if (state.hypothesis !== null) {
                const diff = Math.abs(state.hypothesis - r);
                const isSuccess = diff <= 5; // 5 meters tolerance

                hypResult.className = `hypothesis-feedback ${isSuccess ? 'success' : 'error'}`;
                const tKey = isSuccess ? 'hyp_success' : 'hyp_fail';

                hypResult.textContent = t(tKey, { hyp: state.hypothesis, real: r.toFixed(2) });
                hypResult.classList.remove('hidden');
            }

            // Save history
            SessionManager.saveLaunch({
                ...state,
                range: r,
                maxHeight: hm,
                flightTime: tf,
                impactVel: vf
            });
            refreshHistoryUI();
        });
    }

    btnLaunch.addEventListener('click', launch);
    btnExport.addEventListener('click', () => {
        Exporter.exportCSV(studentName, SessionManager.getHistory());
    });
    btnLogout.addEventListener('click', () => SessionManager.logout());

    // Initial setup
    updateStaticRender();
    refreshHistoryUI();
});
