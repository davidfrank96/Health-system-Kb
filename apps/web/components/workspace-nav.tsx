"use client";
import { useEffect, useRef, type ReactNode } from "react";

export function WorkspaceNav({
	active,
	children,
}: {
	active: string;
	children: ReactNode;
}) {
	const ref = useRef<HTMLElement>(null);
	useEffect(() => {
		const nav = ref.current;
		const link = nav?.querySelector<HTMLElement>(`a[href^="/${active}?"]`);
		if (nav && link && nav.scrollWidth > nav.clientWidth) {
			// Scroll only the mobile rail, never the document or keyboard focus.
			nav.scrollLeft +=
				link.getBoundingClientRect().left -
				nav.getBoundingClientRect().left -
				(nav.clientWidth - link.clientWidth) / 2;
		}
	}, [active]);
	return (
		<nav ref={ref} aria-label="Workspace">
			{children}
		</nav>
	);
}
