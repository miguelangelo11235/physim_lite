const SessionManager = {
    setStudentName(name) {
        sessionStorage.setItem('physisim_student', name);
    },
    
    getStudentName() {
        return sessionStorage.getItem('physisim_student');
    },
    
    logout() {
        sessionStorage.removeItem('physisim_student');
        sessionStorage.removeItem('physisim_history');
        window.location.href = 'index.html';
    },

    saveLaunch(launchData) {
        let history = this.getHistory();
        
        if (!launchData.timestamp) {
            launchData.timestamp = new Date().toISOString();
        }
        
        history.unshift(launchData);
        sessionStorage.setItem('physisim_history', JSON.stringify(history));
    },
    
    getHistory() {
        const hist = sessionStorage.getItem('physisim_history');
        return hist ? JSON.parse(hist) : [];
    },
    
    getRecentLaunches(limit = 5) {
        return this.getHistory().slice(0, limit);
    }
};
