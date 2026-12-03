import * as Reader from "@omuso/react-reader";
import { applyMarks, highlightMatches } from "@omuso/react-reader/utils";
import type { ContentElement, SectionReference } from "omuso";

const PREV_ICON =
	"M11.78 5.22a.75.75 0 0 1 0 1.06L8.06 10l3.72 3.72a.75.75 0 1 1-1.06 1.06l-4.25-4.25a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0Z";
const NEXT_ICON =
	"M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z";

function NavButton({
	section,
	label,
	icon,
}: {
	section: SectionReference | null;
	label: string;
	icon: string;
}) {
	const svg = (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 20 20"
			fill="currentColor"
			className="size-4.5"
			aria-hidden="true"
		>
			<path fillRule="evenodd" d={icon} clipRule="evenodd" />
		</svg>
	);

	if (!section) return <span className="p-2 sm:p-1 opacity-30">{svg}</span>;

	return (
		<Reader.Link
			path={section.path}
			aria-label={label}
			className="p-2 sm:p-1 hover:bg-(--foreground)/2 active:bg-(--foreground)/8 rounded active:translate-y-px"
		>
			{svg}
		</Reader.Link>
	);
}

function Breadcrumb({
	section,
	query,
}: {
	section?: SectionReference;
	query?: string;
}) {
	const { t } = Reader.useReaderI18n();

	return (
		<div className="om-content__header">
			{section && (
				<nav className="om-breadcrumb" aria-label={t("breadcrumb")}>
					<ol>
						<li className="om-breadcrumb__item">
							<Reader.Link path={section.path} query={query}>
								{section.title}
							</Reader.Link>
						</li>
					</ol>
				</nav>
			)}
		</div>
	);
}

function CiteContent({
	subchapter,
	cite,
}: {
	subchapter: SectionReference;
	cite: SectionReference;
}) {
	const { state } = Reader.useReader();
	const { currentSection, breadcrumbs, search } = state.session;
	const { siblings, prev, next } = Reader.useSiblings(cite.path);
	const { content = [], depth = 0 } = currentSection ?? {};

	return (
		<>
			<Breadcrumb section={breadcrumbs.at(-3)} query={search.query} />
			<div className="px-8 p-4 max-w-xl mx-auto text-center">
				{depth > 3 && (
					<Reader.Heading
						value={highlightMatches(subchapter.title, search.query)}
						depth={depth - 1}
					/>
				)}
				<nav className="mb-8 text-xl flex gap-5 items-center justify-center">
					<NavButton section={prev} label="Previous" icon={PREV_ICON} />
					<span className="text-sm font-serif">{`${cite.title} / ${siblings.length}`}</span>
					<NavButton section={next} label="Next" icon={NEXT_ICON} />
				</nav>
				{content.map((item: ContentElement) => {
					if (item.type === "paragraph")
						return (
							<Reader.Paragraph
								key={item.path}
								id={item.path}
								value={applyMarks(item.value, item.marks, search.query)}
							/>
						);
					return null;
				})}
			</div>
		</>
	);
}

export default function CustomContent() {
	const { state } = Reader.useReader();
	const { currentSection, breadcrumbs } = state.session;
	const [, subchapter, cite] = breadcrumbs;

	if (!currentSection) return null;
	if (currentSection.depth <= 2 || !subchapter || !cite)
		return <Reader.Content />;

	return <CiteContent subchapter={subchapter} cite={cite} />;
}
