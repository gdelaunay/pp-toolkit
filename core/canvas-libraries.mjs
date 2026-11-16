// Bibliothèques de composants canvas : canvas apps de type CanvasAppType 1 (meta.xml), sources dans libraries/<Lib>/.
// Une app qui importe un composant en garde une copie dans son .msapr (msapp/Components/<id>.json, absente des .pa.yaml),
// liée à la bibliothèque par Properties.json (LibraryDependencies). Mettre à jour l'app = recopier la définition publiée,
// comme le bouton « Mettre à jour » de Studio. Format relevé le 29/10/2026.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { msaprOf } from './canvas-datasources.mjs';
import { solutionSrc } from './solution.mjs';
import { ZipArchive } from './zip.mjs';
import { stripBom } from './fs.mjs';
import { tr } from './i18n.mjs';

const jsonOf = (archive, entry) => JSON.parse(stripBom(archive.read(entry).toString('utf8')));
const writeOf = (archive, entry, value) => archive.write(entry, Buffer.from(JSON.stringify(value, null, 2)));
const depsOf = (archive) => {
  const deps = jsonOf(archive, 'Properties.json').LibraryDependencies;
  return deps ? JSON.parse(deps) : [];
};

// Type d'une canvas app de la solution, d'après son meta.xml : true pour une bibliothèque
export function isLibrary(metaXml) {
  return /<CanvasAppType>1<\/CanvasAppType>/.test(metaXml);
}

export function libraryDirs(project) {
  const root = project.paths.libraries;
  if (!existsSync(root)) return [];
  return readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => join(root, e.name));
}

// AppVersion du meta.xml de la bibliothèque, notée dans LibraryDependencies comme le fait Studio
export function libraryVersion(project, name) {
  const meta = join(solutionSrc(project), 'CanvasApps', `${name}.meta.xml`);
  return existsSync(meta) ? readFileSync(meta, 'utf8').match(/<AppVersion>([^<]+)</)?.[1] : undefined;
}

export function libraryDependencies(msapr) {
  return depsOf(ZipArchive.open(msapr));
}

// Définitions de composants du .msapr : [{ entry, data }] (data.TopParent : le composant, Template.Name : son identifiant)
function components(archive) {
  return archive.names()
    .filter((n) => /[\\/]Components[\\/][^\\/]+\.json$/.test(n))
    .map((entry) => ({ entry, data: jsonOf(archive, entry) }));
}

function* controls(node) {
  yield node;
  for (const child of node.Children ?? []) yield* controls(child);
}

// Plus grand ControlUniqueId de l'app : les contrôles ajoutés par la bibliothèque sont numérotés à la suite
function maxControlId(archive) {
  let max = 0;
  for (const entry of archive.names().filter((n) => /[\\/](Controls|Components)[\\/][^\\/]+\.json$/.test(n))) {
    for (const c of controls(jsonOf(archive, entry).TopParent)) max = Math.max(max, Number(c.ControlUniqueId) || 0);
  }
  return max;
}

// Définition sans ce qui diffère entre la bibliothèque et la copie de l'app (identifiants, ordre, horodatage, lien)
function comparable(top) {
  const copy = structuredClone(top);
  const { Name, LastModifiedTimestamp, SourceLibraryId, SourceLibraryLogicalName, ...template } = copy.Template;
  copy.Template = template;
  delete copy.Index;
  for (const c of controls(copy)) {
    delete c.ControlUniqueId;
    delete c.PublishOrderIndex;
  }
  return JSON.stringify(copy);
}

// Composants de bibliothèques du projet dont la copie dans l'app diffère de la définition publiée :
// [{ library, dir, dep, version, name, source }] (bibliothèque absente de libraries/ : ignorée).
// Comparaison du contenu : l'AppVersion de la bibliothèque change à chaque import de solution, même sans republication.
export function outdated(project, appDir, archive = ZipArchive.open(msaprOf(appDir))) {
  const appComponents = components(archive);
  return depsOf(archive).flatMap((dep) => {
    const library = dep.LibraryLogicalName;
    const dir = join(project.paths.libraries, library);
    if (!existsSync(dir)) return [];
    const source = components(ZipArchive.open(msaprOf(dir))).find((c) => c.data.TopParent.Template.Name === dep.OriginalComponentDefinitionTemplateId);
    const name = source?.data.TopParent.Name;
    const target = appComponents.find((c) => c.data.TopParent.Name === name && c.data.TopParent.Template.SourceLibraryLogicalName === library);
    if (source && target && comparable(source.data.TopParent) === comparable(target.data.TopParent)) return [];
    return [{ library, dir, dep, version: libraryVersion(project, library), name, source }];
  });
}

