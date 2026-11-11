// Helpers DOM pour le XML Dataverse (fetchxml, layoutxml, formxml, sitemap), via @xmldom/xmldom.
// Génériques : partagés par views-forms, views-forms-pull et model-apps (pas propres à un module métier).
import { DOMParser, XMLSerializer } from '@xmldom/xmldom';

export const parseXml = (text) => new DOMParser().parseFromString(text, 'text/xml');
export const serialize = (doc) => new XMLSerializer().serializeToString(doc);
export const children = (node, tag) => [...(node?.childNodes ?? [])].filter((n) => n.nodeType === 1 && (!tag || n.tagName === tag));
export const child = (node, tag) => children(node, tag)[0];
export const all = (node, tag) => [...node.getElementsByTagName(tag)];
// Comparaison de noms sans casse
export const same = (a, b) => a?.toLowerCase() === b?.toLowerCase();
