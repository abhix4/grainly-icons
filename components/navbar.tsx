'use client';

import Github from "./github";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef } from "react";

export default function Navbar(){
    const pathname = usePathname();
    const isDocs = pathname.startsWith("/docs");
    const activeHref = isDocs ? "/docs" : "/#icons";
    const reducedMotion = useReducedMotion();
    const activeIndicatorRef = useRef<HTMLSpanElement>(null);
    const previousIndicatorRef = useRef<{ left: number; width: number } | null>(null);

    useLayoutEffect(() => {
        const indicator = activeIndicatorRef.current;
        if (!indicator) {
            previousIndicatorRef.current = null;
            return;
        }

        const rect = indicator.getBoundingClientRect();
        const previous = previousIndicatorRef.current;
        previousIndicatorRef.current = rect.width > 0 ? { left: rect.left, width: rect.width } : null;
        if (!previous || reducedMotion || rect.width <= 0) return;

        const dx = previous.left - rect.left;
        const sx = previous.width / rect.width;
        if (Math.abs(dx) < 0.5 && Math.abs(sx - 1) < 0.01) return;

        indicator.style.transformOrigin = "left center";
        indicator.animate(
            [
                { transform: `translateX(${dx}px) scaleX(${sx})` },
                { transform: "translateX(0) scaleX(1)" },
            ],
            { duration: 220, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
        );
    }, [activeHref, reducedMotion]);

    return(
        <nav className="grainly-nav" aria-label="Primary">
            <div className="grainly-nav-inner">
                <Link href="/" className="grainly-brand" aria-label="Grainly icons home">
                    <span className="grainly-brand-icon-wrap" aria-hidden="true">
                        <Image
                            src="/grain.png"
                            alt=""
                            width={48}
                            height={48}
                            className="grainly-brand-icon"
                            preload
                        />
                    </span>
                    <span>grainly</span>
                </Link>
                <div className="grainly-nav-links">
                    <Link
                        href="/#icons"
                        className={`grainly-nav-link${activeHref === "/#icons" ? " grainly-nav-link-active" : ""}`}
                        aria-current={activeHref === "/#icons" ? "page" : undefined}
                    >
                        {activeHref === "/#icons" && <span ref={activeIndicatorRef} className="grainly-nav-link-indicator" aria-hidden="true" />}
                        <span className="grainly-nav-link-label">Library</span>
                    </Link>
                    <Link
                        href="/docs"
                        className={`grainly-nav-link${activeHref === "/docs" ? " grainly-nav-link-active" : ""}`}
                        aria-current={activeHref === "/docs" ? "page" : undefined}
                    >
                        {activeHref === "/docs" && <span ref={activeIndicatorRef} className="grainly-nav-link-indicator" aria-hidden="true" />}
                        <span className="grainly-nav-link-label">Docs</span>
                    </Link>
                    <Link href="/#about" className="grainly-nav-link">
                        <span className="grainly-nav-link-label">About</span>
                    </Link>
                </div>
                <Github/>
            </div>
        </nav>
    )
}   