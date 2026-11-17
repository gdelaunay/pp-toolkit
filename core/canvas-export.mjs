// Package d'app hors solution (« Exporter le package » de make.powerapps.com, à importer par « Importer une app canvas ») :
// manifest.json + Microsoft.PowerApps/apps/<id>/ (<id>.json, .msapp, identités, image), d'après la canvas app de la solution.
// Champs relevés sur des exports Studio ; ce que le service calcule (partages) est laissé de côté.
import { randomUUID } from 'node:crypto';
import { ZipArchive } from './zip.mjs';

const unescapeXml = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

// Valeur d'un élément du meta.xml ; '' pour un élément vide ou xsi:nil
function field(meta, name) {
  const value = meta.match(new RegExp(`<${name}(?:\\s[^>]*)?>([^<]*)</${name}>`))?.[1];
  return value === undefined ? undefined : unescapeXml(value);
}

const json = (meta, name, fallback) => {
  const value = field(meta, name);
  return value ? JSON.parse(value) : fallback;
};

// "3.26102.13.0" → { major, minor, build, revision, majorRevision, minorRevision }
function clientVersion(version = '0.0.0.0') {
  const [major = 0, minor = 0, build = 0, revision = 0] = version.split('.').map(Number);
  return { major, minor, build, revision, majorRevision: 0, minorRevision: 0 };
}

// Clé de la ressource app (manifest.json) et numéro de son dossier : le service exige une paire qui aille ensemble
// (sinon « internal server error » à l'import), calculée d'une façon inconnue. Paire relevée sur un export Studio ;
// elle ne désigne aucune app (acceptée dans un autre tenant) et ne sert qu'à l'intérieur du package.
const APP_RESOURCE = '83a82cd9-a612-45e3-b0e8-45e718e360e7';
const APP_FOLDER = '5125385055328460544';

// Entrées du package : [[chemin, contenu]]. files : { msapp, identity, image } (Buffer, image facultative)
export function packageEntries(metaXml, files, { creator = '', environment = '', now = new Date() } = {}) {
  const displayName = field(metaXml, 'DisplayName') ?? '';
  const description = field(metaXml, 'Description') ?? '';
  const id = APP_FOLDER;
  const dir = `Microsoft.PowerApps/apps/${id}`;
  const document = `N${randomUUID()}-document.msapp`;
  const identity = `N${randomUUID()}-identity.json`;
  const image = files.image && `N${randomUUID()}-logoSmallFile`;

  // Connecteurs : une ressource du manifest chacun, que la référence de l'app désigne par son identifiant
  const resources = {};
  const connectionReferences = json(metaXml, 'ConnectionReferences', {});
  for (const ref of Object.values(connectionReferences)) {
    const apiId = String(ref.id ?? '');
    const resource = randomUUID();
    resources[resource] = {
      id: apiId,
      name: apiId.split('/').pop(),
      type: 'Microsoft.PowerApps/apis',
      suggestedCreationType: 'Existing',
      details: { displayName: ref.displayName ?? '', iconUri: ref.iconUri ?? '' },
      configurableBy: 'System',
      hierarchy: 'Child',
      dependsOn: [],
    };
    ref.id = resource;
  }

  const manifest = {
    schema: '1.0',
    details: { displayName, description, createdTime: now.toISOString(), packageTelemetryId: randomUUID(), creator, sourceEnvironment: environment },
    resources: {
      [APP_RESOURCE]: {
        type: 'Microsoft.PowerApps/apps',
        suggestedCreationType: 'New',
        creationType: 'New, Update',
        details: { displayName },
        configurableBy: 'User',
        dependsOn: Object.keys(resources),
      },
      ...resources,
    },
  };

  // sienaVersion : version de l'app et de Studio, comme dans les exports Studio ("20250124T102358Z-3.25012.14.0")
  const appVersion = field(metaXml, 'AppVersion') ?? now.toISOString().replace(/\.\d+Z$/, 'Z');
  const tags = json(metaXml, 'Tags', {});
  tags.sienaVersion ??= `${appVersion.replace(/[-:]/g, '')}-${field(metaXml, 'CreatedByClientVersion') ?? `${tags.publisherVersion}.0`}`;

  const app = {
    schemaVersion: '1.0',
    appDefinitionTemplate: {
      id: '/providers/Microsoft.PowerApps/apps/',
      type: 'Microsoft.PowerApps/apps',
      tags,
      properties: {
        appVersion,
        lifeCycleId: 'Published',
        createdByClientVersion: clientVersion(field(metaXml, 'CreatedByClientVersion')),
        minClientVersion: clientVersion(field(metaXml, 'MinClientVersion')),
        backgroundColor: field(metaXml, 'BackgroundColor') || 'RGBA(0,176,240,1)',
        ...(image && { backgroundImageUri: `/${id}/${image}` }),
        displayName,
        description,
        commitMessage: field(metaXml, 'CommitMessage') ?? '',
        appUris: {
          documentUri: { value: `/${id}/${document}` },
          imageUris: [],
          additionalUris: [{ isSolutionAware: false, value: `/${id}/${identity}` }],
        },
        createdTime: '0001-01-01T00:00:00Z',
        lastModifiedTime: '0001-01-01T00:00:00Z',
        sharedGroupsCount: 0,
        sharedUsersCount: 0,
        connectionReferences,
        authorizationReferences: json(metaXml, 'AuthorizationReferences', []),
        databaseReferences: json(metaXml, 'DatabaseReferences', {}),
        almMode: 'Environment',
        performanceOptimizationEnabled: false,
        canConsumeAppPass: field(metaXml, 'CanConsumeAppPass') === '1',
        enableModernRuntimeMode: false,
        // Évaluation DLP : calculée par le service, mais présente dans tout export Studio (refaite à l'import)
        executionRestrictions: {
          isTeamsOnly: false,
          dataLossPreventionEvaluationResult: {
            status: 'Compliant', lastEvaluationDate: now.toISOString(), violations: [], violationsByPolicy: [], violationErrorMessage: '',
          },
        },
      },
      isAppComponentLibrary: false,
      appType: 'ClassicCanvasApp',
      appComponents: json(metaXml, 'AppComponents', []),
    },
  };

  return [
    ['manifest.json', Buffer.from(JSON.stringify(manifest))],
    [`${dir}/${id}.json`, Buffer.from(JSON.stringify(app))],
    [`${dir}/${document}`, files.msapp],
    [`${dir}/${identity}`, files.identity],
    ...(image ? [[`${dir}/${image}`, files.image]] : []),
  ];
}

export function writePackage(file, entries) {
  const archive = ZipArchive.create(file);
  for (const [name, content] of entries) archive.write(name, content, { addIfMissing: true });
  archive.flush();
}
