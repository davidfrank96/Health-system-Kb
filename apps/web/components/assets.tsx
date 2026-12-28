"use client";
import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import type { Environment, Role } from "../lib/security";
import {
	Field,
	iso,
	Pager,
	State,
	useMutation,
	useRead,
	type Page,
} from "./operations/shared";

const types = {
	hardware: "Hardware",
	hosted_resource: "Hosted resource",
	software: "Software",
	deployed_build: "Deployed build",
};
const labels = {
	current: "Current",
	update: "Update available",
	review: "Needs review",
	unknown: "Unknown / stale",
};
const colours = {
	current: "health-healthy",
	update: "health-degraded",
	review: "health-down",
	unknown: "",
};
type Status = keyof typeof labels;
type Props = { env: Environment; role: Role; csrf: string };
type Identity = {
	id: string;
	name: string;
	inventoryKey: string;
	type: keyof typeof types;
};
type Pair = {
	installedVersion: string | null;
	supportedVersion: string | null;
	component: string;
	status: Status;
};
type Row = Identity &
	Omit<Pair, "component"> & {
		component: string | null;
		environment: Environment;
		updatedAt: string;
	};
type Inventory = Page<Row> & {
	totals: Record<"total" | "review" | "update" | "unknown", number>;
};
type Target = {
	id: string;
	product: string;
	component: string;
	channel: string;
};
type Observation = Pair &
	Omit<Target, "id"> & {
		targetId: string;
		version: number;
		targetVersion: number;
		observedAt: string | null;
		verifiedAt: string | null;
		evidenceReference: string | null;
		releaseReference: string | null;
		reason: string | null;
	};
type Asset = Identity & {
	owner: string | null;
	version: number;
	observations: Observation[];
};
type Save = ReturnType<typeof useMutation>["save"];

const dateFormat = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "UTC",
});
const date = (value: string | null) =>
	value ? dateFormat.format(new Date(value)) : "—";
const now = () => new Date().toISOString().slice(0, 16);
function form(event: FormEvent<HTMLFormElement>) {
	event.preventDefault();
	return new FormData(event.currentTarget);
}
function Badge({ status }: { status: Status }) {
	return <span className={`health ${colours[status]}`}>{labels[status]}</span>;
}

