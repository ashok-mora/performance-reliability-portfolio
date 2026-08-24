import { makeContentPages } from "@/lib/content-page";

const pages = makeContentPages("frameworks", "/frameworks");

export const generateMetadata = pages.generateMetadata;
export const generateStaticParams = pages.generateStaticParams;
export default pages.Page;
