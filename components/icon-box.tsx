'use client'
import type { ElementType } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { PixelIconCardHoverContext } from "@/utils/base-icon";
import { useState } from "react";
import { usePackageManager } from "@/components/package-manager-provider";
import { getInstallCommand } from "@/lib/package-manager";

interface IconBoxProps {
    icon: ElementType;
    title: string;
}

export default function IconBox({ icon: Icon, title }: IconBoxProps){
    const {copy, copiedText, error} = useCopyToClipboard()
    const { packageManager } = usePackageManager();
    const reducedMotion = useReducedMotion()
    const [cardHovered, setCardHovered] = useState(false)
    const rotation = [...title].reduce((sum, character) => sum + character.charCodeAt(0), 0) % 2 === 0 ? -1.5 : 1.5
    return (
        <div className="grainly-icon-card">
            <motion.div
                className="grainly-icon-stage"
                data-copied={copiedText ? "true" : undefined}
                whileHover={reducedMotion ? undefined : { y: -6, scale: 1.025, rotate: rotation }}
                transition={{ type: "spring", stiffness: 720, damping: 18, mass: 0.38 }}
                onHoverStart={() => setCardHovered(true)}
                onHoverEnd={() => setCardHovered(false)}
            >
                <PixelIconCardHoverContext.Provider value={cardHovered}>
                <Icon />
                </PixelIconCardHoverContext.Provider>
                <p>{title}</p>
                <motion.button
                    type="button"
                    className="grainly-copy-button"
                    aria-label={`Copy installation command for ${title}`}
                    title={`Copy shadcn command for ${title}`}
                    onClick={() => copy(getInstallCommand(packageManager, `https://grainlyicons.abhii.space/r/${title}.json`))}
                    initial={false}
                    whileTap={reducedMotion ? undefined : { scale: 0.82, rotate: -8 }}
                    transition={{ type: "spring", stiffness: 900, damping: 16, mass: 0.28 }}
                >
                    <span className="grainly-copy-icon" aria-hidden="true">
                        <svg className="grainly-copy-sheets" viewBox="0 0 18 18" fill="none">
                            <rect x="6" y="6" width="9" height="9" rx="1.75" />
                            <path d="M11.5 3.75A1.75 1.75 0 0 0 9.75 2H4a2 2 0 0 0-2 2v5.75a1.75 1.75 0 0 0 1.75 1.75" />
                        </svg>
                        <svg className="grainly-copy-check" viewBox="0 0 18 18" fill="none">
                            <path d="m4 9.25 3.25 3.25L14 5.75" />
                        </svg>
                    </span>
                </motion.button>
                <p role="status" className={error ? "mt-2 text-xs text-red-600" : "sr-only"}>
                    {error ?? (copiedText ? "Installation command copied" : "")}
                </p>
            </motion.div>
        </div>
    );
}