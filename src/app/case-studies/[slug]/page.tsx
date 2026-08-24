import { makeContentPages } from "@/lib/content-page";

const pages = makeContentPages("case-studies", "/case-studies");

export const generateMetadata = pages.generateMetadata;
export const generateStaticParams = pages.generateStaticParams;
export default pages.Page;
