const translations = {
    es: {
        welcome_title: "Physisim Lite",
        welcome_subtitle: "Simulador de Tiro Parabólico",
        name_label: "Nombre del Estudiante",
        name_placeholder: "Ej. Albert Einstein",
        start_button: "Iniciar Simulación",
        sim_title: "Physisim Lite",
        export_csv: "CSV",
        logout: "Salir",
        controls_title: "Controles",
        angle_label: "Ángulo (θ)",
        velocity_label: "Velocidad (v0)",
        gravity_label: "Gravedad (g)",
        g_moon: "Luna",
        g_mars: "Marte",
        g_earth: "Tierra",
        g_jupiter: "Júpiter",
        hypothesis_label: "Hipótesis de alcance",
        launch_btn: "LANZAR",
        results_title: "Resultados",
        res_range: "Alcance",
        res_height: "Altura Máxima",
        res_time: "Tiempo de Vuelo",
        res_vimpact: "Velocidad de Impacto",
        history_title: "Últimos Lanzamientos",
        history_none: "Aún no hay lanzamientos",
        hyp_success: "¡Excelente! Tu hipótesis de {hyp}m estuvo muy cerca del valor real ({real}m).",
        hyp_fail: "Tu hipótesis de {hyp}m está algo alejada del valor real ({real}m)."
    }
};

let currentLang = 'es';

function t(key, params = {}) {
    let text = translations[currentLang][key] || key;
    for (const [k, v] of Object.entries(params)) {
        text = text.replace(`{${k}}`, v);
    }
    return text;
}
