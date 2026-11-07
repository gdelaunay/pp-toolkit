// Bibliothèques de composants canvas : canvas apps de type CanvasAppType 1 (meta.xml), sources dans libraries/<Lib>/.
// Une app qui importe un composant en garde une copie dans son .msapr (msapp/Components/<id>.json, absente des .pa.yaml),
// liée à la bibliothèque par Properties.json (LibraryDependencies). Mettre à jour l'app = recopier la définition publiée,
// comme le bouton « Mettre à jour » de Studio. Format relevé sur PpTestLib / TestComposants (dev-gd, 29/10/2026).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { msaprOf } from './canvas-datasources.mjs';
import { solutionSrc } from './solution.mjs';
import { readZipEntry, writeZipEntry, zipEntryNames } from './zip.mjs';

const json = (msapr, entry) => JSON.parse(readZipEntry(msapr, entry).toString('utf8').replace(/^﻿/, ''));
const write = (msapr, entry, value) => writeZipEntry(msapr, entry, Buffer.from(JSON.stringify(value, null, 2)));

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
  const deps = json(msapr, 'Properties.json').LibraryDependencies;
  return deps ? JSON.parse(deps) : [];
}

// Définitions de composants du .msapr : [{ entry, data }] (data.TopParent : le composant, Template.Name : son identifiant)
function components(msapr) {
  return zipEntryNames(msapr)
    .filter((n) => /[\\/]Components[\\/][^\\/]+\.json$/.test(n))
    .map((entry) => ({ entry, data: json(msapr, entry) }));
}

function* controls(node) {
  yield node;
  for (const child of node.Children ?? []) yield* controls(child);
}

// Plus grand ControlUniqueId de l'app : les contrôles ajoutés par la bibliothèque sont numérotés à la suite
function maxControlId(msapr) {
  let max = 0;
  for (const entry of zipEntryNames(msapr).filter((n) => /[\\/](Controls|Components)[\\/][^\\/]+\.json$/.test(n))) {
    for (const c of controls(json(msapr, entry).TopParent)) max = Math.max(max, Number(c.ControlUniqueId) || 0);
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
export function outdated(project, appDir) {
  const msapr = msaprOf(appDir);
  const appComponents = components(msapr);
  return libraryDependencies(msapr).flatMap((dep) => {
    const library = dep.LibraryLogicalName;
    const dir = join(project.paths.libraries, library);
    if (!existsSync(dir)) return [];
    const source = components(msaprOf(dir)).find((c) => c.data.TopParent.Template.Name === dep.OriginalComponentDefinitionTemplateId);
    const name = source?.data.TopParent.Name;
    const target = appComponents.find((c) => c.data.TopParent.Name === name && c.data.TopParent.Template.SourceLibraryLogicalName === library);
    if (source && target && comparable(source.data.TopParent) === comparable(target.data.TopParent)) return [];
    return [{ library, dir, dep, version: libraryVersion(project, library), name, source }];
  });
}

// Recopie dans l'app la définition publiée des composants en retard. Renvoie les changements (lignes à afficher).
// Composant retiré de la bibliothèque : signalé, la copie de l'app est gardée (Studio en fait alors un composant local).
export function updateApp(project, appDir) {
  const msapr = msaprOf(appDir);
  const late = outdated(project, appDir);
  if (!late.length) return [];
  const changes = [];
  const appComponents = components(msapr);
  const deps = libraryDependencies(msapr);
  const templates = json(msapr, 'References/Templates.json');
  const metadata = json(msapr, 'ComponentsMetadata.json');
  let nextId = maxControlId(msapr);

  for (const { library, dir, dep, version, name, source } of late) {
    if (!source) {
      changes.push(`! ${library} : composant ${dep.OriginalComponentDefinitionTemplateId} retiré de la bibliothèque, copie de l'app gardée`);
      continue;
    }
    const target = appComponents.find((c) => c.data.TopParent.Name === name && c.data.TopParent.Template.SourceLibraryLogicalName === library);
    if (!target) {
      changes.push(`! ${library} : ${name} introuvable dans l'app, à réimporter dans Studio`);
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
    write(msapr, target.entry, next);

    // Instances : copie du modèle et de la définition (ComponentDefinitionInfo), comme Studio
    for (const entry of zipEntryNames(msapr).filter((n) => /[\\/]Controls[\\/][^\\/]+\.json$/.test(n))) {
      const screen = json(msapr, entry);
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
      if (touched) write(msapr, entry, screen);
    }

    const libTemplate = json(msaprOf(dir), 'References/Templates.json').ComponentTemplates
      .find((t) => t.Name === dep.OriginalComponentDefinitionTemplateId);
    templates.ComponentTemplates = templates.ComponentTemplates.map((t) => t.Name === old.Template.Name
      ? { Name: t.Name, OriginalName: t.OriginalName, ...libTemplate, Name: t.Name, IsComponentLocked: t.IsComponentLocked } : t);
    const libMeta = json(msaprOf(dir), 'ComponentsMetadata.json').Components.find((m) => m.Name === name);
    metadata.Components = metadata.Components.map((m) => m.TemplateName === old.Template.Name ? { ...libMeta, TemplateName: m.TemplateName } : m);
    for (const d of deps) if (d === dep || d.OriginalComponentDefinitionTemplateId === dep.OriginalComponentDefinitionTemplateId) d.LibraryVersion = version;
    changes.push(`~ ${name} (${library}) : définition publiée recopiée`);
  }

  write(msapr, 'References/Templates.json', templates);
  write(msapr, 'ComponentsMetadata.json', metadata);
  const properties = json(msapr, 'Properties.json');
  properties.LibraryDependencies = JSON.stringify(deps);
  write(msapr, 'Properties.json', properties);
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

