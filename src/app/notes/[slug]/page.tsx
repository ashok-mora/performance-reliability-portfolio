import { makeContentPages } from "@/lib/content-page";

const pages = makeContentPages("notes", "/notes");

export const generateMetadata = pages.generateMetadata;
export const generateStaticParams = pages.generateStaticParams;
export default pages.Page;
