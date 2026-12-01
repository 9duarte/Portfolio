"use client";

import { useSyncExternalStore } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";

const STORAGE_KEY = "cookie-consent";
const CHANGE_EVENT = "cookie-consent-change";

type Consent = "granted" | "denied" | null;

function subscribe(callback: () => void) {
    window.addEventListener(CHANGE_EVENT, callback);
    window.addEventListener("storage", callback);
    return () => {
        window.removeEventListener(CHANGE_EVENT, callback);
        window.removeEventListener("storage", callback);
    };
}

function getSnapshot(): Consent {
    try {
        const value = localStorage.getItem(STORAGE_KEY);
        return value === "granted" || value === "denied" ? value : null;
    } catch {
        return null;
    }
}

function getServerSnapshot(): Consent {
    return "denied";
}

function saveConsent(value: "granted" | "denied") {
    try {
        localStorage.setItem(STORAGE_KEY, value);
    } catch {
        // ignore storage errors
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function CookieConsent({ gaId }: { gaId?: string }) {
    const consent = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    if (!gaId) return null;

    return (
        <>
            {consent === "granted" && <GoogleAnalytics gaId={gaId} />}
            {consent === null && (
                <div className="cookie-overlay">
                    <div className="cookie-banner" role="dialog" aria-modal="true" aria-label="Consentimento de cookies">
                        <p>
                            Este site utiliza cookies próprios e de terceiros para garantir o seu bom funcionamento e analisar o tráfego
                        </p>
                        <div className="cookie-banner-actions">
                            <button type="button" onClick={() => saveConsent("denied")}>
                                Recusar
                            </button>
                            <button type="button" className="cookie-banner-accept" onClick={() => saveConsent("granted")}>
                                Aceitar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
