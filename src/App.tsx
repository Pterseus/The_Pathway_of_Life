import * as Reader from "@omuso/react-reader";
import { createContext, type Section } from "omuso";
import en from "../.content/en.md" with { type: "text" };
import ru from "../.content/ru.md" with { type: "text" };
import CustomContent from "./CustomContent";

import "./index.css";

const book = createContext({
	markdowns: { en, ru },
	slugStyle: "wiki",
	maxNavigationDepth: 2,
});

// Subchapters (`###`, depth 3) have no page of their own: open their first quote.
function redirect(section: Section): Reader.ReaderTarget | undefined {
	if (section.depth !== 3) return undefined;
	const first = section.content.find((item) => item.type === "section");
	return first ? { path: first.path } : undefined;
}

export function App() {
	return (
		<Reader.Root
			book={book}
			defaultLanguage="en"
			basePath="/The_Pathway_of_Life"
			redirect={redirect}
		>
			<Reader.Layout>
				<Reader.Header />
				<Reader.Sidebar side="left" />
				<Reader.Page>
					<Reader.Cover />
					<CustomContent />
				</Reader.Page>
				<Reader.Sidebar side="right" />
				<Reader.Toolbar />
			</Reader.Layout>
		</Reader.Root>
	);
}

export default App;
