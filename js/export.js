const Exporter = {
    exportCSV(studentName, history) {
        if (!history || history.length === 0) {
            alert('No hay lanzamientos para exportar.');
            return;
        }

        const headers = ['Estudiante', 'Fecha', 'Ángulo (grados)', 'Velocidad (m/s)', 'Gravedad (m/s2)', 'Alcance (m)', 'Altura Max (m)', 'Tiempo (s)', 'V Impacto (m/s)', 'Hipotesis (m)'];
        
        const rows = history.map(launch => [
            studentName,
            new Date(launch.timestamp).toLocaleString(),
            launch.angle,
            launch.velocity,
            launch.gravity,
            launch.range.toFixed(2),
            launch.maxHeight.toFixed(2),
            launch.flightTime.toFixed(2),
            launch.impactVel.toFixed(2),
            launch.hypothesis || 'N/A'
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(e => e.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        
        const dateStr = new Date().toISOString().split('T')[0];
        const filename = `Lanzamientos_${studentName.replace(/[^a-z0-9]/gi, '_')}_${dateStr}.csv`;
        
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};
