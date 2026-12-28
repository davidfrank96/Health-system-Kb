"use client";
import { useRef, useState, type ReactNode } from "react";

export function WorkspaceNav({ children }: { children: ReactNode }) {
	const [open, setOpen] = useState(false);
	const toggle = useRef<HTMLButtonElement>(null);
	return (
		<nav
			aria-label="Workspace"
			onKeyDown={(event) => {
				if (open && event.key === "Escape") {
					setOpen(false);
					toggle.current?.focus();
				}
			}}
		>
			<button
				className="section-toggle"
				type="button"
				ref={toggle}
				aria-expanded={open}
				onClick={() => setOpen(!open)}
			>
				Sections
				<svg
					aria-hidden="true"
					width="16"
					height="16"
					viewBox="0 0 16 16"
					fill="none"
				>
					<path d="m3 6 5 5 5-5" stroke="currentColor" strokeWidth="1.6" />
				</svg>
			</button>
			{children}
		</nav>
	);
}