export function Assets(props: Props) {
	const [query, search] = useState(""),
		[type, setType] = useState(""),
		[status, setStatus] = useState(""),
		[cursor, page] = useState<string | null>(null),
		[selected, select] = useState<string | null>(null),
		[revision, refresh] = useState(0);
	const params = new URLSearchParams({ environment: props.env });
	if (query) params.set("q", query);
	if (type) params.set("type", type);
	if (status) params.set("status", status);
	if (cursor) params.set("cursor", cursor);
	const read = useRead<Inventory>(`assets?${params}`, revision);
	const data = read.data;
	return (
		<>
			<section
				aria-label="Asset summary"
				className="summary-grid asset-summary"
			>
				{(["total", "update", "review", "unknown"] as const).map((key) => (
					<article key={key}>
						<small>{key === "total" ? "Total assets" : labels[key]}</small>
						<strong>{data?.totals[key] ?? "—"}</strong>
					</article>
				))}
			</section>
			<section
				className="panel ops-panel asset-panel"
				aria-label="Manual asset inventory"
			>
				<div className="ops-filters">
					<form
						aria-label="Find assets"
						onSubmit={(e) => {
							search(String(form(e).get("q")).trim());
							page(null);
						}}
					>
						<Field label="Search assets">
							<input
								name="q"
								type="search"
								maxLength={120}
								placeholder="Name or inventory ID"
								onChange={(e) => {
									if (!e.target.value) {
										search("");
										page(null);
									}
								}}
							/>
						</Field>
						<button type="submit">Search</button>
					</form>
					<Field label="Type">
						<select
							value={type}
							onChange={(e) => {
								setType(e.target.value);
								page(null);
							}}
						>
							<option value="">All types</option>
							{Object.entries(types).map(([k, v]) => (
								<option key={k} value={k}>
									{v}
								</option>
							))}
						</select>
					</Field>
					<Field label="Status">
						<select
							value={status}
							onChange={(e) => {
								setStatus(e.target.value);
								page(null);
							}}
						>
							<option value="">All statuses</option>
							{Object.entries(labels).map(([k, v]) => (
								<option key={k} value={k}>
									{v}
								</option>
							))}
						</select>
					</Field>
					{props.role === "admin" && (
						<button
							className="primary"
							type="button"
							onClick={() => select("new")}
						>
							Add asset
						</button>
					)}
				</div>
				{!data ? (
					<State read={read} />
				) : (
					<>
						{data.items.length === 0 ? (
							<p className="blank">
								{query || type || status || cursor
									? "No assets match these filters."
									: "No assets registered in this environment."}
							</p>
						) : (
							<section
								className="asset-scroll"
								aria-label="Asset table"
								// biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard users need to scroll the seven columns independently.
								tabIndex={0}
							>
								<table aria-label="Assets">
									<thead>
										<tr>
											{[
												"Asset",
												"Type",
												"Environment",
												"Installed Version",
												"Latest Supported Version",
												"Status",
												"Last Updated",
											].map((v) => (
												<th key={v} scope="col">
													{v}
												</th>
											))}
										</tr>
									</thead>
									<tbody>
										{data.items.map((a) => (
											<tr key={a.id}>
												<th scope="row">
													<button
														className="service-link"
														type="button"
														aria-haspopup="dialog"
														onClick={() => select(a.id)}
													>
														{a.name}
													</button>
													<small>{a.inventoryKey}</small>
												</th>
												<td>{types[a.type]}</td>
												<td className="asset-env">{a.environment}</td>
												<td>
													<span className="asset-caption" aria-hidden="true">
														Installed
													</span>
													{a.installedVersion ?? "—"}
													<small>{a.component}</small>
												</td>
												<td>
													<span className="asset-caption" aria-hidden="true">
														Latest supported
													</span>
													{a.supportedVersion ?? "—"}
												</td>
												<td>
													<Badge status={a.status} />
												</td>
												<td>
													<span className="asset-caption" aria-hidden="true">
														Last updated
													</span>
													<time
														dateTime={a.updatedAt}
														title={new Date(a.updatedAt).toUTCString()}
													>
														{date(a.updatedAt)}
													</time>
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</section>
						)}
						<Pager cursor={cursor} next={data.nextCursor} change={page} />
					</>
				)}
			</section>
			{selected && (
				<AssetDialog
					{...props}
					id={selected}
					close={() => select(null)}
					saved={() => {
						refresh((n) => n + 1);
						page(null);
					}}
				/>
			)}
		</>
	);
}

function AssetDialog({
	id,
	close,
	saved,
	env,
	role,
	csrf,
}: Props & { id: string; close: () => void; saved: () => void }) {
	const ref = useRef<HTMLDialogElement>(null);
	// Close before React detaches the dialog so the browser restores focus.
	useLayoutEffect(() => {
		const dialog = ref.current;
		dialog?.showModal();
		return () => dialog?.close();
	}, []);
	const [revision, refresh] = useState(0);
	const isNew = id === "new";
	const [assigning, setAssigning] = useState(false);
	const read = useRead<Asset>(
		isNew ? null : `assets/${id}?environment=${env}`,
		revision,
	);
	const m = useMutation(csrf, () => {
		saved();
		if (isNew) close();
		else {
			setAssigning(false);
			refresh((n) => n + 1);
		}
	});
	const a = read.data;
	return (
		<dialog
			ref={ref}
			aria-labelledby="asset-title"
			className="panel ops-panel asset-dialog"
			onCancel={close}
		>
			<div className="panel-head">
				<h2 id="asset-title">
					{isNew ? "Add asset" : (a?.name ?? "Asset details")}
				</h2>
				<button type="button" onClick={close}>
					Close
				</button>
			</div>
			{m.message && (
				<p role={m.message === "Saved." ? "status" : "alert"}>{m.message}</p>
			)}
			<fieldset disabled={m.busy} key={revision}>
				{isNew ? (
					<IdentityForm env={env} save={m.save} />
				) : !a ? (
					<State read={read} />
				) : (
					<>
						<p>
							{a.inventoryKey} · {types[a.type]} · {env}
						</p>
						<p className="muted">Owner · {a.owner ?? "Unassigned"}</p>
						{role === "admin" && (
							<>
								<details>
									<summary>Edit asset</summary>
									<IdentityForm env={env} asset={a} save={m.save} />
								</details>
								<details
									open={assigning}
									onToggle={(e) => setAssigning(e.currentTarget.open)}
								>
									<summary>Assign a component</summary>
									{assigning && (
										<Assignment asset={a} env={env} save={m.save} />
									)}
								</details>
							</>
						)}
						{a.observations.length === 0 && (
							<p>No component assigned. Status is unknown.</p>
						)}
						{a.observations.map((o) => (
							<article key={o.targetId}>
								<h3>
									{o.product} · {o.component} · {o.channel}
								</h3>
								<p>
									<Badge status={o.status} /> {o.reason}
								</p>
								<p>
									Installed · {o.installedVersion ?? "Unknown"} ·{" "}
									{date(o.observedAt)}
								</p>
								<p className="muted">
									{o.evidenceReference ?? "No installed evidence"}
								</p>
								<p>
									Latest supported · {o.supportedVersion ?? "Unknown"} ·{" "}
									{date(o.verifiedAt)}
								</p>
								<p className="muted">
									{o.releaseReference ?? "No release evidence"}
								</p>
								{role !== "viewer" && (
									<details>
										<summary>Record observation</summary>
										<ObservationForm
											env={env}
											id={id}
											observation={o}
											save={m.save}
										/>
									</details>
								)}
								{role === "admin" && (
									<>
										<details>
											<summary>Edit shared release</summary>
											<ReleaseForm env={env} observation={o} save={m.save} />
										</details>
										<details>
											<summary>Remove component</summary>
											<p>
												Removing this assignment clears its installed evidence
												for this asset.
											</p>
											<button
												type="button"
												onClick={() =>
													m.save(
														`assets/${id}`,
														"PATCH",
														{
															environment: env,
															targetId: o.targetId,
															assigned: false,
															observationVersion: o.version,
														},
														a.version,
													)
												}
											>
												Confirm removal
											</button>
										</details>
									</>
								)}
							</article>
						))}
					</>
				)}
			</fieldset>
		</dialog>
	);
}

type Editor = { env: Environment; save: Save };
function IdentityForm({ env, asset, save }: Editor & { asset?: Asset }) {
	return (
		<form
			className="metric-form"
			onSubmit={(e) => {
				const d = form(e);
				void save(
					asset ? `assets/${asset.id}` : "assets",
					asset ? "PATCH" : "POST",
					{
						environment: env,
						name: d.get("name"),
						inventoryKey: d.get("key"),
						type: d.get("type"),
						owner: d.get("owner") || null,
					},
					asset?.version,
				);
			}}
		>
			<Field label="Asset name">
				<input
					name="name"
					required
					maxLength={120}
					defaultValue={asset?.name}
				/>
			</Field>
			<Field label="Inventory ID">
				<input
					name="key"
					required
					maxLength={100}
					defaultValue={asset?.inventoryKey}
				/>
			</Field>
			<Field label="Asset type">
				<select name="type" defaultValue={asset?.type}>
					{Object.entries(types).map(([k, v]) => (
						<option key={k} value={k}>
							{v}
						</option>
					))}
				</select>
			</Field>
			<Field label="Owner (optional)">
				<input name="owner" maxLength={120} defaultValue={asset?.owner ?? ""} />
			</Field>
			<button className="primary" type="submit">
				Save asset
			</button>
		</form>
	);
}

function Assignment({ env, asset, save }: Editor & { asset: Asset }) {
	const [cursor, page] = useState<string | null>(null);
	const read = useRead<Page<Target>>(
		`asset-release-targets?environment=${env}${cursor ? "&cursor=" + cursor : ""}`,
	);
	return (
		<>
			{!read.data ? (
				<State read={read} />
			) : (
				<>
					<form
						className="metric-form"
						onSubmit={(e) => {
							const targetId = form(e).get("target");
							void save(
								`assets/${asset.id}`,
								"PATCH",
								{ environment: env, targetId, assigned: true },
								asset.version,
							);
						}}
					>
						<Field label="Existing release target">
							<select name="target" required defaultValue="" key={cursor}>
								<option value="">Choose a component</option>
								{read.data.items.map((t) => (
									<option
										value={t.id}
										key={t.id}
										disabled={asset.observations.some(
											(o) => o.targetId === t.id,
										)}
									>
										{t.product} · {t.component} · {t.channel}
									</option>
								))}
							</select>
						</Field>
						<button type="submit">Assign component</button>
					</form>
					<Pager cursor={cursor} next={read.data.nextCursor} change={page} />
				</>
			)}
			<details>
				<summary>Create shared release target</summary>
				<p className="muted">
					Create once, then choose it from the existing targets to assign it.
				</p>
				<ReleaseForm env={env} save={save} />
			</details>
		</>
	);
}

function ReleaseForm({
	env,
	observation: o,
	save,
}: Editor & { observation?: Observation }) {
	const [known, setKnown] = useState(!o || !!o.supportedVersion);
	return (
		<form
			className="metric-form"
			onSubmit={(e) => {
				const d = form(e);
				const release = known
					? {
							supportedVersion: d.get("supported"),
							verifiedAt: iso(d.get("verified")),
							evidenceReference: d.get("reference"),
						}
					: null;
				if (o)
					void save(
						`asset-release-targets/${o.targetId}`,
						"PATCH",
						{ environment: env, release },
						o.targetVersion,
					);
				else
					void save("asset-release-targets", "POST", {
						environment: env,
						product: d.get("product"),
						component: d.get("component"),
						channel: d.get("channel"),
						release,
					});
			}}
		>
			{o ? (
				<p>This updates all assets using this component in {env}.</p>
			) : (
				<>
					<Field label="Product or model">
						<input name="product" required maxLength={120} />
					</Field>
					<Field label="Component">
						<input
							name="component"
							placeholder="OS, firmware or build"
							required
							maxLength={80}
						/>
					</Field>
					<Field label="Release channel">
						<input name="channel" required maxLength={80} />
					</Field>
				</>
			)}
			<label>
				<input
					type="checkbox"
					checked={known}
					onChange={(e) => setKnown(e.target.checked)}
				/>{" "}
				Verified release available
			</label>
			{known && (
				<>
					<Field label="Latest supported version">
						<input
							name="supported"
							required
							maxLength={100}
							defaultValue={o?.supportedVersion ?? ""}
						/>
					</Field>
					<Field label="Verified at (UTC)">
						<input type="datetime-local" name="verified" required max={now()} />
					</Field>
					<Field label="Release evidence reference">
						<input
							name="reference"
							required
							maxLength={500}
							defaultValue={o?.releaseReference ?? ""}
						/>
					</Field>
				</>
			)}
			<button type="submit" className="primary">
				{o ? "Save shared release" : "Create target"}
			</button>
		</form>
	);
}

function ObservationForm({
	env,
	id,
	observation: o,
	save,
}: Editor & { id: string; observation: Observation }) {
	const [finding, confirm] = useState("");
	return (
		<form
			className="metric-form"
			onSubmit={(e) => {
				const d = form(e);
				void save(
					`assets/${id}/observations/${o.targetId}`,
					"PATCH",
					{
						environment: env,
						targetVersion: o.targetVersion,
						installedVersion: d.get("installed") || null,
						observedAt: iso(d.get("observed")),
						evidenceReference: d.get("reference"),
						confirmation: finding ? { finding, reason: d.get("reason") } : null,
					},
					o.version,
				);
			}}
		>
			<Field label="Installed version (blank if unknown)">
				<input name="installed" maxLength={100} required={!!finding} />
			</Field>
			<Field label="Observed at (UTC)">
				<input type="datetime-local" name="observed" required max={now()} />
			</Field>
			<Field label="Installed evidence reference">
				<input name="reference" required maxLength={500} />
			</Field>
			{o.supportedVersion && (
				<Field label="Manual confirmation">
					<select value={finding} onChange={(e) => confirm(e.target.value)}>
						<option value="">No confirmed action</option>
						<option value="update">Applicable newer release confirmed</option>
						<option value="review">Action required</option>
					</select>
				</Field>
			)}
			{finding && (
				<Field label="Reason for confirmation">
					<input name="reason" required maxLength={500} />
				</Field>
			)}
			<button type="submit" className="primary">
				Save observation
			</button>
		</form>
	);
}
