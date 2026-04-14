const Physics = {
    toRadians(degrees) {
        return degrees * (Math.PI / 180);
    },

    calculateRange(v0, angleDegrees, g) {
        const theta = this.toRadians(angleDegrees);
        return (Math.pow(v0, 2) * Math.sin(2 * theta)) / g;
    },

    calculateMaxHeight(v0, angleDegrees, g) {
        const theta = this.toRadians(angleDegrees);
        return (Math.pow(v0, 2) * Math.pow(Math.sin(theta), 2)) / (2 * g);
    },

    calculateFlightTime(v0, angleDegrees, g) {
        const theta = this.toRadians(angleDegrees);
        return (2 * v0 * Math.sin(theta)) / g;
    },

    calculateImpactVelocity(v0) {
        return v0;
    },
    
    getPositionAtTime(v0, angleDegrees, g, t) {
        const theta = this.toRadians(angleDegrees);
        const x = v0 * Math.cos(theta) * t;
        const y = (v0 * Math.sin(theta) * t) - (0.5 * g * Math.pow(t, 2));
        return { x, y: Math.max(0, y) };
    }
};