// Recopie dans l'app la définition publiée des composants en retard. Renvoie les changements (lignes à afficher).
// Composant retiré de la bibliothèque : signalé, la copie de l'app est gardée (Studio en fait alors un composant local).
export function updateApp(project, appDir) {
  const archive = ZipArchive.open(msaprOf(appDir));
  const late = outdated(project, appDir, archive);
  if (!late.length) return [];
  const changes = [];
  const appComponents = components(archive);
  const deps = depsOf(archive);
  const templates = jsonOf(archive, 'References/Templates.json');
  const metadata = jsonOf(archive, 'ComponentsMetadata.json');
  let nextId = maxControlId(archive);
  // Les entrées Controls ne changent pas pendant la mise à jour : listées une fois
  const controlEntries = archive.names().filter((n) => /[\\/]Controls[\\/][^\\/]+\.json$/.test(n));

  for (const { library, dir, dep, version, name, source } of late) {
    if (!source) {
      changes.push(tr`! ${library} : composant ${dep.OriginalComponentDefinitionTemplateId} retiré de la bibliothèque, copie de l'app gardée`);
      continue;
    }
    const target = appComponents.find((c) => c.data.TopParent.Name === name && c.data.TopParent.Template.SourceLibraryLogicalName === library);
    if (!target) {
      changes.push(tr`! ${library} : ${name} introuvable dans l'app, à réimporter dans Studio`);
      continue;
    }
    const old = target.data.TopParent;
    const ids = new Map([...controls(old)].map((c) => [c.Name, c]));
    const next = structuredClone(source.data);
    const top = next.TopParent;
    // Template : identifiant de la copie dans l'app, lien vers la bibliothèque (avant OverridableProperties, ordre de Studio)
    const { OverridableProperties, ...template } = top.Template;
    top.Template = { ...template, Name: old.Template.Name, SourceLibraryId: dep.LibraryId, SourceLibraryLogicalName: library, OverridableProperties };
    for (const c of controls(top)) {
      const previous = ids.get(c.Name);
      c.ControlUniqueId = previous?.ControlUniqueId ?? String(++nextId);
      c.PublishOrderIndex = previous?.PublishOrderIndex ?? c.PublishOrderIndex;
    }
    top.Index = old.Index;
    writeOf(archive, target.entry, next);

    // Instances : copie du modèle et de la définition (ComponentDefinitionInfo), comme Studio
    for (const entry of controlEntries) {
      const screen = jsonOf(archive, entry);
      let touched = false;
      for (const c of controls(screen.TopParent)) {
        if (c.Template?.Name !== old.Template.Name || c.Template.IsComponentDefinition) continue;
        c.Template.LastModifiedTimestamp = top.Template.LastModifiedTimestamp;
        c.Template.CustomProperties = top.Template.CustomProperties;
        c.Template.ComponentDefinitionInfo = {
          Name: top.Name, LastModifiedTimestamp: top.Template.LastModifiedTimestamp, AllowAccessToGlobals: top.AllowAccessToGlobals,
          Rules: top.Rules, ControlPropertyState: top.ControlPropertyState, Children: top.Children,
        };
        touched = true;
      }
      if (touched) writeOf(archive, entry, screen);
    }

    const libArchive = ZipArchive.open(msaprOf(dir));
    const libTemplate = jsonOf(libArchive, 'References/Templates.json').ComponentTemplates
      .find((t) => t.Name === dep.OriginalComponentDefinitionTemplateId);
    templates.ComponentTemplates = templates.ComponentTemplates.map((t) => t.Name === old.Template.Name
      ? { Name: t.Name, OriginalName: t.OriginalName, ...libTemplate, Name: t.Name, IsComponentLocked: t.IsComponentLocked } : t);
    const libMeta = jsonOf(libArchive, 'ComponentsMetadata.json').Components.find((m) => m.Name === name);
    metadata.Components = metadata.Components.map((m) => m.TemplateName === old.Template.Name ? { ...libMeta, TemplateName: m.TemplateName } : m);
    for (const d of deps) if (d === dep || d.OriginalComponentDefinitionTemplateId === dep.OriginalComponentDefinitionTemplateId) d.LibraryVersion = version;
    changes.push(tr`~ ${name} (${library}) : définition publiée recopiée`);
  }

  writeOf(archive, 'References/Templates.json', templates);
  writeOf(archive, 'ComponentsMetadata.json', metadata);
  const properties = jsonOf(archive, 'Properties.json');
  properties.LibraryDependencies = JSON.stringify(deps);
  writeOf(archive, 'Properties.json', properties);
  archive.flush();
  return changes;
}

// Fichiers .pa.yaml des composants des bibliothèques du projet dont l'app a des instances (ComponentLibraryUniqueName)
export function libraryComponentFiles(librariesRoot, files) {
  const names = new Set(files.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/^\s*ComponentLibraryUniqueName:\s*['"]?([^'"\s]+)/gm)].map((m) => m[1])));
  return [...names].flatMap((name) => {
    const dir = join(librariesRoot, name, 'Src', 'Components');
    return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.pa.yaml')).map((f) => join(dir, f)) : [];
  });
}

