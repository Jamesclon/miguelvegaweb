// Gestión de consentimiento y aviso de cookies (AEPD / LSSI-CE / RGPD)
(() => {
    const STORAGE_KEY = "aavv_pinar_cookies_v1";

    function readPreferences() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (typeof parsed !== "object" || parsed === null) return null;
            return {
                necessary: true,
                thirdParty: Boolean(parsed.thirdParty),
                updatedAt: parsed.updatedAt || null
            };
        } catch (_) {
            return null;
        }
    }

    function savePreferences(thirdParty) {
        const prefs = {
            necessary: true,
            thirdParty: Boolean(thirdParty),
            updatedAt: new Date().toISOString()
        };
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
        } catch (_) {
            // Si el navegador bloquea localStorage, seguimos aplicando la sesión en memoria
        }
        syncThirdPartyState(prefs);
        window.dispatchEvent(new CustomEvent("aavv:cookies-updated", { detail: prefs }));
        return prefs;
    }

    function hasThirdPartyConsent() {
        const prefs = readPreferences();
        return Boolean(prefs && prefs.thirdParty);
    }

    // Desbloquea iframes externos marcados con data-cookie-src cuando hay consentimiento
    function syncThirdPartyState(prefs) {
        if (!prefs || !prefs.thirdParty) return;
        document.querySelectorAll("iframe[data-cookie-src]").forEach((iframe) => {
            if (!iframe.getAttribute("src")) {
                iframe.setAttribute("src", iframe.getAttribute("data-cookie-src"));
            }
        });
    }

    function injectCookieUI() {
        if (document.getElementById("cookie-banner")) return;

        const wrapper = document.createElement("div");
        wrapper.id = "aavv-cookie-layer";
        wrapper.innerHTML = `
            <aside class="cookie-banner" id="cookie-banner" role="dialog" aria-live="polite" aria-label="Aviso de cookies" hidden>
                <div class="cookie-banner-inner">
                    <div class="cookie-banner-copy">
                        <h2 class="cookie-banner-title">🍪 Uso de cookies en AAVV Pinar de Jalón</h2>
                        <p class="cookie-banner-text">
                            Utilizamos cookies técnicas necesarias para el funcionamiento básico de la web y cookies de terceros únicamente si decides reproducir contenidos multimedia externos (como vídeos de YouTube o mapas integrados). Puedes aceptar todas, rechazarlas o configurar tus preferencias.
                            <button type="button" class="cookie-policy-inline-link" data-open-cookie-policy>Política de Cookies</button>.
                        </p>
                    </div>
                    <div class="cookie-banner-actions">
                        <button type="button" class="cookie-btn cookie-btn-accept" id="cookie-accept-all">Aceptar todas</button>
                        <button type="button" class="cookie-btn cookie-btn-neutral" id="cookie-reject-all">Rechazar todas</button>
                        <button type="button" class="cookie-btn cookie-btn-neutral" id="cookie-open-settings">Configurar</button>
                    </div>
                </div>
            </aside>

            <div class="cookie-modal-backdrop" id="cookie-settings-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="cookie-settings-title">
                <div class="cookie-modal-card">
                    <div class="cookie-modal-header">
                        <div>
                            <span class="cookie-modal-eyebrow">Preferencias de privacidad</span>
                            <h2 class="cookie-modal-title" id="cookie-settings-title">Configuración de Cookies</h2>
                        </div>
                        <button type="button" class="cookie-modal-close" data-close-cookie-modal aria-label="Cerrar configuración">&times;</button>
                    </div>

                    <div class="cookie-modal-body">
                        <p class="cookie-modal-intro">
                            Desde este panel puedes consultar qué categorías de cookies utiliza esta web y activar o desactivar las no esenciales en cualquier momento.
                        </p>

                        <div class="cookie-category-item">
                            <div class="cookie-category-info">
                                <div class="cookie-category-head">
                                    <h3>Cookies Técnicas / Necesarias</h3>
                                    <span class="cookie-always-active">Siempre activas</span>
                                </div>
                                <p>Imprescindibles para la navegación básica, seguridad y guardar tu propia elección sobre el aviso de cookies.</p>
                            </div>
                            <label class="cookie-switch is-locked" aria-label="Cookies técnicas necesarias siempre activas">
                                <input type="checkbox" checked disabled>
                                <span class="cookie-slider"></span>
                            </label>
                        </div>

                        <div class="cookie-category-item">
                            <div class="cookie-category-info">
                                <div class="cookie-category-head">
                                    <h3>Cookies de Terceros / Multimedia</h3>
                                </div>
                                <p>Permiten cargar e interactuar con reproductores externos (YouTube) y mapas incrustados. Sin tu permiso permanecen bloqueadas.</p>
                            </div>
                            <label class="cookie-switch" for="cookie-toggle-third-party">
                                <input type="checkbox" id="cookie-toggle-third-party">
                                <span class="cookie-slider"></span>
                            </label>
                        </div>
                    </div>

                    <div class="cookie-modal-footer">
                        <button type="button" class="cookie-btn cookie-btn-neutral" id="cookie-save-prefs">Guardar preferencias</button>
                        <button type="button" class="cookie-btn cookie-btn-accept" id="cookie-modal-accept-all">Aceptar todas</button>
                    </div>
                </div>
            </div>

            <div class="cookie-modal-backdrop" id="cookie-policy-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="cookie-policy-title">
                <div class="cookie-modal-card cookie-policy-card">
                    <div class="cookie-modal-header">
                        <div>
                            <span class="cookie-modal-eyebrow">Información legal · LSSI-CE y RGPD</span>
                            <h2 class="cookie-modal-title" id="cookie-policy-title">Política de Cookies</h2>
                        </div>
                        <button type="button" class="cookie-modal-close" data-close-cookie-modal aria-label="Cerrar política de cookies">&times;</button>
                    </div>

                    <div class="cookie-modal-body cookie-policy-content">
                        <section>
                            <h3>1. Titular del sitio web</h3>
                            <p>
                                Este sitio web es titularidad de la <strong>Asociación Vecinal Pinar de Jalón</strong>, entidad sin ánimo de lucro con domicilio en Calle Kilimanjaro 4, 47008 Valladolid, y correo de contacto <a href="mailto:contacto@aavvpinardejalon.es">contacto@aavvpinardejalon.es</a>.
                            </p>
                        </section>

                        <section>
                            <h3>2. ¿Qué son las cookies y qué tecnologías usamos?</h3>
                            <p>
                                Las cookies y tecnologías equivalentes de almacenamiento local (como <code>localStorage</code>) son pequeños archivos que se guardan en tu navegador para recordar tus preferencias o permitir el funcionamiento de ciertos servicios externos.
                            </p>
                        </section>

                        <section>
                            <h3>3. Tipos de cookies utilizadas</h3>
                            <ul>
                                <li><strong>Cookies técnicas o necesarias (exentas de consentimiento):</strong> guardan en tu dispositivo la decisión que hayas tomado en este panel de privacidad para no volver a mostrarte el aviso en cada visita.</li>
                                <li><strong>Cookies de terceros / multimedia (requieren consentimiento previo):</strong> servicios externos como YouTube o mapas incrustados pueden instalar sus propias cookies para reproducir vídeos y medir la reproducción. Mientras no las aceptes, estos contenidos permanecerán bloqueados de forma preventiva.</li>
                            </ul>
                        </section>

                        <section>
                            <h3>4. Cómo cambiar o revocar tu consentimiento</h3>
                            <p>
                                Puedes modificar o retirar tu consentimiento en cualquier momento pulsando en <strong>«Configurar cookies»</strong> en el pie de página de cualquiera de las secciones de la web, o borrando los datos de navegación desde la configuración de tu navegador (Chrome, Firefox, Safari o Edge).
                            </p>
                        </section>
                    </div>

                    <div class="cookie-modal-footer">
                        <button type="button" class="cookie-btn cookie-btn-neutral" id="cookie-policy-open-settings">Configurar cookies</button>
                        <button type="button" class="cookie-btn cookie-btn-accept" data-close-cookie-modal>Entendido</button>
                    </div>
                </div>
            </div>

            <div class="cookie-modal-backdrop" id="legal-notice-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="legal-notice-title">
                <div class="cookie-modal-card cookie-policy-card">
                    <div class="cookie-modal-header">
                        <div>
                            <span class="cookie-modal-eyebrow">Información general · LSSI-CE</span>
                            <h2 class="cookie-modal-title" id="legal-notice-title">Aviso Legal</h2>
                        </div>
                        <button type="button" class="cookie-modal-close" data-close-cookie-modal aria-label="Cerrar aviso legal">&times;</button>
                    </div>

                    <div class="cookie-modal-body cookie-policy-content">
                        <section>
                            <h3>1. Datos identificativos del titular</h3>
                            <p>
                                En cumplimiento de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE), se informa que este sitio web pertenece a la <strong>Asociación Vecinal Pinar de Jalón</strong>, entidad sin ánimo de lucro constituida al amparo de la Ley Orgánica 1/2002, de 22 de marzo, reguladora del Derecho de Asociación.
                            </p>
                            <ul>
                                <li><strong>Domicilio social:</strong> Calle Kilimanjaro 4, 47008 Valladolid.</li>
                                <li><strong>Correo electrónico:</strong> <a href="mailto:contacto@aavvpinardejalon.es">contacto@aavvpinardejalon.es</a></li>
                                <li><strong>Datos registrales y fiscales:</strong> [Pendiente de completar NIF/CIF y Nº de Registro de Asociaciones]</li>
                            </ul>
                        </section>

                        <section>
                            <h3>2. Condiciones de uso</h3>
                            <p>
                                El acceso y navegación por esta web atribuye la condición de usuario e implica la aceptación de las presentes condiciones. El usuario se compromete a hacer un uso lícito de los contenidos y formularios vecinales, absteniéndose de realizar envíos ofensivos, fraudulentos o contrarios a la buena fe.
                            </p>
                        </section>

                        <section>
                            <h3>3. Propiedad intelectual</h3>
                            <p>
                                Los textos, logotipos, fotografías propias y diseño gráfico de este portal pertenecen a la Asociación Vecinal Pinar de Jalón o se utilizan con autorización de sus autores. Queda prohibida su reproducción con fines comerciales sin consentimiento previo.
                            </p>
                        </section>

                        <section>
                            <h3>4. Exclusión de responsabilidad sobre enlaces externos</h3>
                            <p>
                                Esta web incluye enlaces a plataformas de terceros (formularios de inscripción, Google Calendar, WhatsApp, redes sociales o vídeos embebidos). La asociación no se responsabiliza de los contenidos, disponibilidad ni políticas de privacidad de dichos sitios externos.
                            </p>
                        </section>
                    </div>

                    <div class="cookie-modal-footer">
                        <button type="button" class="cookie-btn cookie-btn-accept" data-close-cookie-modal>Cerrar</button>
                    </div>
                </div>
            </div>

            <div class="cookie-modal-backdrop" id="privacy-policy-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="privacy-policy-title">
                <div class="cookie-modal-card cookie-policy-card">
                    <div class="cookie-modal-header">
                        <div>
                            <span class="cookie-modal-eyebrow">Protección de datos · RGPD y LOPDGDD</span>
                            <h2 class="cookie-modal-title" id="privacy-policy-title">Política de Privacidad</h2>
                        </div>
                        <button type="button" class="cookie-modal-close" data-close-cookie-modal aria-label="Cerrar política de privacidad">&times;</button>
                    </div>

                    <div class="cookie-modal-body cookie-policy-content">
                        <section>
                            <h3>1. Responsable del tratamiento</h3>
                            <p>
                                De acuerdo con el Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD), el responsable del tratamiento de los datos personales recabados a través de esta web es la <strong>Asociación Vecinal Pinar de Jalón</strong> (Calle Kilimanjaro 4, 47008 Valladolid · <a href="mailto:contacto@aavvpinardejalon.es">contacto@aavvpinardejalon.es</a>).
                            </p>
                        </section>

                        <section>
                            <h3>2. Finalidad y base de legitimación</h3>
                            <ul>
                                <li><strong>Buzón Vecinal:</strong> atender consultas, propuestas de actividades y avisos de incidencias en el barrio enviados por los vecinos. La base legal es el <strong>consentimiento expreso</strong> del interesado al remitir el formulario.</li>
                                <li><strong>Altas de socios y socias:</strong> tramitar la inscripción en la asociación y mantener la comunicación informativa sobre asambleas y actividades vecinales, legitimado por la relación asociativa y el consentimiento del interesado.</li>
                            </ul>
                        </section>

                        <section>
                            <h3>3. Conservación y cesión de datos</h3>
                            <p>
                                Los datos se conservarán únicamente durante el tiempo necesario para gestionar la consulta o mientras dure la condición de socio/a, y posteriormente durante los plazos legales exigibles. No se cederán datos a terceros, salvo obligación legal o traslado expreso de incidencias municipales de forma anonimizada ante el Ayuntamiento de Valladolid u otros organismos competentes.
                            </p>
                        </section>

                        <section>
                            <h3>4. Derechos de las personas interesadas</h3>
                            <p>
                                Puedes ejercer en cualquier momento tus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad enviando un correo electrónico a <a href="mailto:contacto@aavvpinardejalon.es">contacto@aavvpinardejalon.es</a> indicando el derecho que deseas ejercitar. Asimismo, tienes derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (www.aepd.es).
                            </p>
                        </section>
                    </div>

                    <div class="cookie-modal-footer">
                        <button type="button" class="cookie-btn cookie-btn-accept" data-close-cookie-modal>Entendido</button>
                    </div>
                </div>
            </div>

            <div class="cookie-modal-backdrop" id="statutes-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="statutes-title">
                <div class="cookie-modal-card cookie-policy-card">
                    <div class="cookie-modal-header">
                        <div>
                            <span class="cookie-modal-eyebrow">Normativa interna · Ley Orgánica 1/2002</span>
                            <h2 class="cookie-modal-title" id="statutes-title">Estatutos de la Asociación</h2>
                        </div>
                        <button type="button" class="cookie-modal-close" data-close-cookie-modal aria-label="Cerrar estatutos">&times;</button>
                    </div>

                    <div class="cookie-modal-body cookie-policy-content">
                        <section>
                            <h3>Fines estatutarios principales</h3>
                            <ul>
                                <li>Defender los intereses generales de los vecinos y vecinas de Pinar de Jalón ante las administraciones públicas.</li>
                                <li>Fomentar la convivencia, la participación ciudadana y el asociacionismo a través de actividades culturales, deportivas y festivas.</li>
                                <li>Velar por la conservación del entorno natural, las zonas verdes, el pinar y el Canal del Duero, así como por la mejora de los servicios públicos y la movilidad del barrio.</li>
                                <li>Gestionar de forma transparente la actividad asociativa a través de la Asamblea General de Socios y la Junta Directiva.</li>
                            </ul>
                        </section>
                        <section>
                            <h3>Documento completo</h3>
                            <p>
                                Puedes consultar o descargar el texto íntegro de los Estatutos vigentes de la Asociación Vecinal Pinar de Jalón en formato PDF.
                            </p>
                        </section>
                    </div>

                    <div class="cookie-modal-footer">
                        <button type="button" class="cookie-btn cookie-btn-neutral" data-close-cookie-modal>Cerrar</button>
                        <a href="docs/estatutos-aavv-pinar-jalon.pdf" target="_blank" rel="noopener noreferrer" class="cookie-btn cookie-btn-accept">Descargar Estatutos (PDF)</a>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(wrapper);
    }

    function showBanner() {
        const banner = document.getElementById("cookie-banner");
        if (banner) banner.hidden = false;
    }

    function hideBanner() {
        const banner = document.getElementById("cookie-banner");
        if (banner) banner.hidden = true;
    }

    function closeAllModals() {
        document.querySelectorAll(".cookie-modal-backdrop.is-open").forEach((modal) => {
            modal.classList.remove("is-open");
            modal.setAttribute("aria-hidden", "true");
        });
        document.body.classList.remove("cookie-modal-open");
    }

    function openConfigModal() {
        closeAllModals();
        const modal = document.getElementById("cookie-settings-modal");
        const toggle = document.getElementById("cookie-toggle-third-party");
        const current = readPreferences();

        if (toggle) {
            toggle.checked = Boolean(current && current.thirdParty);
        }
        if (modal) {
            modal.classList.add("is-open");
            modal.setAttribute("aria-hidden", "false");
            document.body.classList.add("cookie-modal-open");
        }
    }

    function openModalById(modalId) {
        if (!modalId) return;
        closeAllModals();
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add("is-open");
            modal.setAttribute("aria-hidden", "false");
            document.body.classList.add("cookie-modal-open");
        }
    }

    function openPolicyModal() {
        openModalById("cookie-policy-modal");
    }

    function enableThirdPartyCookies() {
        savePreferences(true);
        hideBanner();
        closeAllModals();
    }

    function bindCookieEvents() {
        const acceptBtn = document.getElementById("cookie-accept-all");
        const rejectBtn = document.getElementById("cookie-reject-all");
        const openSettingsBtn = document.getElementById("cookie-open-settings");
        const savePrefsBtn = document.getElementById("cookie-save-prefs");
        const modalAcceptBtn = document.getElementById("cookie-modal-accept-all");
        const policyToSettingsBtn = document.getElementById("cookie-policy-open-settings");

        if (acceptBtn) {
            acceptBtn.addEventListener("click", () => {
                savePreferences(true);
                hideBanner();
            });
        }

        if (rejectBtn) {
            rejectBtn.addEventListener("click", () => {
                savePreferences(false);
                hideBanner();
            });
        }

        if (openSettingsBtn) {
            openSettingsBtn.addEventListener("click", openConfigModal);
        }

        if (savePrefsBtn) {
            savePrefsBtn.addEventListener("click", () => {
                const toggle = document.getElementById("cookie-toggle-third-party");
                savePreferences(Boolean(toggle && toggle.checked));
                hideBanner();
                closeAllModals();
            });
        }

        if (modalAcceptBtn) {
            modalAcceptBtn.addEventListener("click", enableThirdPartyCookies);
        }

        if (policyToSettingsBtn) {
            policyToSettingsBtn.addEventListener("click", openConfigModal);
        }

        document.addEventListener("click", (e) => {
            const modalTrigger = e.target.closest("[data-open-modal]");
            if (modalTrigger) {
                e.preventDefault();
                openModalById(modalTrigger.getAttribute("data-open-modal"));
                return;
            }
            if (e.target.closest("[data-open-cookie-settings]")) {
                e.preventDefault();
                openConfigModal();
                return;
            }
            if (e.target.closest("[data-open-cookie-policy]")) {
                e.preventDefault();
                openPolicyModal();
                return;
            }
            if (e.target.closest("[data-close-cookie-modal]")) {
                closeAllModals();
                return;
            }
            if (e.target.classList.contains("cookie-modal-backdrop")) {
                closeAllModals();
            }
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                closeAllModals();
            }
        });
    }

    window.AAVV_COOKIES = {
        hasThirdPartyConsent,
        enableThirdPartyCookies,
        openConfigModal,
        openPolicyModal,
        getPreferences: readPreferences
    };

    document.addEventListener("DOMContentLoaded", () => {
        injectCookieUI();
        bindCookieEvents();

        const prefs = readPreferences();
        if (!prefs) {
            showBanner();
        } else {
            syncThirdPartyState(prefs);
        }
    });
})();
