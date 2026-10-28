// Client minimal de la Web API Dataverse, authentifié par un jeton az
import tls from 'node:tls';
import { azToken } from './auth.mjs';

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
  const token = await azToken(project.envUrl, project.tenant);

  async function request(method, path, { body, solution, mergeLabels, raw } = {}) {
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      'OData-MaxVersion': '4.0',
      'OData-Version': '4.0',
    };
    if (body) headers['Content-Type'] = 'application/json; charset=utf-8';
    // Rattache à la solution tout composant créé par la requête
    if (solution) headers['MSCRM.SolutionUniqueName'] = solution;
    // Mise à jour : garde les libellés des autres langues
    if (mergeLabels) headers['MSCRM.MergeLabels'] = 'true';

    const res = await fetch(base + path, { method, headers, body: body && JSON.stringify(body) });
    const text = await res.text();
    const data = text ? JSON.parse(text) : undefined;
    if (!res.ok) throw new DataverseError(res.status, data?.error?.message ?? `${method} ${path} : HTTP ${res.status}`);
    return raw ? text : data;
  }

  return {
    get: (path) => request('GET', path),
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
  };
}
