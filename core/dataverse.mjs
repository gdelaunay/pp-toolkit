// Client minimal de la Web API Dataverse, authentifié par un jeton az (sauf adresse locale)
import tls from 'node:tls';
import { azToken } from './auth.mjs';
import { tr } from './i18n.mjs';

// Certificats du système en plus de ceux de Node : un proxy d'entreprise qui inspecte le TLS
// présente une autorité interne connue de Windows mais pas de Node (erreur SELF_SIGNED_CERT_IN_CHAIN)
tls.setDefaultCACertificates?.([...tls.getCACertificates('default'), ...tls.getCACertificates('system')]);

export class DataverseError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// version : celle de la Web API (les sources de données canvas reproduisent des réponses v9.0)
export async function connect(project, { version = '9.2' } = {}) {
  const base = `${new URL(project.envUrl).origin}/api/data/v${version}/`;
  // Adresse locale (DataWorld, émulateur) : pas de jeton, comme le runtime canvas
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(new URL(project.envUrl).hostname);
  const token = local ? undefined : await azToken(project.envUrl, project.tenant);

  async function request(method, path, { body, solution, mergeLabels, raw, headers: extra } = {}) {
    const headers = {
      ...(token && { Authorization: `Bearer ${token}` }),
      Accept: 'application/json',
      'OData-MaxVersion': '4.0',
      'OData-Version': '4.0',
    };
    if (body) headers['Content-Type'] = 'application/json; charset=utf-8';
    // Rattache à la solution tout composant créé par la requête
    if (solution) headers['MSCRM.SolutionUniqueName'] = solution;
    // Mise à jour : garde les libellés des autres langues
    if (mergeLabels) headers['MSCRM.MergeLabels'] = 'true';
    Object.assign(headers, extra);

    // Lien de page suivante (@odata.nextLink) : URL absolue
    const res = await fetch(/^https?:\/\//.test(path) ? path : base + path, { method, headers, body: body && JSON.stringify(body) });
    const text = await res.text();
    const data = text ? JSON.parse(text) : undefined;
    if (!res.ok) throw new DataverseError(res.status, data?.error?.message ?? tr`${method} ${path} : HTTP ${res.status}`);
    return raw ? text : data;
  }

  return {
    base,
    get: (path, headers) => request('GET', path, { headers }),
    // Réponse telle qu'envoyée par le serveur (échappements \uXXXX compris)
    getText: (path) => request('GET', path, { raw: true }),
    // undefined si la ressource n'existe pas (404)
    find: (path) => request('GET', path).catch((e) => {
      if (e.status === 404) return undefined;
      throw e;
    }),
    post: (path, body, options) => request('POST', path, { body, ...options }),
    // Remplace une définition (table, colonne) : propriétés absentes du corps remises à leur défaut
    put: (path, body, options) => request('PUT', path, { body, mergeLabels: true, ...options }),
    // Mise à jour d'un enregistrement, ou création s'il n'existe pas (upsert)
    patch: (path, body, options) => request('PATCH', path, { body, ...options }),
    delete: (path) => request('DELETE', path),
    // Tous les enregistrements d'une requête, page par page (max : arrêt au-delà)
    async getAll(path, { headers, max = Infinity } = {}) {
      const rows = [];
      for (let next = path; next && rows.length < max;) {
        const page = await request('GET', next, { headers: { ...headers, Prefer: ['odata.maxpagesize=5000', headers?.Prefer].filter(Boolean).join(',') } });
        rows.push(...page.value);
        next = page['@odata.nextLink'];
      }
      return rows.slice(0, max);
    },
  };
}
