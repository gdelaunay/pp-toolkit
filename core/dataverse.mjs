// Client minimal de la Web API Dataverse, authentifié par un jeton az
import { azToken } from './auth.mjs';

export class DataverseError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function connect(project) {
  const base = `${new URL(project.envUrl).origin}/api/data/v9.2/`;
  const token = await azToken(project.envUrl, project.tenant);

  async function request(method, path, { body, solution } = {}) {
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      'OData-MaxVersion': '4.0',
      'OData-Version': '4.0',
    };
    if (body) headers['Content-Type'] = 'application/json; charset=utf-8';
    // Rattache à la solution tout composant créé par la requête
    if (solution) headers['MSCRM.SolutionUniqueName'] = solution;

    const res = await fetch(base + path, { method, headers, body: body && JSON.stringify(body) });
    const text = await res.text();
    const data = text ? JSON.parse(text) : undefined;
    if (!res.ok) throw new DataverseError(res.status, data?.error?.message ?? `${method} ${path} : HTTP ${res.status}`);
    return data;
  }

  return {
    get: (path) => request('GET', path),
    // undefined si la ressource n'existe pas (404)
    find: (path) => request('GET', path).catch((e) => {
      if (e.status === 404) return undefined;
      throw e;
    }),
    post: (path, body, options) => request('POST', path, { body, ...options }),
  };
}
